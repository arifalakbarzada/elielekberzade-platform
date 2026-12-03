import express from "express";

import {
    heartbeat,
    endActivitySession,
    getUserActivityStats,
    getMyActivityStats,
    getActivityLeaderboard
} from "../controllers/userActivityController.js";

import verifyToken
    from "../middleware/authMiddleWare.js";


const router =
    express.Router();


router.post(
    "/heartbeat",
    verifyToken,
    heartbeat
);


router.post(
    "/end-session",
    verifyToken,
    endActivitySession
);


router.get(
    "/stats",
    verifyToken,
    getUserActivityStats
);

router.get(
    "/me",
    verifyToken,
    getMyActivityStats
);

router.get(
    "/leaderboard",
    verifyToken,
    getActivityLeaderboard
);

export default router;