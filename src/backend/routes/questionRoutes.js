import express from "express";

import {
    createQuestion,
    createBulkQuestions,
    getQuestionsByExam,
    getQuestionImageUrl,
    deleteQuestion,
    getQuestionById,
    updateQuestion,
    reorderQuestions
} from "../controllers/questionController.js";

import authMiddleware from "../middleware/authMiddleWare.js";

import roleMiddleware from "../middleware/roleMiddleware.js";

import uploadQuestionImage from "../middleware/questionUpload.js";

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    uploadQuestionImage.single("image"),
    createQuestion
);

router.post(
    "/bulk",
    authMiddleware,
    roleMiddleware("admin"),
    uploadQuestionImage.array("images", 150),
    createBulkQuestions
);

router.patch(
    "/reorder",
    authMiddleware,
    roleMiddleware("admin"),
    reorderQuestions
);

router.get(
    "/image-url",
    authMiddleware,
    roleMiddleware("admin"),
    getQuestionImageUrl
);

router.get(
    "/exam/:examId",
    authMiddleware,
    roleMiddleware("admin"),
    getQuestionsByExam
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    getQuestionById
);

router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    uploadQuestionImage.single("image"),
    updateQuestion
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteQuestion
);

export default router;