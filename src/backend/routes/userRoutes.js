import express from "express";

import {
    createStudent,
    getUsers,
    getUserById,
    getPendingVerifications,
    verifyUser,
    rejectUser,
    deleteUser,
    updateUser,
    updateVerificationStatus,
    updateAccountStatus,
    setPendingAll
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleWare.js";

import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();


// =========================
// GET ALL USERS
// =========================

router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    getUsers
);


// =========================
// PENDING VERIFICATIONS
// =========================

router.get(
    "/verification/pending",
    authMiddleware,
    roleMiddleware("admin"),
    getPendingVerifications
);


// =========================
// SET ALL STUDENTS PENDING
// =========================

router.patch(
    "/verification/pending-all",
    authMiddleware,
    roleMiddleware("admin"),
    setPendingAll
);


// =========================
// VERIFY USER
// Legacy endpoint
// =========================

router.patch(
    "/:id/verify",
    authMiddleware,
    roleMiddleware("admin"),
    verifyUser
);


// =========================
// REJECT USER
// Legacy endpoint
// =========================

router.patch(
    "/:id/reject",
    authMiddleware,
    roleMiddleware("admin"),
    rejectUser
);


// =========================
// UPDATE VERIFICATION STATUS
//
// pending
// verified
// rejected
// =========================

router.patch(
    "/:id/verification",
    authMiddleware,
    roleMiddleware("admin"),
    updateVerificationStatus
);


// =========================
// UPDATE ACCOUNT STATUS
//
// active
// inactive
// =========================

router.patch(
    "/:id/status",
    authMiddleware,
    roleMiddleware("admin"),
    updateAccountStatus
);


// =========================
// GET USER BY ID
// =========================

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    getUserById
);


// =========================
// ADMIN CREATE STUDENT
// =========================

router.post(
    "/students",
    authMiddleware,
    roleMiddleware("admin"),
    createStudent
);


// =========================
// DEACTIVATE USER
// =========================

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteUser
);


// =========================
// UPDATE USER PERSONAL DATA
// =========================

router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateUser
);


export default router;