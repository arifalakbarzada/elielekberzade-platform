import mongoose from "mongoose";

const examSessionSchema = new mongoose.Schema(
    {
        // =====================================
        // SINAQ
        // =====================================

        examId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Exam",
            required: true,
            index: true
        },

        // =====================================
        // TƏLƏBƏ
        // =====================================

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // =====================================
        // KEÇİCİ TOKEN HASH
        // =====================================

        tokenHash: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        // =====================================
        // BAŞLANMA VAXTI
        // =====================================

        startedAt: {
            type: Date,
            required: true
        },

        // =====================================
        // BİTMƏ VAXTI
        // Maksimum 3 saat,
        // amma Exam deadline-dan artıq ola bilməz.
        // =====================================

        expiresAt: {
            type: Date,
            default: null
        },

        // =====================================
        // SESSION STATUS
        // =====================================

        status: {
            type: String,
            enum: [
                "active",
                "expired",
                "completed",
                "cancelled"
            ],
            default: "active",
            index: true
        }
    },
    {
        timestamps: true
    }
);


// =====================================
// INDEX
// =====================================

// Bir tələbənin müəyyən sınaq üzrə
// session-larını sürətli tapmaq üçün.
examSessionSchema.index({
    examId: 1,
    studentId: 1
});


// =====================================
// MODEL
// =====================================

const ExamSession = mongoose.model(
    "ExamSession",
    examSessionSchema
);

export default ExamSession;