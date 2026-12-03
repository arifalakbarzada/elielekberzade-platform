import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true,
            trim: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        subject: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        thumbnailKey: {
            type: String,
            required: true,
            trim: true
        },

        access: {
            type: String,
            enum: ["public", "private"],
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

const Video = mongoose.model(
    "Video",
    videoSchema
);

export default Video;