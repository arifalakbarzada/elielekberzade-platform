import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";


const uploadDirectory = path.join(
    process.cwd(),
    "uploads",
    "profile-images"
);


fs.mkdirSync(uploadDirectory, {
    recursive: true
});


const standardTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp"
]);


const standardExtensions = new Set([
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
]);


const heicTypes = new Set([
    "image/heic",
    "image/heif",
    "image/heic-sequence",
    "image/heif-sequence"
]);


const heicExtensions = new Set([
    ".heic",
    ".heif"
]);


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        const uniqueName =
            `profile-${crypto.randomUUID()}${extension}`;

        cb(null, uniqueName);
    }
});


const fileFilter = (req, file, cb) => {
    const mimeType = (
        file.mimetype || ""
    ).toLowerCase();

    const extension = path
        .extname(file.originalname)
        .toLowerCase();


    const isStandardImage =
        standardTypes.has(mimeType) &&
        standardExtensions.has(extension);


    const isHeicImage =
        heicExtensions.has(extension) &&
        (
            heicTypes.has(mimeType) ||
            mimeType === "application/octet-stream" ||
            mimeType === ""
        );


    if (isStandardImage || isHeicImage) {
        return cb(null, true);
    }


    const error = new Error(
        "Profil şəkli yalnız JPG, PNG, WEBP, HEIC və ya HEIF formatında ola bilər."
    );

    error.status = 400;

    return cb(error, false);
};


const uploadProfileImage = multer({
    storage,
    fileFilter,

    limits: {
        fileSize: 20 * 1024 * 1024
    }
});


export default uploadProfileImage;