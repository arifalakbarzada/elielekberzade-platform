import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.fieldname === "file") {
        const isPDF =
            file.mimetype === "application/pdf" ||
            file.originalname
                .toLowerCase()
                .endsWith(".pdf");

        if (!isPDF) {
            return cb(
                new Error(
                    "Yalnız PDF fayllarına icazə verilir."
                )
            );
        }

        return cb(null, true);
    }

    if (file.fieldname === "thumbnail") {
        const isImage =
            file.mimetype === "image/jpeg" ||
            file.mimetype === "image/png" ||
            file.mimetype === "image/webp";

        if (!isImage) {
            return cb(
                new Error(
                    "Thumbnail yalnız JPG, PNG və WEBP formatında ola bilər."
                )
            );
        }

        return cb(null, true);
    }

    return cb(
        new Error(
            "Yalnız PDF və thumbnail fayllarına icazə verilir."
        )
    );
};

const uploadPDF = multer({
    storage,

    limits: {
        fileSize: 150 * 1024 * 1024
    },

    fileFilter
});

export default uploadPDF;