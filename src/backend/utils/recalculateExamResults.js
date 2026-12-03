import ExamResult from "../models/ExamResult.js";
import Question from "../models/Question.js";


// --------------------------------------------------
// ARRAY BƏRABƏRLİYİ
// --------------------------------------------------

const arraysEqual = (
    a = [],
    b = []
) => {
    if (
        !Array.isArray(a) ||
        !Array.isArray(b)
    ) {
        return false;
    }

    if (
        a.length !==
        b.length
    ) {
        return false;
    }

    const sortedA =
        [...a]
            .map(String)
            .sort();

    const sortedB =
        [...b]
            .map(String)
            .sort();

    return sortedA.every(
        (
            value,
            index
        ) =>
            value ===
            sortedB[index]
    );
};


// --------------------------------------------------
// MATCHING NORMALIZE
// --------------------------------------------------

const normalizeMatchingObject = (
    value
) => {
    if (
        value instanceof Map
    ) {
        return Object.fromEntries(
            value
        );
    }

    if (
        value &&
        typeof value.toObject ===
            "function"
    ) {
        return value.toObject();
    }

    return value || {};
};


// --------------------------------------------------
// MATCHING BƏRABƏRLİYİ
// --------------------------------------------------

const matchingEqual = (
    studentAnswer = {},
    correctMatches
) => {
    if (
        !studentAnswer ||
        typeof studentAnswer !==
            "object" ||
        Array.isArray(
            studentAnswer
        )
    ) {
        return false;
    }

    const correctObject =
        normalizeMatchingObject(
            correctMatches
        );

    const studentKeys =
        Object.keys(
            studentAnswer
        );

    const correctKeys =
        Object.keys(
            correctObject
        );

    if (
        studentKeys.length !==
        correctKeys.length
    ) {
        return false;
    }

    for (
        const leftId of
        correctKeys
    ) {
        const studentValues =
            studentAnswer[leftId] ||
            [];

        const correctValues =
            correctObject[leftId] ||
            [];

        if (
            !arraysEqual(
                studentValues,
                correctValues
            )
        ) {
            return false;
        }
    }

    return true;
};


// --------------------------------------------------
// CAVAB VERİLİBMİ?
// --------------------------------------------------

const isAnswerProvided = (
    answer
) => {
    if (
        answer === undefined ||
        answer === null
    ) {
        return false;
    }

    if (
        typeof answer ===
            "string" &&
        answer.trim() === ""
    ) {
        return false;
    }

    if (
        Array.isArray(
            answer
        ) &&
        answer.length === 0
    ) {
        return false;
    }

    if (
        answer &&
        typeof answer ===
            "object" &&
        !Array.isArray(
            answer
        ) &&
        Object.keys(
            answer
        ).length === 0
    ) {
        return false;
    }

    return true;
};


// --------------------------------------------------
// CURRENT CORRECT ANSWER
// --------------------------------------------------

const getCorrectAnswerValue = (
    question
) => {
    if (
        question.questionType ===
        "multiselect"
    ) {
        return Array.isArray(
            question.correctAnswers
        )
            ? question.correctAnswers
            : [];
    }

    if (
        question.questionType ===
        "matching"
    ) {
        return normalizeMatchingObject(
            question.correctMatches
        );
    }

    return (
        question.correctAnswer ??
        null
    );
};


// --------------------------------------------------
// CAVABI YOXLA
// --------------------------------------------------

const checkQuestionAnswer = (
    question,
    studentAnswer
) => {
    const isAnswered =
        isAnswerProvided(
            studentAnswer
        );

    if (!isAnswered) {
        return {
            isAnswered: false,
            isCorrect: false
        };
    }

    let isCorrect = false;

    switch (
        question.questionType
    ) {
        case "closed":
        case "open":

            isCorrect =
                String(
                    studentAnswer
                )
                    .trim()
                    .toLowerCase() ===
                String(
                    question.correctAnswer ??
                    ""
                )
                    .trim()
                    .toLowerCase();

            break;

        case "multiselect":

            isCorrect =
                arraysEqual(
                    studentAnswer,
                    question.correctAnswers ||
                    []
                );

            break;

        case "matching":

            isCorrect =
                matchingEqual(
                    studentAnswer,
                    question.correctMatches
                );

            break;

        default:

            isCorrect =
                false;
    }

    return {
        isAnswered: true,
        isCorrect
    };
};


// --------------------------------------------------
// EXAM RESULTS RECALCULATION
// --------------------------------------------------

export const recalculateExamResults =
    async (
        examId
    ) => {
        if (!examId) {
            return {
                updatedResults: 0
            };
        }

        const questions =
            await Question.find({
                examId
            })
                .select(
                    "_id questionType correctAnswer correctAnswers correctMatches"
                )
                .lean();

        const questionMap =
            new Map(
                questions.map(
                    (
                        question
                    ) => [
                        question._id.toString(),
                        question
                    ]
                )
            );

        const results =
            await ExamResult.find({
                examId
            })
                .select(
                    "_id answers totalQuestions correctCount wrongCount unansweredCount score"
                )
                .lean();

        if (
            results.length ===
            0
        ) {
            return {
                updatedResults: 0
            };
        }

        const operations = [];

        for (
            const result of
            results
        ) {
            let correctCount = 0;
            let wrongCount = 0;
            let unansweredCount = 0;

            const updatedAnswers =
                (result.answers || [])
                    .map(
                        (
                            answerItem
                        ) => {
                            const questionId =
                                answerItem
                                    ?.questionId
                                    ?.toString();

                            const question =
                                questionId
                                    ? questionMap.get(
                                        questionId
                                    )
                                    : null;

                            if (!question) {
                                const answered =
                                    isAnswerProvided(
                                        answerItem
                                            ?.answer
                                    );

                                if (
                                    !answered
                                ) {
                                    unansweredCount++;
                                } else if (
                                    answerItem
                                        ?.isCorrect
                                ) {
                                    correctCount++;
                                } else {
                                    wrongCount++;
                                }

                                return answerItem;
                            }

                            const {
                                isAnswered,
                                isCorrect
                            } =
                                checkQuestionAnswer(
                                    question,
                                    answerItem
                                        ?.answer
                                );

                            if (
                                !isAnswered
                            ) {
                                unansweredCount++;
                            } else if (
                                isCorrect
                            ) {
                                correctCount++;
                            } else {
                                wrongCount++;
                            }

                            return {
                                ...answerItem,

                                correctAnswer:
                                    getCorrectAnswerValue(
                                        question
                                    ),

                                isCorrect
                            };
                        }
                    );

            const totalQuestions =
                updatedAnswers.length;

            const score =
                totalQuestions > 0
                    ? Number(
                        (
                            (
                                correctCount /
                                totalQuestions
                            ) *
                            100
                        ).toFixed(2)
                    )
                    : 0;

            operations.push({
                updateOne: {
                    filter: {
                        _id:
                            result._id
                    },

                    update: {
                        $set: {
                            answers:
                                updatedAnswers,

                            totalQuestions,

                            correctCount,

                            wrongCount,

                            unansweredCount,

                            score
                        }
                    }
                }
            });
        }

        if (
            operations.length >
            0
        ) {
            await ExamResult.bulkWrite(
                operations
            );
        }

        return {
            updatedResults:
                operations.length
        };
    };