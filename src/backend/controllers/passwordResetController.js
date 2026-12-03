import crypto from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import PasswordReset from "../models/PasswordReset.js";
import AuthRateLimit from "../models/AuthRateLimit.js";

import {
    normalizeEmail,
    verificationHash,
    verificationError
} from "../utils/emailVerification.js";

import {
    sendPasswordResetOtp
} from "../utils/sendEmail.js";

const OTP_LIFETIME = 5 * 60 * 1000;
const RESET_LIFETIME = 10 * 60 * 1000;
const RESEND_DELAY = 60 * 1000;

const GENERIC_MESSAGE =
    "Bu email ilə hesab varsa, təsdiq kodu göndərildi.";

const INVALID_RESET_MESSAGE =
    "Bərpa icazəsi etibarsızdır və ya vaxtı bitib. Yeni kod alın.";

const handleError = (res, error) => {
    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    console.error("Password reset error:", error);

    return res.status(500).json({
        message: "Şifrə bərpası zamanı xəta baş verdi."
    });
};

// Köhnə sənədlərdə authVersion sahəsi olmaya bilər.
const versionFilter = (version) =>
    version === 0
        ? {
            $or: [
                { authVersion: 0 },
                { authVersion: { $exists: false } }
            ]
        }
        : { authVersion: version };

// Email bazada olsa da, olmasa da eyni gözləmə tətbiq edilir.
const reserveSendSlot = async (email) => {
    const now = new Date();
    const resendAt = new Date(now.getTime() + RESEND_DELAY);

    const id = verificationHash(
        "password-reset-resend",
        email
    );

    try {
        await AuthRateLimit.findOneAndUpdate(
            {
                _id: id,
                expiresAt: { $lte: now }
            },
            {
                $set: {
                    count: 1,
                    expiresAt: resendAt
                }
            },
            {
                upsert: true,
                returnDocument: "after",
                setDefaultsOnInsert: false
            }
        );
    } catch (error) {
        if (error.code !== 11000) throw error;

        const record = await AuthRateLimit.findById(id)
            .select("expiresAt")
            .lean();

        return {
            allowed: false,

            retryAfter: Math.max(
                1,
                Math.ceil(
                    (
                        new Date(record?.expiresAt || resendAt).getTime() -
                        Date.now()
                    ) / 1000
                )
            )
        };
    }

    return {
        allowed: true,
        resendAt
    };
};

// İlk və təkrar kod.
export const requestPasswordResetOtp = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const email = normalizeEmail(req.body?.email);

        const slot = await reserveSendSlot(email);

        if (!slot.allowed) {
            res.set("Retry-After", String(slot.retryAfter));

            return res.status(429).json({
                message:
                    "Yeni kod göndərmək üçün bir qədər gözləyin.",

                retryAfter: slot.retryAfter
            });
        }

        const challengeId = crypto.randomUUID();

        const now = new Date();
        const expiresAt = new Date(now.getTime() + OTP_LIFETIME);

        // Cavabın forması mövcud olmayan email üçün də eynidir.
        const response = {
            message: GENERIC_MESSAGE,
            challengeId,
            expiresAt: expiresAt.toISOString(),
            resendAt: slot.resendAt.toISOString()
        };

        const user = await User.findOne({ email })
            .select("_id authVersion")
            .lean();

        if (!user) {
            return res.json(response);
        }

        const code = crypto
            .randomInt(0, 1000000)
            .toString()
            .padStart(6, "0");

        await PasswordReset.findOneAndUpdate(
            { _id: email },
            {
                $set: {
                    userId: user._id,
                    authVersion: user.authVersion ?? 0,
                    challengeId,

                    codeHash: verificationHash(
                        "password-reset-otp",
                        email,
                        challengeId,
                        code
                    ),

                    attempts: 0,
                    expiresAt,
                    verifiedAt: null,
                    resetTokenHash: null,
                    resetExpiresAt: null,
                    usedAt: null,

                    cleanupAt: new Date(
                        now.getTime() + 24 * 60 * 60 * 1000
                    )
                }
            },
            {
                upsert: true,
                returnDocument: "after"
            }
        );

        /*
         * SMTP gözləməsini HTTP cavabından ayırırıq.
         * Beləliklə, mövcud email üçün SMTP gecikməsi
         * cavab müddətini birbaşa dəyişmir.
         */
        res.json(response);

        try {
            await sendPasswordResetOtp(email, code);
        } catch (error) {
            await PasswordReset.deleteOne({
                _id: email,
                challengeId
            });

            console.error(
                "Password reset email delivery failed:",
                error.code || error.name
            );
        }

        return;
    } catch (error) {
        if (res.headersSent) {
            console.error(
                "Password reset background error:",
                error.code || error.name
            );

            return;
        }

        return handleError(res, error);
    }
};

