import express from "express";

import {
    getExamResultById,
    getExamResults
} from "../controllers/examResultController.js";

import authMiddleware from "../middleware/authMiddleWare.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();


// =====================================
// STUDENT - BÜTÜN NƏTİCƏLƏR
// =====================================

router.get(
    "/",
    authMiddleware,
    roleMiddleware("student"),
    getExamResults
);


// =====================================
// STUDENT - BİR NƏTİCƏ
// =====================================

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("student"),
    getExamResultById
);


export default router;