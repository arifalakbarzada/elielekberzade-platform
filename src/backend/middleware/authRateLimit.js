import AuthRateLimit from "../models/AuthRateLimit.js";

import {
    normalizeEmail,
    verificationHash
} from "../utils/emailVerification.js";


const consumeLimit = async ({
    scope,
    identity,
    windowMs,
    max
}) => {
    const now = Date.now();
    const windowNumber = Math.floor(now / windowMs);

    const expiresAt = new Date(
        (windowNumber + 1) * windowMs
    );

    const id = verificationHash(
        "rate-limit",
        scope,
        identity,
        windowNumber
    );

    let document;

    try {
        document = await AuthRateLimit.findOneAndUpdate(
            { _id: id },
            {
                $inc: { count: 1 },
                $setOnInsert: { expiresAt }
            },
            {
                upsert: true,
                returnDocument: "after",
                setDefaultsOnInsert: false
            }
        );
    } catch (error) {
        if (error.code !== 11000) throw error;

        document = await AuthRateLimit.findOneAndUpdate(
            { _id: id },
            { $inc: { count: 1 } },
            { returnDocument: "after" }
        );
    }

    return {
        allowed: document.count <= max,
        retryAfter: Math.max(
            1,
            Math.ceil((expiresAt.getTime() - now) / 1000)
        )
    };
};


export const authRateLimit = ({
    scope,
    max,
    windowMs,
    byEmail = false
}) => async (req, res, next) => {
    try {
        const identity = byEmail
            ? normalizeEmail(req.body?.email)
            : req.ip || req.socket.remoteAddress || "unknown";

        const result = await consumeLimit({
            scope,
            identity,
            windowMs,
            max
        });

        if (!result.allowed) {
            res.set("Retry-After", String(result.retryAfter));

            return res.status(429).json({
                message:
                    "Çox sayda sorğu göndərilib. Bir qədər sonra yenidən yoxlayın.",

                retryAfter: result.retryAfter
            });
        }

        return next();
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                message: error.message
            });
        }

        console.error("Auth rate limit error:", error);

        return res.status(500).json({
            message: "Sorğu yoxlanılarkən xəta baş verdi."
        });
    }
};