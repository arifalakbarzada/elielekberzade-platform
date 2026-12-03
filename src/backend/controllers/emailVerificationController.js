import crypto from "node:crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import EmailVerification from "../models/EmailVerification.js";

import {
    normalizeEmail,
    verificationHash,
    verificationError
} from "../utils/emailVerification.js";

import {
    sendRegistrationOtp
} from "../utils/sendEmail.js";


const OTP_LIFETIME = 5 * 60 * 1000;
const RESEND_DELAY = 60 * 1000;
const REGISTRATION_LIFETIME = 10 * 60 * 1000;


const handleError = (res, error) => {
    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    console.error("Email verification error:", error);

    return res.status(500).json({
        message: "Email təsdiqi zamanı xəta baş verdi."
    });
};


// İlk kod və təkrar kod eyni endpoint vasitəsilə göndərilir.
export const requestRegistrationOtp = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);

        const exists = await User.exists({ email });

        if (exists) {
            throw verificationError(
                409,
                "Bu email artıq qeydiyyatdan keçib."
            );
        }

        const now = new Date();
        const challengeId = crypto.randomUUID();

        const code = crypto
            .randomInt(0, 1000000)
            .toString()
            .padStart(6, "0");

        const expiresAt = new Date(
            now.getTime() + OTP_LIFETIME
        );

        const resendAt = new Date(
            now.getTime() + RESEND_DELAY
        );

        try {
            await EmailVerification.findOneAndUpdate(
                {
                    _id: email,
                    resendAt: { $lte: now }
                },
                {
                    $set: {
                        challengeId,

                        codeHash: verificationHash(
                            "otp",
                            email,
                            challengeId,
                            code
                        ),

                        attempts: 0,
                        expiresAt,
                        resendAt,
                        verifiedAt: null,
                        registrationTokenHash: null,
                        registrationExpiresAt: null,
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
        } catch (error) {
            if (error.code !== 11000) throw error;

            const current = await EmailVerification
                .findById(email)
                .select("resendAt")
                .lean();

            const retryAfter = Math.max(
                1,
                Math.ceil(
                    (
                        new Date(current?.resendAt || Date.now()).getTime() -
                        Date.now()
                    ) / 1000
                )
            );

            res.set("Retry-After", String(retryAfter));

            return res.status(429).json({
                message:
                    "Yeni kod göndərmək üçün bir qədər gözləyin.",

                retryAfter
            });
        }

        try {
            await sendRegistrationOtp(email, code);
        } catch (error) {
            // Başqa sorğunun yaratdığı yeni kod silinməsin.
            await EmailVerification.deleteOne({
                _id: email,
                challengeId
            });

            console.error(
                "Registration email delivery failed:",
                error.code || error.name
            );

            return res.status(502).json({
                message:
                    "Email göndərilmədi. Bir qədər sonra yenidən yoxlayın."
            });
        }

        return res.status(200).json({
            message: "Təsdiq kodu email ünvanınıza göndərildi.",
            challengeId,
            expiresAt: expiresAt.toISOString(),
            resendAt: resendAt.toISOString()
        });
    } catch (error) {
        return handleError(res, error);
    }
};


export const verifyRegistrationOtp = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);

        const code = req.body?.code;
        const challengeId = req.body?.challengeId;

        if (
            typeof code !== "string" ||
            !/^\d{6}$/.test(code) ||
            typeof challengeId !== "string" ||
            challengeId.length > 100
        ) {
            throw verificationError(
                400,
                "6 rəqəmli təsdiq kodunu daxil edin."
            );
        }

        const registrationToken = crypto
            .randomBytes(32)
            .toString("hex");

        const result = await mongoose.connection.transaction(
            async (session) => {
                const now = new Date();

                // Eyni anda gələn yoxlamalar da cəhd sayına daxildir.
                const record = await EmailVerification.findOneAndUpdate(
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
                            "Kodun vaxtı bitib, istifadə edilib və ya cəhd limiti dolub. Yeni kod alın."
                    };
                }

                const candidateHash = verificationHash(
                    "otp",
                    email,
                    challengeId,
                    code
                );

                const matches = crypto.timingSafeEqual(
                    Buffer.from(record.codeHash, "hex"),
                    Buffer.from(candidateHash, "hex")
                );

                if (!matches) {
                    // Xəta atılmır: yanlış cəhd transaction-da saxlanılır.
                    return {
                        status: 400,
                        message:
                            record.attempts >= 5
                                ? "Cəhd limiti doldu. Yeni kod alın."
                                : `Kod yanlışdır. ${5 - record.attempts} cəhd qalıb.`
                    };
                }

                record.verifiedAt = now;

                record.registrationTokenHash = verificationHash(
                    "registration",
                    registrationToken
                );

                record.registrationExpiresAt = new Date(
                    now.getTime() + REGISTRATION_LIFETIME
                );

                await record.save({ session });

                return {
                    status: 200
                };
            }
        );

        res.set("Cache-Control", "no-store");

        if (result.status !== 200) {
            return res.status(result.status).json({
                message: result.message
            });
        }

        return res.json({
            message: "Email təsdiqləndi.",
            registrationToken
        });
    } catch (error) {
        return handleError(res, error);
    }
};