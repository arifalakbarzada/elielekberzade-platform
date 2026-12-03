import mongoose from "mongoose";

const passwordResetSchema = new mongoose.Schema(
    {
        _id: {
            type: String
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Sorğu yaradılarkən hesabın giriş versiyası.
        authVersion: {
            type: Number,
            required: true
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

        verifiedAt: {
            type: Date,
            default: null
        },

        resetTokenHash: {
            type: String,
            default: null
        },

        resetExpiresAt: {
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

passwordResetSchema.index(
    { cleanupAt: 1 },
    { expireAfterSeconds: 0 }
);

export default mongoose.model(
    "PasswordReset",
    passwordResetSchema
);