import express from "express";

import {
    startExamSession,
    getExamSession,
    completeExamSession,
    reactivateExamSession,
    getExamQuestions,
    submitExam
} from "../controllers/examSessionController.js";

import authMiddleware from "../middleware/authMiddleWare.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();


// =====================================
// STUDENT - SINAĞI BAŞLAT
// =====================================

router.post(
    "/start",
    authMiddleware,
    roleMiddleware("student"),
    startExamSession
);


// =====================================
// STUDENT - TOKEN İLƏ SESSİYANI GÖR
// =====================================

router.get(
    "/:token",
    authMiddleware,
    roleMiddleware("student"),
    getExamSession
);


// =====================================
// STUDENT - SINAQ SUALLARINI GÖR
// =====================================

router.get(
    "/:token/questions",
    authMiddleware,
    roleMiddleware("student"),
    getExamQuestions
);


// =====================================
// STUDENT - SINAĞI TAMAMLA
// =====================================

router.post(
    "/:token/complete",
    authMiddleware,
    roleMiddleware("student"),
    completeExamSession
);


// =====================================
// STUDENT - SINAĞI GÖNDƏR
// =====================================

router.post(
    "/:token/submit",
    authMiddleware,
    roleMiddleware("student"),
    submitExam
);


// =====================================
// ADMIN - SESSİYANI YENİDƏN AKTİVLƏŞDİR
// =====================================

router.post(
    "/:sessionId/reactivate",
    authMiddleware,
    roleMiddleware("admin"),
    reactivateExamSession
);


export default router;