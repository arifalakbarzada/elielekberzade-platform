import mongoose from "mongoose";
import crypto from "crypto";

import Video from "../models/Video.js";
import User from "../models/User.js";

import uploadToR2 from "../utils/uploadToR2.js";
import getR2SignedUrl from "../utils/getR2SignedUrl.js";


const createError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

const getActiveUser = async (req) => {
    if (!req.user) {
        return null;
    }

    const userId = req.user.userId || req.user._id || req.user.id;

    if (!mongoose.isObjectIdOrHexString(userId)) {
        throw createError(401, "İstifadəçi sessiyası düzgün deyil.");
    }

    const user = await User.findById(userId)
        .select("_id role status verificationStatus isDeleted")
        .lean();

    if (!user || user.isDeleted === true) {
        throw createError(401, "İstifadəçi tapılmadı.");
    }

    if (user.status !== "active") {
        throw createError(403, "Hesabınız aktiv deyil.");
    }

    return user;
};

const requireActiveAdmin = async (req) => {
    const user = await getActiveUser(req);

    if (!user) {
        throw createError(401, "Hesabınıza daxil olun.");
    }

    if (user.role !== "admin") {
        throw createError(403, "Bu əməliyyat üçün icazəniz yoxdur.");
    }

    return user;
};

// Private videoları yalnız aktiv admin görə bilər.
// Silinmiş videolar heç bir rola qaytarılmır.
const getVideoReadFilter = async (req) => {
    const user = await getActiveUser(req);

    if (user?.role === "admin") {
        return {
            isDeleted: false,
        };
    }

    // Təsdiqlənmiş tələbələr də daxil olmaqla, digər istifadəçilər
    // və qonaqlar yalnız public videoları görə bilərlər.
    return {
        isDeleted: false,
        access: "public",
    };
};

const validateVideoId = (id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        throw createError(400, "Video ID düzgün deyil.");
    }
};

const requireText = (value, message) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createError(400, message);
    }

    return value.trim();
};

const validateAccess = (access) => {
    if (!["public", "private"].includes(access)) {
        throw createError(400, "Access yalnız public və ya private ola bilər.");
    }
};

const withThumbnail = async (video) => {
    const thumbnailUrl = video.thumbnailKey
        ? await getR2SignedUrl(video.thumbnailKey)
        : "";

    return {
        ...video.toObject(),
        thumbnailUrl,
    };
};

const handleError = (res, error, fallbackMessage) => {
    if (!error.status) {
        console.error(fallbackMessage, error);
    }

    return res.status(error.status || 500).json({
        message: error.status ? error.message : fallbackMessage,
    });
};

// =====================================
// CREATE VIDEO
// =====================================
export const createVideo = async (req, res) => {
    try {
        const admin = await requireActiveAdmin(req);
        const body = req.body || {};

        const url = requireText(body.url, "Video linki daxil edilməlidir.");
        const title = requireText(body.title, "Video başlığı daxil edilməlidir.");
        const subject = requireText(body.subject, "Fənn daxil edilməlidir.");
        const category = requireText(
            body.category,
            "Kateqoriya daxil edilməlidir.",
        );

        const access = body.access ?? "public";
        validateAccess(access);

        const thumbnail = req.file;

        if (!thumbnail) {
            throw createError(400, "Video thumbnail-i göndərilməlidir.");
        }

        const lastVideo = await Video.findOne({
            isDeleted: false,
        })
            .sort({ order: -1 })
            .select("order")
            .lean();

        const order = Number.isFinite(lastVideo?.order)
            ? lastVideo.order + 1
            : 0;

        const extension = thumbnail.originalname.split(".").pop().toLowerCase();
        const thumbnailKey = `videos/thumbnails/${crypto.randomUUID()}.${extension}`;

        await uploadToR2({
            buffer: thumbnail.buffer,
            contentType: thumbnail.mimetype,
            key: thumbnailKey,
        });

        const video = await Video.create({
            url,
            title,
            subject,
            category,
            thumbnailKey,
            access,
            uploadedBy: admin._id,
            order,
        });

        return res.status(201).json({
            message: "Video uğurla əlavə edildi.",
            video,
        });
    } catch (error) {
        return handleError(res, error, "Video əlavə edilərkən xəta baş verdi.");
    }
};

// =====================================
// GET VIDEOS
// =====================================
export const getVideos = async (req, res) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const filter = await getVideoReadFilter(req);

        const videos = await Video.find(filter)
            .sort({ order: 1, _id: 1 })
            .populate("uploadedBy", "name email");

        const videosWithThumbnails = await Promise.all(
            videos.map(withThumbnail),
        );

        return res.status(200).json({
            videos: videosWithThumbnails,
        });
    } catch (error) {
        return handleError(res, error, "Videolar alınarkən xəta baş verdi.");
    }
};

// =====================================
// GET VIDEO BY ID
// =====================================
export const getVideoById = async (req, res) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const { id } = req.params;
        validateVideoId(id);

        const filter = await getVideoReadFilter(req);

        const video = await Video.findOne({
            ...filter,
            _id: id,
        }).populate("uploadedBy", "name email");

        if (!video) {
            throw createError(404, "Video tapılmadı.");
        }

        return res.status(200).json({
            video: await withThumbnail(video),
        });
    } catch (error) {
        return handleError(res, error, "Video alınarkən xəta baş verdi.");
    }
};

