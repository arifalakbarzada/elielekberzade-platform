import express from "express";

import {
    createVideo,
    getVideos,
    getVideoById,
    getVideoThumbnail,
    updateVideo,
    deleteVideo,
    reorderVideos,
    initializeVideoOrder
} from "../controllers/videoController.js";

import authMiddleware from "../middleware/authMiddleWare.js";

import optionalAuthMiddleware
    from "../middleware/optionalAuthMiddleware.js";

import roleMiddleware from "../middleware/roleMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";


const router = express.Router();


// Public + istifadəçiyə uyğun private videolar
router.get(
    "/",
    optionalAuthMiddleware,
    getVideos
);

router.get(
    "/:id/thumbnail",
    optionalAuthMiddleware,
    getVideoThumbnail
);

router.get(
    "/:id",
    optionalAuthMiddleware,
    getVideoById
);


// Admin əməliyyatları
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    upload.single("thumbnail"),
    createVideo
);

router.patch(
    "/initialize-order",
    authMiddleware,
    roleMiddleware("admin"),
    initializeVideoOrder
);

router.patch(
    "/reorder",
    authMiddleware,
    roleMiddleware("admin"),
    reorderVideos
);

router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    upload.single("thumbnail"),
    updateVideo
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteVideo
);


export default router;