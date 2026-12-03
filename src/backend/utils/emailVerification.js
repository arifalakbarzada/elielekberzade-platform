import crypto from "node:crypto";


export const verificationError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};


export const normalizeEmail = (value) => {
    if (typeof value !== "string") {
        throw verificationError(
            400,
            "Email ünvanı daxil edilməlidir."
        );
    }

    const email = value.trim().toLowerCase();

    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw verificationError(
            400,
            "Email ünvanı düzgün deyil."
        );
    }

    return email;
};


export const verificationHash = (...parts) => {
    const secret = process.env.OTP_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "OTP_SECRET ən azı 32 simvol olmalıdır."
        );
    }

    return crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(parts))
        .digest("hex");
};