import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error(
                "Yalnız JPG, PNG və WEBP şəkillərinə icazə verilir."
            )
        );
    }

    cb(null, true);
};

const uploadQuestionImage = multer({
    storage,

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter
});

export default uploadQuestionImage;