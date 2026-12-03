import mongoose from "mongoose";

const emailVerificationSchema = new mongoose.Schema(
    {
        // Hər email üçün bir sənəd.
        _id: {
            type: String
        },

        challengeId: {
            type: String,
            required: true
        },

        codeHash: {
            type: String,
            required: true
        },

        attempts: {
            type: Number,
            default: 0
        },

        expiresAt: {
            type: Date,
            required: true
        },

        resendAt: {
            type: Date,
            required: true
        },

        verifiedAt: {
            type: Date,
            default: null
        },

        registrationTokenHash: {
            type: String,
            default: null
        },

        registrationExpiresAt: {
            type: Date,
            default: null
        },

        usedAt: {
            type: Date,
            default: null
        },

        cleanupAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

emailVerificationSchema.index(
    { cleanupAt: 1 },
    { expireAfterSeconds: 0 }
);

export default mongoose.model(
    "EmailVerification",
    emailVerificationSchema
);