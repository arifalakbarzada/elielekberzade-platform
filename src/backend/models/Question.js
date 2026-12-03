import mongoose from "mongoose";

const matchingLeftSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true
        },

        text: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        _id: false
    }
);

const matchingRightSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true
        },

        text: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        _id: false
    }
);

const questionSchema = new mongoose.Schema(
    {
        examId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Exam",
            required: true,
            index: true
        },

        imageKey: {
            type: String,
            required: true,
            trim: true
        },

        imageName: {
            type: String,
            default: "",
            trim: true
        },

        questionType: {
            type: String,
            enum: [
                "closed",
                "multiselect",
                "open",
                "matching"
            ],
            required: true
        },

        order: {
            type: Number,
            required: true,
            min: 1
        },

        // --------------------------------------------------
        // MULTISELECT VARIANT COUNT
        // --------------------------------------------------

        variantCount: {
            type: Number,
            default: 0,
            min: 0,
            max: 10
        },

        // --------------------------------------------------
        // SINGLE CORRECT ANSWER
        // Used by closed/open questions
        // --------------------------------------------------

        correctAnswer: {
            type: String,
            default: ""
        },

        // --------------------------------------------------
        // MULTIPLE CORRECT ANSWERS
        // Example: ["2", "4", "6"]
        // --------------------------------------------------

        correctAnswers: {
            type: [String],
            default: []
        },

        // --------------------------------------------------
        // MATCHING
        // --------------------------------------------------

        matchingLeft: {
            type: [matchingLeftSchema],
            default: []
        },

        matchingRight: {
            type: [matchingRightSchema],
            default: []
        },

        correctMatches: {
            type: Map,
            of: [String],
            default: {}
        }
    },
    {
        timestamps: true
    }
);

questionSchema.index({
    examId: 1,
    order: 1
});

const Question = mongoose.model(
    "Question",
    questionSchema
);

export default Question;