// =====================================
// UPDATE VIDEO
// =====================================
export const updateVideo = async (req, res) => {
    try {
        await requireActiveAdmin(req);

        const { id } = req.params;
        validateVideoId(id);

        const body = req.body || {};
        const thumbnail = req.file;

        const video = await Video.findOne({
            _id: id,
            isDeleted: false,
        });

        if (!video) {
            throw createError(404, "Video tapılmadı.");
        }

        const fields = ["title", "url", "subject", "category", "access"];

        if (!thumbnail && !fields.some((field) => body[field] !== undefined)) {
            throw createError(400, "Yenilənəcək məlumat göndərilməyib.");
        }

        const textFields = {
            title: "Video başlığı boş ola bilməz.",
            url: "Video linki boş ola bilməz.",
            subject: "Fənn boş ola bilməz.",
            category: "Kateqoriya boş ola bilməz.",
        };

        for (const [field, message] of Object.entries(textFields)) {
            if (body[field] !== undefined) {
                video[field] = requireText(body[field], message);
            }
        }

        if (body.access !== undefined) {
            validateAccess(body.access);
            video.access = body.access;
        }

        if (thumbnail) {
            const extension = thumbnail.originalname
                .split(".")
                .pop()
                .toLowerCase();

            const thumbnailKey =
                `videos/thumbnails/${crypto.randomUUID()}.${extension}`;

            await uploadToR2({
                buffer: thumbnail.buffer,
                contentType: thumbnail.mimetype,
                key: thumbnailKey,
            });

            video.thumbnailKey = thumbnailKey;
        }

        await video.save();

        return res.status(200).json({
            message: "Video uğurla yeniləndi.",
            video,
        });
    } catch (error) {
        return handleError(res, error, "Video yenilənərkən xəta baş verdi.");
    }
};

// =====================================
// DELETE VIDEO
// =====================================
export const deleteVideo = async (req, res) => {
    try {
        await requireActiveAdmin(req);
        validateVideoId(req.params.id);

        const video = await Video.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!video) {
            throw createError(404, "Video tapılmadı.");
        }

        video.isDeleted = true;
        await video.save();

        return res.status(200).json({
            message: "Video uğurla silindi.",
        });
    } catch (error) {
        return handleError(res, error, "Video silinərkən xəta baş verdi.");
    }
};

// =====================================
// THUMBNAIL
// =====================================
export const getVideoThumbnail = async (req, res) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const { id } = req.params;
        validateVideoId(id);

        const filter = await getVideoReadFilter(req);

        const video = await Video.findOne({
            ...filter,
            _id: id,
        });

        if (!video) {
            throw createError(404, "Video tapılmadı.");
        }

        if (!video.thumbnailKey) {
            throw createError(404, "Thumbnail tapılmadı.");
        }

        const url = await getR2SignedUrl(video.thumbnailKey);

        return res.status(200).json({ url });
    } catch (error) {
        return handleError(
            res,
            error,
            "Thumbnail URL yaradılarkən xəta baş verdi.",
        );
    }
};

// =====================================
// REORDER
// =====================================
export const reorderVideos = async (req, res) => {
    try {
        await requireActiveAdmin(req);

        const { videoIds } = req.body || {};

        if (!Array.isArray(videoIds) || videoIds.length === 0) {
            throw createError(400, "Video sıralaması göndərilməlidir.");
        }

        if (videoIds.some((id) => !mongoose.isObjectIdOrHexString(id))) {
            throw createError(400, "Video ID-lərindən biri düzgün deyil.");
        }

        const normalizedIds = videoIds.map((id) =>
            String(id).toLowerCase(),
        );

        if (new Set(normalizedIds).size !== normalizedIds.length) {
            throw createError(400, "Video sıralamasında təkrar ID ola bilməz.");
        }

        const count = await Video.countDocuments({
            _id: { $in: normalizedIds },
            isDeleted: false,
        });

        if (count !== normalizedIds.length) {
            throw createError(400, "Göndərilən videolardan biri tapılmadı.");
        }

        await Video.bulkWrite(
            normalizedIds.map((id, index) => ({
                updateOne: {
                    filter: {
                        _id: id,
                        isDeleted: false,
                    },
                    update: {
                        $set: { order: index },
                    },
                },
            })),
        );

        return res.status(200).json({
            message: "Video sıralaması uğurla dəyişdirildi.",
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Video sıralaması dəyişdirilərkən xəta baş verdi.",
        );
    }
};

// =====================================
// INITIALIZE ORDER
// =====================================
export const initializeVideoOrder = async (req, res) => {
    try {
        await requireActiveAdmin(req);

        const videos = await Video.find({
            isDeleted: false,
        }).sort({
            createdAt: 1,
            _id: 1,
        });

        if (videos.length > 0) {
            await Video.bulkWrite(
                videos.map((video, index) => ({
                    updateOne: {
                        filter: {
                            _id: video._id,
                            isDeleted: false,
                        },
                        update: {
                            $set: { order: index },
                        },
                    },
                })),
            );
        }

        return res.status(200).json({
            message: "Video sıralaması ilkin olaraq yaradıldı.",
            count: videos.length,
        });
    } catch (error) {
        return handleError(
            res,
            error,
            "Video sıralaması yaradılarkən xəta baş verdi.",
        );
    }
};