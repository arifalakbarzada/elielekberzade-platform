import mongoose from "mongoose";

import User from "../models/User.js";
import Video from "../models/Video.js";

import VideoLike from "../models/VideoLike.js";
import VideoComment from "../models/VideoComment.js";


const handleError = (res, error) => {
    console.error("Video engagement error:", error);

    return res.status(error.status || 500).json({
        message: error.status
            ? error.message
            : "Əməliyyat yerinə yetirilə bilmədi."
    });
};


const commentJSON = (comment, user) => ({
    _id: comment._id,
    authorName: comment.authorName,
    text: comment.text,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,

    parentComment: comment.parentComment || null,

    replies: Array.isArray(comment.replies)
        ? comment.replies.map((reply) =>
            commentJSON(reply, user)
        )
        : [],

    canEdit:
        String(comment.user) === String(user._id),

    canDelete:
        user.role === "admin" ||
        String(comment.user) === String(user._id)
});


const validCommentId = (req, res) => {
    if (
        !mongoose.isObjectIdOrHexString(
            req.params.commentId
        )
    ) {
        res.status(400).json({
            message: "Rəy ID-si düzgün deyil."
        });

        return false;
    }

    return true;
};


const readText = (req) =>
    typeof req.body?.text === "string"
        ? req.body.text.trim()
        : "";


/* İstifadəçi və videoya giriş yoxlaması */
export const prepareVideoEngagement = async (
    req,
    res,
    next
) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const { videoId } = req.params;

        if (!mongoose.isObjectIdOrHexString(videoId)) {
            return res.status(400).json({
                message: "Video ID düzgün deyil."
            });
        }

        const userId =
            req.user?.userId ||
            req.user?._id ||
            req.user?.id;

        if (
            !userId ||
            !mongoose.isObjectIdOrHexString(userId)
        ) {
            return res.status(401).json({
                message: "İstifadəçi sessiyası tapılmadı."
            });
        }

        const user = await User.findById(userId)
            .select(
                "_id name surname role status verificationStatus isDeleted"
            )
            .lean();

        if (!user || user.isDeleted === true) {
            return res.status(401).json({
                message: "İstifadəçi tapılmadı."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                message: "Hesabınız aktiv deyil."
            });
        }

        if (!["admin", "student"].includes(user.role)) {
            return res.status(403).json({
                message: "Bu əməliyyat üçün icazəniz yoxdur."
            });
        }

        const video = await Video.findOne({
            _id: videoId,
            isDeleted: false
        })
            .select("_id access isDeleted")
            .lean();

        if (!video) {
            return res.status(404).json({
                message: "Video tapılmadı."
            });
        }

        const allowed =
            user.role === "admin" ||
            video.access === "public" ||
            (
                video.access === "private" &&
                user.role === "student" &&
                user.verificationStatus === "verified"
            );

        if (!allowed) {
            return res.status(403).json({
                message: "Bu videoya giriş icazəniz yoxdur."
            });
        }

        req.engagementUser = user;
        req.engagementVideo = video;

        return next();
    } catch (error) {
        return handleError(res, error);
    }
};


/* Saylar və şəxsi like vəziyyəti */
export const getVideoEngagement = async (req, res) => {
    try {
        const video = req.engagementVideo._id;
        const user = req.engagementUser._id;

        const [
            likesCount,
            commentsCount,
            liked
        ] = await Promise.all([
            VideoLike.countDocuments({ video }),

            // Əsas rəylər və cavabların ümumi sayı.
            VideoComment.countDocuments({ video }),

            VideoLike.exists({ video, user })
        ]);

        return res.json({
            likesCount,
            commentsCount,
            likedByMe: Boolean(liked)
        });
    } catch (error) {
        return handleError(res, error);
    }
};


/* Like əlavə et / geri götür */
export const updateVideoLike = async (req, res) => {
    try {
        const liked = req.body?.liked;

        if (typeof liked !== "boolean") {
            return res.status(400).json({
                message: "liked boolean olmalıdır."
            });
        }

        const filter = {
            video: req.engagementVideo._id,
            user: req.engagementUser._id
        };

        if (liked) {
            try {
                await VideoLike.updateOne(
                    filter,
                    {
                        $setOnInsert: filter
                    },
                    {
                        upsert: true,
                        runValidators: true
                    }
                );
            } catch (error) {
                if (error.code !== 11000) {
                    throw error;
                }
            }
        } else {
            await VideoLike.deleteOne(filter);
        }

        const [
            likesCount,
            likedNow
        ] = await Promise.all([
            VideoLike.countDocuments({
                video: filter.video
            }),
            VideoLike.exists(filter)
        ]);

        return res.json({
            likesCount,
            likedByMe: Boolean(likedNow)
        });
    } catch (error) {
        return handleError(res, error);
    }
};


