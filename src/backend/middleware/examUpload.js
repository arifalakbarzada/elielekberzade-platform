import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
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
            "Yalnız thumbnail faylına icazə verilir."
        )
    );
};

const uploadExam = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter
});

export default uploadExam;