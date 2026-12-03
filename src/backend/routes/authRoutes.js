import express from "express";

import {
    register,
    login,
    getMe,
    updateProfile,
    changePassword
} from "../controllers/authController.js";

import {
    requestPasswordResetOtp,
    verifyPasswordResetOtp,
    resetPassword
} from "../controllers/passwordResetController.js";

import {
    requestRegistrationOtp,
    verifyRegistrationOtp
} from "../controllers/emailVerificationController.js";

import authMiddleware from "../middleware/authMiddleWare.js";
import uploadProfileImage from "../middleware/uploadProfileImage.js";

import requireVerifiedRegistration
    from "../middleware/requireVerifiedRegistration.js";

import {
    authRateLimit
} from "../middleware/authRateLimit.js";


const router = express.Router();

const sendIpLimit = authRateLimit({
    scope: "registration-otp-send-ip",
    max: 10,
    windowMs: 15 * 60 * 1000
});

const sendEmailLimit = authRateLimit({
    scope: "registration-otp-send-email",
    max: 5,
    windowMs: 60 * 60 * 1000,
    byEmail: true
});

const verifyIpLimit = authRateLimit({
    scope: "registration-otp-verify-ip",
    max: 40,
    windowMs: 15 * 60 * 1000
});

const registerIpLimit = authRateLimit({
    scope: "registration-complete-ip",
    max: 10,
    windowMs: 15 * 60 * 1000
});

const loginIpLimit = authRateLimit({
    scope: "login-ip",
    max: 10,
    windowMs: 15 * 60 * 1000
});

const loginEmailLimit = authRateLimit({
    scope: "login-email",
    max: 5,
    windowMs: 15 * 60 * 1000,
    byEmail: true
});


const profileUpload = (req, res, next) => {
    uploadProfileImage.single("profileImage")(
        req,
        res,
        (error) => {
            if (!error) return next();

            return res.status(
                error.code === "LIMIT_FILE_SIZE"
                    ? 413
                    : error.status || 400
            ).json({
                message:
                    error.code === "LIMIT_FILE_SIZE"
                        ? "Profil şəklinin ölçüsü maksimum 20 MB ola bilər."
                        : error.message || "Şəkil yüklənmədi."
            });
        }
    );
};


router.post(
    "/register/request-otp",
    sendIpLimit,
    sendEmailLimit,
    requestRegistrationOtp
);

router.post(
    "/register/verify-otp",
    verifyIpLimit,
    verifyRegistrationOtp
);

router.post(
    "/register",
    registerIpLimit,
    requireVerifiedRegistration,
    profileUpload,
    register
);

router.post(
    "/login",
    loginIpLimit,
    loginEmailLimit,
    login
);

router.get(
    "/me",
    authMiddleware,
    getMe
);

router.patch(
    "/profile",
    authMiddleware,
    profileUpload,
    updateProfile
);

router.patch(
    "/password",
    authMiddleware,
    changePassword
);

router.post(
    "/password-reset/request-otp",

    authRateLimit({
        scope: "password-reset-send-ip",
        max: 10,
        windowMs: 15 * 60 * 1000
    }),

    authRateLimit({
        scope: "password-reset-send-email",
        max: 5,
        windowMs: 60 * 60 * 1000,
        byEmail: true
    }),

    requestPasswordResetOtp
);

router.post(
    "/password-reset/verify-otp",

    authRateLimit({
        scope: "password-reset-verify-ip",
        max: 40,
        windowMs: 15 * 60 * 1000
    }),

    authRateLimit({
        scope: "password-reset-verify-email",
        max: 20,
        windowMs: 15 * 60 * 1000,
        byEmail: true
    }),

    verifyPasswordResetOtp
);

router.post(
    "/password-reset/complete",

    authRateLimit({
        scope: "password-reset-complete-ip",
        max: 15,
        windowMs: 15 * 60 * 1000
    }),

    resetPassword
);

export default router;