/* Əsas rəylər və onların cavabları */
export const getVideoComments = async (req, res) => {
    try {
        const { before } = req.query;

        if (
            before !== undefined &&
            (
                typeof before !== "string" ||
                !mongoose.isObjectIdOrHexString(before)
            )
        ) {
            return res.status(400).json({
                message: "Rəy səhifələmə ID-si düzgün deyil."
            });
        }

        const video = req.engagementVideo._id;

        // Yalnız əsas rəylər səhifələnir.
        const filter = {
            video,
            parentComment: null
        };

        if (before) {
            filter._id = {
                $lt: before
            };
        }

        const [
            rows,
            commentsCount
        ] = await Promise.all([
            VideoComment.find(filter)
                .sort({ _id: -1 })
                .limit(11)
                .select(
                    "_id user authorName text createdAt updatedAt"
                )
                .lean(),

            VideoComment.countDocuments({ video })
        ]);

        const comments = rows.slice(0, 10);

        const commentIds = comments.map(
            (comment) => comment._id
        );

        const replies = commentIds.length > 0
            ? await VideoComment.find({
                video,
                parentComment: {
                    $in: commentIds
                }
            })
                .sort({ createdAt: 1 })
                .select(
                    "_id user authorName text parentComment createdAt updatedAt"
                )
                .lean()
            : [];

        const repliesByParent = replies.reduce(
            (result, reply) => {
                const key = String(reply.parentComment);

                if (!result[key]) {
                    result[key] = [];
                }

                result[key].push(reply);

                return result;
            },
            {}
        );

        const nestedComments = comments.map((comment) => ({
            ...comment,
            replies:
                repliesByParent[String(comment._id)] || []
        }));

        return res.json({
            comments: nestedComments.map((comment) =>
                commentJSON(comment, req.engagementUser)
            ),

            commentsCount,

            nextCursor:
                rows.length > 10
                    ? String(comments[comments.length - 1]._id)
                    : null
        });
    } catch (error) {
        return handleError(res, error);
    }
};


/* Yeni əsas rəy və ya cavab */
export const createVideoComment = async (req, res) => {
    try {
        const text = readText(req);

        if (!text || text.length > 1000) {
            return res.status(400).json({
                message: "Rəy 1–1000 simvol arasında olmalıdır."
            });
        }

        const user = req.engagementUser;
        const video = req.engagementVideo._id;

        const parentCommentId =
            req.body?.parentCommentId ?? null;

        if (
            parentCommentId !== null &&
            !mongoose.isObjectIdOrHexString(parentCommentId)
        ) {
            return res.status(400).json({
                message: "Cavab verilən rəy ID-si düzgün deyil."
            });
        }

        const authorName = [
            user.name,
            user.surname
        ]
            .filter((value) => typeof value === "string")
            .join(" ")
            .trim()
            .slice(0, 150) || "İstifadəçi";

        const payload = {
            video,
            user: user._id,
            authorName,
            text,
            parentComment: parentCommentId
        };

        let comment;

        if (parentCommentId === null) {
            comment = await VideoComment.create(payload);
        } else {
            comment = await mongoose.connection.transaction(
                async (session) => {
                    // Yalnız eyni videodakı əsas rəyə cavab yazılır.
                    const parent = await VideoComment.findOneAndUpdate(
                        {
                            _id: parentCommentId,
                            video,
                            parentComment: null
                        },
                        {
                            $inc: {
                                replyRevision: 1
                            }
                        },
                        {
                            session,
                            new: true,
                            timestamps: false
                        }
                    );

                    if (!parent) {
                        const error = new Error(
                            "Cavab verilən əsas rəy tapılmadı."
                        );

                        error.status = 404;
                        throw error;
                    }

                    const created = await VideoComment.create(
                        [payload],
                        { session }
                    );

                    return created[0];
                }
            );
        }

        const commentsCount =
            await VideoComment.countDocuments({ video });

        return res.status(201).json({
            comment: commentJSON(comment, user),

            parentCommentId: parentCommentId
                ? String(parentCommentId)
                : null,

            commentsCount
        });
    } catch (error) {
        return handleError(res, error);
    }
};


/* Müəllif öz rəyini və ya cavabını redaktə edir */
export const editVideoComment = async (req, res) => {
    try {
        if (!validCommentId(req, res)) return;

        const text = readText(req);

        if (!text || text.length > 1000) {
            return res.status(400).json({
                message: "Rəy 1–1000 simvol arasında olmalıdır."
            });
        }

        const comment = await VideoComment.findOneAndUpdate(
            {
                _id: req.params.commentId,
                video: req.engagementVideo._id,
                user: req.engagementUser._id
            },
            {
                $set: { text }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!comment) {
            return res.status(404).json({
                message:
                    "Rəy tapılmadı və ya redaktə icazəniz yoxdur."
            });
        }

        return res.json({
            comment: commentJSON(
                comment,
                req.engagementUser
            )
        });
    } catch (error) {
        return handleError(res, error);
    }
};


/* Həqiqi silmə */
export const deleteVideoComment = async (req, res) => {
    try {
        if (!validCommentId(req, res)) return;

        const filter = {
            _id: req.params.commentId,
            video: req.engagementVideo._id
        };

        if (req.engagementUser.role !== "admin") {
            filter.user = req.engagementUser._id;
        }

        const deleted = await mongoose.connection.transaction(
            async (session) => {
                const comment =
                    await VideoComment.findOneAndDelete(
                        filter,
                        { session }
                    );

                if (!comment) {
                    const error = new Error(
                        "Rəy tapılmadı və ya silmə icazəniz yoxdur."
                    );

                    error.status = 404;
                    throw error;
                }

                // Əsas rəy silinirsə, cavablarını da sil.
                if (!comment.parentComment) {
                    await VideoComment.deleteMany(
                        {
                            video: req.engagementVideo._id,
                            parentComment: comment._id
                        },
                        { session }
                    );
                }

                return comment;
            }
        );

        const commentsCount =
            await VideoComment.countDocuments({
                video: req.engagementVideo._id
            });

        return res.json({
            deletedId: String(deleted._id),
            commentsCount
        });
    } catch (error) {
        return handleError(res, error);
    }
};