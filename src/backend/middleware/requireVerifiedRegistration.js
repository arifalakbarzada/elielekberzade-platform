import EmailVerification from "../models/EmailVerification.js";

import {
    verificationHash
} from "../utils/emailVerification.js";


const requireVerifiedRegistration = async (
    req,
    res,
    next
) => {
    try {
        const authorization =
            req.headers.authorization || "";

        const match =
            /^Bearer ([a-f0-9]{64})$/.exec(authorization);

        if (!match) {
            return res.status(403).json({
                message:
                    "Əvvəlcə email ünvanınızı təsdiqləyin."
            });
        }

        const tokenHash = verificationHash(
            "registration",
            match[1]
        );

        const record = await EmailVerification.findOne({
            registrationTokenHash: tokenHash,
            verifiedAt: { $ne: null },
            usedAt: null,

            registrationExpiresAt: {
                $gt: new Date()
            }
        }).lean();

        if (!record) {
            return res.status(403).json({
                message:
                    "Email təsdiqi etibarsızdır və ya vaxtı bitib. Yeni kod alın."
            });
        }

        req.registrationVerification = {
            email: record._id,
            challengeId: record.challengeId,
            tokenHash
        };

        return next();
    } catch (error) {
        console.error(
            "Registration verification error:",
            error
        );

        return res.status(500).json({
            message:
                "Qeydiyyat icazəsi yoxlanılmadı."
        });
    }
};


export default requireVerifiedRegistration;