import mongoose from "mongoose";


const userActivitySchema =
    new mongoose.Schema(
        {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            },

            sessionId: {
                type: String,
                required: true
            },

            startedAt: {
                type: Date,
                default: Date.now
            },

            lastActiveAt: {
                type: Date,
                default: Date.now
            },

            endedAt: {
                type: Date,
                default: null
            },

            duration: {
                type: Number,
                default: 0
            }
        },
        {
            timestamps: true
        }
    );


userActivitySchema.index({
    userId: 1,
    endedAt: 1
});


userActivitySchema.index({
    lastActiveAt: 1
});


const UserActivity =
    mongoose.model(
        "UserActivity",
        userActivitySchema
    );


export default UserActivity;