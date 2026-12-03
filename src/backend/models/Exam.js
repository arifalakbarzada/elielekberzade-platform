import mongoose from "mongoose";
const ALLOWED_SUBJECTS = [
    "Məntiq",
    "İnformatika",
    "İngilis dili",
    "Rus dili",
    "Riyaziyyat",
];
const examSectionSchema = new mongoose.Schema(
    {
        subject: { type: String, enum: ALLOWED_SUBJECTS, required: true },
        startQuestion: { type: Number, required: true, min: 1 },
        endQuestion: { type: Number, required: true, min: 1 },
    },
    { _id: false },
);
const examSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: "" },
        subjects: {
            type: [String],
            required: true,
            validate: {
                validator(value) {
                    return (
                        Array.isArray(value) &&
                        value.length >= 1 &&
                        value.length <= 3 &&
                        value.every((subject) =>
                            ALLOWED_SUBJECTS.includes(subject),
                        ) &&
                        new Set(value).size === value.length &&
                        !(
                            value.includes("İngilis dili") &&
                            value.includes("Rus dili")
                        )
                    );
                },
                message:
                    "Sınaq 1-3 fərqli fəndən ibarət olmalıdır. İngilis dili və Rus dili eyni sınaqda ola bilməz.",
            },
        },
        sections: {
            type: [examSectionSchema],
            required: true,
            validate: {
                validator: (value) =>
                    Array.isArray(value) &&
                    value.length >= 1 &&
                    value.length <= 3,
                message: "Sınaqda 1-3 fənn bölməsi olmalıdır.",
            },
        },
        duration: { type: Number, default: null, min: 1 },
        deadline: { type: Date, default: null },
        attemptLimit: { type: Number, default: null, min: 1 },
        visibility: {
            type: String,
            enum: ["public", "private"],
            default: "public",
            required: true,
        },
        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
        },
        thumbnailKey: { type: String, required: true, trim: true },
        order: {
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isSafeInteger,
                message: "Sıra mənfi olmayan tam ədəd olmalıdır.",
            },
        },
        pinSlot: {
            type: Number,
            default: null,
            validate: {
                validator: (value) =>
                    value === null || value === 1 || value === 2,
                message: "pinSlot yalnız null, 1 və ya 2 ola bilər.",
            },
        },
        examType: {
            type: String,
            enum: {
                values: ["general", "topic"],
                message: "Sınağın tipi general və ya topic olmalıdır.",
            },
            default: "general",
            required: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true },
);
examSchema.index(
    { pinSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { pinSlot: { $type: "number" } },
    },
);
examSchema.index({ order: 1, createdAt: -1, _id: 1 });
const Exam = mongoose.model("Exam", examSchema);
export default Exam;
