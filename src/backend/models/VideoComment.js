import mongoose from "mongoose";

const videoCommentSchema = new mongoose.Schema(
    {
        video: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        authorName: {
            type: String,
            required: true,
            maxlength: 150
        },

        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        parentComment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "VideoComment",
            default: null
        },

        replyRevision: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

videoCommentSchema.index({
    video: 1,
    parentComment: 1,
    _id: -1
});

export default mongoose.model(
    "VideoComment",
    videoCommentSchema
);