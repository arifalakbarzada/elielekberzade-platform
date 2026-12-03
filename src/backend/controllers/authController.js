import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import convert from "heic-convert";

import User from "../models/User.js";
import mongoose from "mongoose";
import EmailVerification from "../models/EmailVerification.js";


const PROFILE_IMAGE_PREFIX = "/uploads/profile-images/";

const PROFILE_IMAGE_DIRECTORY = path.resolve(
    process.cwd(),
    "uploads",
    "profile-images"
);

const MAX_PROFILE_IMAGE_SIZE = 20 * 1024 * 1024;

const HEIC_TYPES = new Set([
    "image/heic",
    "image/heif",
    "image/heic-sequence",
    "image/heif-sequence"
]);


const parseBoolean = (value) =>
    value === true || value === "true";


const createError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};


const requireText = (value, message) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        throw createError(400, message);
    }

    return value.trim();
};


// Dropdown seçimini database sahələrinə çevirir.
const parseEducation = (value) => {
    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        throw createError(
            400,
            "Kurs və ya Məzunam seçimini edin."
        );
    }

    const selection = String(value).trim();

    if (selection === "graduated") {
        return {
            course: null,
            isGraduated: true
        };
    }

    if (!/^[1-6]$/.test(selection)) {
        throw createError(
            400,
            "Kurs 1–6 arasında olmalı və ya Məzunam seçilməlidir."
        );
    }

    return {
        course: Number(selection),
        isGraduated: false
    };
};


const getProfileImageUrl = (req, profileImage) => {
    if (!profileImage) return null;

    if (/^https?:\/\//i.test(profileImage)) {
        return profileImage;
    }

    return `${req.protocol}://${req.get("host")}${profileImage}`;
};


const serializeUser = (req, user) => ({
    id: user._id,
    name: user.name,
    surname: user.surname,
    email: user.email,

    profileImage: getProfileImageUrl(
        req,
        user.profileImage
    ),

    role: user.role,
    status: user.status,
    verificationStatus: user.verificationStatus,
    student: user.student || null
});


const deleteProfileImageFile = async (profileImage) => {
    if (
        typeof profileImage !== "string" ||
        !profileImage.startsWith(PROFILE_IMAGE_PREFIX)
    ) {
        return;
    }

    const filename = profileImage.slice(
        PROFILE_IMAGE_PREFIX.length
    );

    if (
        !filename ||
        filename.includes("/") ||
        filename.includes("\\") ||
        filename === "." ||
        filename === ".."
    ) {
        return;
    }

    try {
        await fs.unlink(
            path.join(PROFILE_IMAGE_DIRECTORY, filename)
        );
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error(
                "Profil şəkli silinmədi:",
                error
            );
        }
    }
};


const getUploadedImagePath = (file) =>
    file?.filename
        ? `${PROFILE_IMAGE_PREFIX}${file.filename}`
        : null;


const prepareProfileImage = async (file) => {
    if (!file) return null;

    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
        throw createError(
            413,
            "Profil şəklinin ölçüsü maksimum 20 MB ola bilər."
        );
    }

    const extension = path.extname(
        file.originalname || file.filename
    ).toLowerCase();

    const mimeType = (file.mimetype || "").toLowerCase();

    const isHeic =
        extension === ".heic" ||
        extension === ".heif" ||
        HEIC_TYPES.has(mimeType);

    if (!isHeic) {
        return getUploadedImagePath(file);
    }

    const inputBuffer = await fs.readFile(file.path);

    let outputBuffer;

    try {
        const converted = await convert({
            buffer: inputBuffer,
            format: "JPEG",
            quality: 0.9
        });

        outputBuffer = Buffer.from(converted);

        if (
            outputBuffer.length < 3 ||
            outputBuffer[0] !== 0xff ||
            outputBuffer[1] !== 0xd8 ||
            outputBuffer[2] !== 0xff
        ) {
            throw new Error("JPEG nəticəsi yaradılmadı.");
        }
    } catch (error) {
        console.error("HEIC çevirmə xətası:", error);

        throw createError(
            422,
            "HEIC şəkli çevrilə bilmədi. Şəkli JPG formatında göndərin."
        );
    }

    const filename = `profile-${crypto.randomUUID()}.jpg`;

    const imagePath = `${PROFILE_IMAGE_PREFIX}${filename}`;

    const fullPath = path.join(
        PROFILE_IMAGE_DIRECTORY,
        filename
    );

    await fs.mkdir(
        PROFILE_IMAGE_DIRECTORY,
        { recursive: true }
    );

    try {
        await fs.writeFile(
            fullPath,
            outputBuffer,
            { flag: "wx" }
        );
    } catch (error) {
        if (error.code !== "EEXIST") {
            await deleteProfileImageFile(imagePath);
        }

        throw error;
    }

    return imagePath;
};


