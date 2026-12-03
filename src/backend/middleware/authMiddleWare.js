import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Authorization token tələb olunur."
        });
    }

    const match = /^Bearer ([^\s]+)$/.exec(authHeader);

    if (!match) {
        return res.status(401).json({
            message: "Token formatı yanlışdır."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            match[1],
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch {
        return res.status(401).json({
            message: "Token etibarsızdır və ya vaxtı bitib."
        });
    }

    if (
        !decoded ||
        typeof decoded !== "object" ||
        !mongoose.isObjectIdOrHexString(decoded.userId)
    ) {
        return res.status(401).json({
            message: "Token etibarsızdır."
        });
    }

    let user;

    try {
        user = await User.findById(decoded.userId)
            .select("_id role status authVersion")
            .lean();
    } catch (error) {
        console.error("Authentication database error:", error);

        return res.status(500).json({
            message: "Sessiya yoxlanılarkən xəta baş verdi."
        });
    }

    if (!user) {
        return res.status(401).json({
            message: "İstifadəçi tapılmadı."
        });
    }

    if (user.status !== "active") {
        return res.status(403).json({
            message: "Bu hesab aktiv deyil."
        });
    }

    const tokenVersion = decoded.authVersion ?? 0;
    const currentVersion = user.authVersion ?? 0;

    if (
        !Number.isInteger(tokenVersion) ||
        tokenVersion < 0 ||
        tokenVersion !== currentVersion
    ) {
        return res.status(401).json({
            message:
                "Sessiyanız bitib. Yenidən hesabınıza daxil olun."
        });
    }

    req.user = {
        ...decoded,
        userId: String(user._id),
        role: user.role,
        authVersion: currentVersion
    };

    return next();
};

export default authMiddleware;