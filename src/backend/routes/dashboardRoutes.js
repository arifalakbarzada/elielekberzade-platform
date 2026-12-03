import express from "express";
import authMiddleware from "../middleware/authMiddleWare.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { getStudentDashboard } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/",
    authMiddleware,
    roleMiddleware("student"),
    getStudentDashboard
);

export default router;