const cleanupProfileUpload = async ({
    file,
    preparedImage,
    saved
}) => {
    const uploadedImage = getUploadedImagePath(file);

    if (!saved) {
        await deleteProfileImageFile(preparedImage);

        if (uploadedImage !== preparedImage) {
            await deleteProfileImageFile(uploadedImage);
        }

        return;
    }

    if (
        uploadedImage &&
        uploadedImage !== preparedImage
    ) {
        await deleteProfileImageFile(uploadedImage);
    }
};


const sendControllerError = (
    res,
    error,
    fallbackMessage
) => {
    console.error(fallbackMessage, error);

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Bu email artıq istifadə olunur."
        });
    }

    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: "Göndərilən məlumatları yoxlayın."
        });
    }

    return res.status(500).json({
        message: fallbackMessage
    });
};


// =====================================
// REGISTER
// =====================================

export const register = async (req, res) => {
    let preparedImage = null;
    let saved = false;

    try {
        const body = req.body || {};
        const verification = req.registrationVerification;

        if (!verification) {
            throw createError(
                403,
                "Əvvəlcə email ünvanınızı təsdiqləyin."
            );
        }

        const name = requireText(
            body.name,
            "Ad daxil edilməlidir."
        );

        const surname = requireText(
            body.surname,
            "Soyad daxil edilməlidir."
        );

        const email = requireText(
            body.email,
            "Email daxil edilməlidir."
        ).toLowerCase();

        if (email !== verification.email) {
            throw createError(
                403,
                "Göndərilən email təsdiqlənmiş email ilə uyğun deyil."
            );
        }

        const phone = requireText(
            body.phone,
            "Telefon nömrəsi daxil edilməlidir."
        );

        const university = requireText(
            body.university,
            "Universitet daxil edilməlidir."
        );

        const specialization = requireText(
            body.specialization,
            "İxtisas daxil edilməlidir."
        );

        const education = parseEducation(body.course);

        if (
            typeof body.password !== "string" ||
            body.password.length < 6
        ) {
            throw createError(
                400,
                "Şifrə ən azı 6 simvoldan ibarət olmalıdır."
            );
        }

        if (await User.exists({ email })) {
            throw createError(
                409,
                "Bu email artıq istifadə olunur."
            );
        }

        const hashedPassword = await bcrypt.hash(
            body.password,
            12
        );

        preparedImage = await prepareProfileImage(req.file);

        const user = await mongoose.connection.transaction(
            async (session) => {
                const proof = await EmailVerification.findOneAndUpdate(
                    {
                        _id: email,
                        challengeId: verification.challengeId,

                        registrationTokenHash:
                            verification.tokenHash,

                        verifiedAt: { $ne: null },
                        usedAt: null,

                        registrationExpiresAt: {
                            $gt: new Date()
                        }
                    },
                    {
                        $set: {
                            usedAt: new Date()
                        }
                    },
                    {
                        session,
                        returnDocument: "after"
                    }
                );

                if (!proof) {
                    throw createError(
                        403,
                        "Qeydiyyat icazəsi istifadə edilib və ya vaxtı bitib."
                    );
                }

                const created = await User.create(
                    [{
                        name,
                        surname,
                        email,
                        password: hashedPassword,
                        profileImage: preparedImage,
                        emailVerifiedAt: proof.verifiedAt,

                        role: "student",
                        status: "active",

                        // Admin təsdiqi ayrıca qalır.
                        verificationStatus: "pending",

                        student: {
                            phone,
                            university,
                            specialization,
                            ...education
                        }
                    }],
                    { session }
                );

                return created[0];
            }
        );

        saved = true;

        return res.status(201).json({
            message:
                "Email təsdiqləndi və hesabınız yaradıldı. Hesabınız admin tərəfindən yoxlanılacaq.",

            user: serializeUser(req, user)
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Qeydiyyat zamanı server xətası baş verdi."
        );
    } finally {
        await cleanupProfileUpload({
            file: req.file,
            preparedImage,
            saved
        });
    }
};


// =====================================
// LOGIN
// =====================================

export const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Email və şifrə tələb olunur."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Email və ya şifrə yanlışdır."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                message: "Bu hesab aktiv deyil."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Email və ya şifrə yanlışdır."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role: user.role,
                authVersion: user.authVersion ?? 0
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            message: "Login uğurludur.",
            token,
            user: serializeUser(req, user)
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Login zamanı server xətası baş verdi."
        );
    }
};


