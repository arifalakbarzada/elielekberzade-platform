import express from "express";

import authMiddleware
    from "../middleware/authMiddleWare.js";

import roleMiddleware
    from "../middleware/roleMiddleware.js";

import {
    prepareVideoEngagement,
    getVideoEngagement,
    updateVideoLike,
    getVideoComments,
    createVideoComment,
    editVideoComment,
    deleteVideoComment
} from "../controllers/videoEngagementController.js";


const router = express.Router();

router.use(
    authMiddleware,
    roleMiddleware("admin", "student")
);

router.use(
    "/:videoId",
    prepareVideoEngagement
);

router.get(
    "/:videoId",
    getVideoEngagement
);

router.put(
    "/:videoId/like",
    updateVideoLike
);

router.get(
    "/:videoId/comments",
    getVideoComments
);

router.post(
    "/:videoId/comments",
    createVideoComment
);

router.patch(
    "/:videoId/comments/:commentId",
    editVideoComment
);

router.delete(
    "/:videoId/comments/:commentId",
    deleteVideoComment
);

export default router;