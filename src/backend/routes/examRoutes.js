import express from "express";
import {
    createExam,
    getExams,
    getPublishedExams,
    getExamById,
    updateExam,
    publishExam,
    unpublishExam,
    deleteExam,
    updateExamPin,
    reorderExams,
} from "../controllers/examController.js";
import authMiddleware from "../middleware/authMiddleWare.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import uploadExam from "../middleware/examUpload.js";
const router = express.Router();
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    uploadExam.single("thumbnail"),
    createExam,
);
router.get("/", authMiddleware, roleMiddleware("admin"), getExams);
// Static path MUST precede PATCH /:id.
router.patch("/reorder", authMiddleware, roleMiddleware("admin"), reorderExams);
router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    uploadExam.single("thumbnail"),
    updateExam,
);
router.patch(
    "/:id/pin",
    authMiddleware,
    roleMiddleware("admin"),
    updateExamPin,
);
router.patch(
    "/:id/publish",
    authMiddleware,
    roleMiddleware("admin"),
    publishExam,
);
router.patch(
    "/:id/unpublish",
    authMiddleware,
    roleMiddleware("admin"),
    unpublishExam,
);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteExam);
router.get(
    "/published",
    authMiddleware,
    roleMiddleware("student"),
    getPublishedExams,
);
router.get("/:id", authMiddleware, roleMiddleware("admin"), getExamById);
export default router;
