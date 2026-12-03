import mongoose from "mongoose";

const pdfSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        subject: {
            type: String,
            required: true,
            trim: true
        },

        fileName: {
            type: String,
            required: true,
            trim: true
        },

        fileKey: {
            type: String,
            required: true,
            trim: true
        },

        fileSize: {
            type: Number,
            required: true,
            min: 0
        },

        thumbnailKey: {
            type: String,
            required: true,
            trim: true
        },

        access: {
            type: String,
            enum: [
                "public",
                "private"
            ],
            default: "public"
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        order: {
            type: Number,
            required: true
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const PDF = mongoose.model(
    "PDF",
    pdfSchema
);

export default PDF;