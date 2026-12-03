import mongoose from "mongoose";


// =====================================
// ANSWER SCHEMA
// =====================================

const answerSchema = new mongoose.Schema(
    {
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true
        },

        answer: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        correctAnswer: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        isCorrect: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: false
    }
);


// =====================================
// EXAM RESULT SCHEMA
// =====================================

const examResultSchema = new mongoose.Schema(
    {
        // =====================================
        // EXAM
        // =====================================

        examId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Exam",
            required: true,
            index: true
        },

        // =====================================
        // STUDENT
        // =====================================

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // =====================================
        // SESSION
        // =====================================
        // Bir session yalnız bir dəfə
        // submit edilə bilər.
        // =====================================

        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ExamSession",
            required: true,
            unique: true,
            index: true
        },

        // =====================================
        // ANSWERS
        // =====================================

        answers: {
            type: [answerSchema],
            default: []
        },

        // =====================================
        // STATISTICS
        // =====================================

        totalQuestions: {
            type: Number,
            default: 0,
            min: 0
        },

        correctCount: {
            type: Number,
            default: 0,
            min: 0
        },

        wrongCount: {
            type: Number,
            default: 0,
            min: 0
        },

        unansweredCount: {
            type: Number,
            default: 0,
            min: 0
        },

        // =====================================
        // SCORE
        // =====================================

        score: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        // =====================================
        // SUBMITTED AT
        // =====================================

        submittedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);


// =====================================
// INDEX
// =====================================

// Tələbənin exam nəticələrini
// sürətli tapmaq üçün.
examResultSchema.index({
    examId: 1,
    studentId: 1
});


// =====================================
// MODEL
// =====================================

const ExamResult = mongoose.model(
    "ExamResult",
    examResultSchema
);

export default ExamResult;