export const verifyPasswordResetOtp = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const email = normalizeEmail(req.body?.email);
        const { code, challengeId } = req.body || {};

        if (
            typeof code !== "string" ||
            !/^\d{6}$/.test(code) ||
            typeof challengeId !== "string" ||
            !challengeId ||
            challengeId.length > 100
        ) {
            throw verificationError(
                400,
                "6 rəqəmli təsdiq kodunu daxil edin."
            );
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        const result = await mongoose.connection.transaction(
            async (session) => {
                const now = new Date();

                const record = await PasswordReset.findOneAndUpdate(
                    {
                        _id: email,
                        challengeId,
                        verifiedAt: null,
                        usedAt: null,
                        expiresAt: { $gt: now },
                        attempts: { $lt: 5 }
                    },
                    {
                        $inc: { attempts: 1 }
                    },
                    {
                        session,
                        returnDocument: "after"
                    }
                );

                if (!record) {
                    return {
                        status: 400,
                        message:
                            "Kod etibarsızdır, vaxtı bitib və ya cəhd limiti dolub. Yeni kod alın."
                    };
                }

                const expected = Buffer.from(
                    record.codeHash,
                    "hex"
                );

                const candidate = Buffer.from(
                    verificationHash(
                        "password-reset-otp",
                        email,
                        challengeId,
                        code
                    ),
                    "hex"
                );

                const matches =
                    expected.length === candidate.length &&
                    crypto.timingSafeEqual(expected, candidate);

                if (!matches) {
                    // Throw etmirik: cəhd sayı commit olunur.
                    return {
                        status: 400,
                        message:
                            record.attempts >= 5
                                ? "Cəhd limiti doldu. Yeni kod alın."
                                : `Kod yanlışdır. ${5 - record.attempts} cəhd qalıb.`
                    };
                }

                const user = await User.findOne({
                    _id: record.userId,
                    email,
                    ...versionFilter(record.authVersion)
                })
                    .select("_id")
                    .session(session);

                if (!user) {
                    return {
                        status: 400,
                        message: INVALID_RESET_MESSAGE
                    };
                }

                record.verifiedAt = now;

                record.resetTokenHash = verificationHash(
                    "password-reset-token",
                    resetToken
                );

                record.resetExpiresAt = new Date(
                    now.getTime() + RESET_LIFETIME
                );

                await record.save({ session });

                return {
                    status: 200,
                    resetExpiresAt: record.resetExpiresAt
                };
            }
        );

        if (result.status !== 200) {
            return res.status(result.status).json({
                message: result.message
            });
        }

        return res.json({
            message: "Kod təsdiqləndi.",
            resetToken,
            resetExpiresAt: result.resetExpiresAt.toISOString()
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const resetPassword = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const email = normalizeEmail(req.body?.email);

        const {
            resetToken,
            newPassword,
            confirmPassword
        } = req.body || {};

        if (
            typeof resetToken !== "string" ||
            !/^[a-f0-9]{64}$/.test(resetToken)
        ) {
            throw verificationError(403, INVALID_RESET_MESSAGE);
        }

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 6 ||
            Buffer.byteLength(newPassword, "utf8") > 72
        ) {
            throw verificationError(
                400,
                "Şifrə minimum 6 simvol, maksimum 72 bayt olmalıdır."
            );
        }

        if (newPassword !== confirmPassword) {
            throw verificationError(
                400,
                "Yeni şifrələr uyğun gəlmir."
            );
        }

        const tokenHash = verificationHash(
            "password-reset-token",
            resetToken
        );

        const proofFilter = {
            _id: email,
            resetTokenHash: tokenHash,
            verifiedAt: { $ne: null },
            usedAt: null,
            resetExpiresAt: { $gt: new Date() }
        };

        // Etibarsız sorğu üçün bcrypt əməliyyatı aparılmır.
        if (!(await PasswordReset.exists(proofFilter))) {
            throw verificationError(403, INVALID_RESET_MESSAGE);
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await mongoose.connection.transaction(async (session) => {
            const now = new Date();

            const proof = await PasswordReset.findOneAndUpdate(
                {
                    ...proofFilter,
                    resetExpiresAt: { $gt: now }
                },
                {
                    $set: { usedAt: now }
                },
                {
                    session,
                    returnDocument: "after"
                }
            );

            if (!proof) {
                throw verificationError(403, INVALID_RESET_MESSAGE);
            }

            const result = await User.updateOne(
                {
                    _id: proof.userId,
                    email,
                    ...versionFilter(proof.authVersion)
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
                    session,
                    runValidators: true
                }
            );

            if (result.matchedCount !== 1) {
                throw verificationError(403, INVALID_RESET_MESSAGE);
            }
        });

        return res.json({
            message:
                "Şifrəniz yeniləndi. Yeni şifrə ilə hesabınıza daxil olun."
        });
    } catch (error) {
        return handleError(res, error);
    }
};