// =====================================
// GET ME
// =====================================

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(
            req.user.userId
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "İstifadəçi tapılmadı."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                message: "Bu hesab aktiv deyil."
            });
        }

        return res.status(200).json({
            user: serializeUser(req, user)
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "İstifadəçi məlumatları alınarkən xəta baş verdi."
        );
    }
};


// =====================================
// UPDATE PROFILE
// =====================================

export const updateProfile = async (req, res) => {
    let preparedImage = null;
    let saved = false;

    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            throw createError(404, "İstifadəçi tapılmadı.");
        }

        if (user.status !== "active") {
            throw createError(403, "Bu hesab aktiv deyil.");
        }

        const body = req.body || {};

        if (body.name !== undefined) {
            user.name = requireText(
                body.name,
                "Ad boş ola bilməz."
            );
        }

        if (body.surname !== undefined) {
            user.surname = requireText(
                body.surname,
                "Soyad boş ola bilməz."
            );
        }

        if (body.email !== undefined) {
            const normalizedEmail = requireText(
                body.email,
                "Email boş ola bilməz."
            ).toLowerCase();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: user._id }
            });

            if (existingUser) {
                throw createError(
                    409,
                    "Bu email artıq istifadə olunur."
                );
            }

            user.email = normalizedEmail;
        }

        if (user.role === "student") {
            if (!user.student) {
                throw createError(
                    400,
                    "Tələbə məlumatları tapılmadı."
                );
            }

            if (body.phone !== undefined) {
                user.student.phone = requireText(
                    body.phone,
                    "Telefon nömrəsi boş ola bilməz."
                );
            }

            if (body.university !== undefined) {
                user.student.university = requireText(
                    body.university,
                    "Universitet boş ola bilməz."
                );
            }

            if (body.specialization !== undefined) {
                user.student.specialization = requireText(
                    body.specialization,
                    "İxtisas boş ola bilməz."
                );
            }

            // Təhsil seçimi göndərilməyibsə mövcud məlumat qorunur.
            if (body.course !== undefined) {
                const education = parseEducation(body.course);

                user.student.course = education.course;
                user.student.isGraduated = education.isGraduated;
            } else if (body.isGraduated !== undefined) {
                throw createError(
                    400,
                    "Təhsil vəziyyətini course sahəsində göndərin."
                );
            }
        }

        const oldProfileImage = user.profileImage;

        const shouldRemoveImage = parseBoolean(
            body.removeProfileImage
        );

        if (req.file) {
            preparedImage = await prepareProfileImage(req.file);
            user.profileImage = preparedImage;
        } else if (shouldRemoveImage) {
            user.profileImage = null;
        }

        await user.save();
        saved = true;

        if (
            oldProfileImage &&
            oldProfileImage !== user.profileImage
        ) {
            await deleteProfileImageFile(oldProfileImage);
        }

        return res.status(200).json({
            message: "Profil uğurla yeniləndi.",
            user: serializeUser(req, user)
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Profil yenilənərkən server xətası baş verdi."
        );
    } finally {
        await cleanupProfileUpload({
            file: req.file,
            preparedImage,
            saved
        });
    }
};


// =====================================
// CHANGE PASSWORD
// =====================================

export const changePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword
        } = req.body || {};

        if (
            typeof currentPassword !== "string" ||
            !currentPassword ||
            typeof newPassword !== "string" ||
            newPassword.length < 6 ||
            Buffer.byteLength(newPassword, "utf8") > 72
        ) {
            return res.status(400).json({
                message:
                    "Cari şifrəni daxil edin. Yeni şifrə minimum 6 simvol, maksimum 72 bayt olmalıdır."
            });
        }

        const user = await User.findById(req.user.userId);

        if (!user || user.status !== "active") {
            return res.status(403).json({
                message: "Bu əməliyyat üçün icazəniz yoxdur."
            });
        }

        if (!(await bcrypt.compare(currentPassword, user.password))) {
            return res.status(400).json({
                message: "Cari şifrə yanlışdır."
            });
        }

        if (await bcrypt.compare(newPassword, user.password)) {
            return res.status(400).json({
                message: "Yeni şifrə cari şifrə ilə eyni ola bilməz."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        const result = await User.updateOne(
            {
                _id: user._id,
                status: "active",
                password: user.password
            },
            {
                $set: {
                    password: hashedPassword
                },

                $inc: {
                    authVersion: 1
                }
            },
            {
                runValidators: true
            }
        );

        if (result.matchedCount !== 1) {
            return res.status(409).json({
                message:
                    "Hesab məlumatları dəyişib. Yenidən daxil olun."
            });
        }

        return res.json({
            message:
                "Şifrəniz dəyişdirildi. Yenidən hesabınıza daxil olun.",

            requiresLogin: true
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Şifrə dəyişdirilərkən server xətası baş verdi."
        );
    }
};