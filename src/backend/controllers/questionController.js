import crypto from "crypto";

import {
    DeleteObjectCommand,
    GetObjectCommand,
    PutObjectCommand
} from "@aws-sdk/client-s3";

import {
    getSignedUrl
} from "@aws-sdk/s3-request-presigner";

import Question from "../models/Question.js";
import Exam from "../models/Exam.js";

import {
    recalculateExamResults
} from "../utils/recalculateExamResults.js";

import r2 from "../config/r2.js";

import mongoose from "mongoose";


// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const BUCKET_NAME =
    process.env.R2_BUCKET_NAME;

const ALLOWED_QUESTION_TYPES = [
    "closed",
    "multiselect",
    "open",
    "matching"
];

const MIN_VARIANT_COUNT = 2;
const MAX_VARIANT_COUNT = 10;


// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const parseJsonField = (
    value,
    fallback
) => {
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return fallback;
    }

    if (
        typeof value ===
        "object"
    ) {
        return value;
    }

    try {
        return JSON.parse(
            value
        );
    } catch {
        return fallback;
    }
};


const calculateTotalQuestions = (
    sections = []
) => {
    return sections.reduce(
        (
            total,
            section
        ) => {
            return (
                total +
                Number(
                    section.endQuestion
                ) -
                Number(
                    section.startQuestion
                ) +
                1
            );
        },
        0
    );
};


const findSectionByQuestionOrder = (
    exam,
    order
) => {
    return exam.sections.find(
        (
            section
        ) =>
            Number(order) >=
                Number(
                    section.startQuestion
                ) &&
            Number(order) <=
                Number(
                    section.endQuestion
                )
    );
};


// --------------------------------------------------
// SCORING SIGNATURE HELPERS
// --------------------------------------------------

const normalizeCorrectMatchesForComparison = (
    correctMatches
) => {
    if (
        correctMatches instanceof
        Map
    ) {
        return Object.fromEntries(
            correctMatches
        );
    }

    if (
        correctMatches &&
        typeof correctMatches.toObject ===
            "function"
    ) {
        return correctMatches.toObject();
    }

    return (
        correctMatches ||
        {}
    );
};


const getQuestionScoringSignature = (
    question
) => {
    return JSON.stringify({
        questionType:
            question.questionType,

        correctAnswer:
            question.correctAnswer ||
            "",

        correctAnswers:
            Array.isArray(
                question.correctAnswers
            )
                ? [
                    ...question.correctAnswers
                ]
                    .map(
                        String
                    )
                    .sort()
                : [],

        correctMatches:
            normalizeCorrectMatchesForComparison(
                question.correctMatches
            )
    });
};


// --------------------------------------------------
// MATCHING VALIDATION
// --------------------------------------------------

const validateMatching = (
    matchingLeft,
    matchingRight,
    correctMatches
) => {
    if (
        !Array.isArray(
            matchingLeft
        ) ||
        matchingLeft.length <
            1
    ) {
        return "Matching üçün ən azı 1 sol element lazımdır.";
    }

    if (
        !Array.isArray(
            matchingRight
        ) ||
        matchingRight.length <
            1
    ) {
        return "Matching üçün ən azı 1 sağ element lazımdır.";
    }

    const leftIds =
        matchingLeft.map(
            (
                item
            ) =>
                item.id
        );

    const rightIds =
        matchingRight.map(
            (
                item
            ) =>
                item.id
        );

    if (
        leftIds.some(
            (
                id
            ) =>
                !id ||
                typeof id !==
                    "string"
        )
    ) {
        return "Sol elementlərin ID-si düzgün deyil.";
    }

    if (
        rightIds.some(
            (
                id
            ) =>
                !id ||
                typeof id !==
                    "string"
        )
    ) {
        return "Sağ elementlərin ID-si düzgün deyil.";
    }

    if (
        new Set(
            leftIds
        ).size !==
        leftIds.length
    ) {
        return "Sol elementlərdə təkrarlanan ID var.";
    }

    if (
        new Set(
            rightIds
        ).size !==
        rightIds.length
    ) {
        return "Sağ elementlərdə təkrarlanan ID var.";
    }

    for (
        const left of
        matchingLeft
    ) {
        if (
            !left.text
                ?.trim()
        ) {
            return "Sol elementlərin mətni boş ola bilməz.";
        }
    }

    for (
        const right of
        matchingRight
    ) {
        if (
            !right.text
                ?.trim()
        ) {
            return "Sağ elementlərin mətni boş ola bilməz.";
        }
    }

    const usedRightIds =
        new Set();

    for (
        const left of
        matchingLeft
    ) {
        const matches =
            correctMatches?.[
                left.id
            ];

        if (
            !Array.isArray(
                matches
            ) ||
            matches.length ===
                0
        ) {
            return `"${left.text}" üçün düzgün uyğunluq seçilməyib.`;
        }

        const uniqueMatches = [
            ...new Set(
                matches
            )
        ];

        for (
            const rightId of
            uniqueMatches
        ) {
            if (
                !rightIds.includes(
                    rightId
                )
            ) {
                return "Matching cavablarında mövcud olmayan sağ element var.";
            }

            if (
                usedRightIds.has(
                    rightId
                )
            ) {
                return "Bir sağ element yalnız bir dəfə istifadə oluna bilər.";
            }

            usedRightIds.add(
                rightId
            );
        }
    }

    return null;
};


// --------------------------------------------------
// MULTISELECT VALIDATION
// --------------------------------------------------

const validateMultiselect = (
    variantCount,
    correctAnswers
) => {
    const parsedVariantCount =
        Number(
            variantCount
        );

    if (
        !Number.isInteger(
            parsedVariantCount
        ) ||
        parsedVariantCount <
            MIN_VARIANT_COUNT ||
        parsedVariantCount >
            MAX_VARIANT_COUNT
    ) {
        return {
            error:
                `Çoxseçimli sual üçün variant sayı ${MIN_VARIANT_COUNT}-${MAX_VARIANT_COUNT} aralığında olmalıdır.`,

            answers: []
        };
    }

    if (
        !Array.isArray(
            correctAnswers
        )
    ) {
        return {
            error:
                "Çoxseçimli sual üçün düzgün cavablar düzgün formatda göndərilməyib.",

            answers: []
        };
    }

    if (
        correctAnswers.length <
        2
    ) {
        return {
            error:
                "Çoxseçimli sual üçün ən azı 2 düzgün cavab seçilməlidir.",

            answers: []
        };
    }

    const normalizedAnswers =
        correctAnswers.map(
            (
                answer
            ) =>
                String(
                    answer
                ).trim()
        );

    const uniqueAnswers = [
        ...new Set(
            normalizedAnswers
        )
    ];

    const invalidAnswers =
        uniqueAnswers.filter(
            (
                answer
            ) => {
                const number =
                    Number(
                        answer
                    );

                return (
                    !/^\d+$/.test(
                        answer
                    ) ||
                    !Number.isInteger(
                        number
                    ) ||
                    number < 1 ||
                    number >
                        parsedVariantCount
                );
            }
        );

    if (
        invalidAnswers.length >
        0
    ) {
        return {
            error:
                `Çoxseçimli sual üçün düzgün cavablar 1-${parsedVariantCount} aralığında olmalıdır.`,

            answers: []
        };
    }

    return {
        error:
            null,

        answers:
            uniqueAnswers.sort(
                (
                    a,
                    b
                ) =>
                    Number(a) -
                    Number(b)
            )
    };
};


// --------------------------------------------------
// CREATE QUESTION
// --------------------------------------------------

export const createQuestion = async (
    req,
    res
) => {
    try {
        const {
            examId,
            questionType,
            order,
            correctAnswer,
            variantCount
        } = req.body;

        if (!examId) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "examId tələb olunur."
                });
        }

        if (!questionType) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual tipi seçilməlidir."
                });
        }

        if (
            !ALLOWED_QUESTION_TYPES.includes(
                questionType
            )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Yanlış sual tipi seçilib."
                });
        }

        const questionOrder =
            Number(
                order
            );

        if (
            !Number.isInteger(
                questionOrder
            ) ||
            questionOrder <
                1
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual nömrəsi düzgün deyil."
                });
        }

        if (!req.file) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual şəkli tələb olunur."
                });
        }

        const exam =
            await Exam.findById(
                examId
            );

        if (!exam) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sınaq tapılmadı."
                });
        }

        const totalQuestions =
            calculateTotalQuestions(
                exam.sections
            );

        if (
            questionOrder >
            totalQuestions
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        `Sual nömrəsi 1-${totalQuestions} aralığında olmalıdır.`
                });
        }

        const section =
            findSectionByQuestionOrder(
                exam,
                questionOrder
            );

        if (!section) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual nömrəsi heç bir fənn bölməsinə uyğun gəlmir."
                });
        }

        const existingQuestion =
            await Question.findOne({
                examId,
                order:
                    questionOrder
            });

        if (
            existingQuestion
        ) {
            return res
                .status(409)
                .json({
                    success:
                        false,

                    message:
                        `${questionOrder}-ci sual artıq mövcuddur.`
                });
        }

        let parsedCorrectAnswers =
            [];

        let parsedMatchingLeft =
            [];

        let parsedMatchingRight =
            [];

        let parsedCorrectMatches =
            {};

        let parsedVariantCount =
            0;

        if (
            questionType ===
            "closed"
        ) {
            const allowedAnswers = [
                "A",
                "B",
                "C",
                "D",
                "E"
            ];

            if (
                !correctAnswer ||
                !allowedAnswers.includes(
                    correctAnswer
                )
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            "Qapalı sual üçün düzgün cavab A-E aralığında olmalıdır."
                    });
            }
        }

        if (
            questionType ===
            "multiselect"
        ) {
            parsedVariantCount =
                Number(
                    variantCount
                );

            parsedCorrectAnswers =
                parseJsonField(
                    req.body
                        .correctAnswers,
                    []
                );

            const validation =
                validateMultiselect(
                    parsedVariantCount,
                    parsedCorrectAnswers
                );

            if (
                validation.error
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            validation.error
                    });
            }

            parsedCorrectAnswers =
                validation.answers;
        }

        if (
            questionType ===
            "open"
        ) {
            if (
                typeof correctAnswer !==
                    "string" ||
                !correctAnswer
                    .trim()
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            "Açıq sual üçün düzgün cavab daxil edilməlidir."
                    });
            }
        }

        if (
            questionType ===
            "matching"
        ) {
            parsedMatchingLeft =
                parseJsonField(
                    req.body
                        .matchingLeft,
                    []
                );

            parsedMatchingRight =
                parseJsonField(
                    req.body
                        .matchingRight,
                    []
                );

            parsedCorrectMatches =
                parseJsonField(
                    req.body
                        .correctMatches,
                    {}
                );

            const matchingError =
                validateMatching(
                    parsedMatchingLeft,
                    parsedMatchingRight,
                    parsedCorrectMatches
                );

            if (
                matchingError
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            matchingError
                    });
            }
        }

        const safeFileName =
            req.file
                .originalname
                .replace(
                    /[^a-zA-Z0-9._-]/g,
                    "_"
                )
                .replace(
                    /_+/g,
                    "_"
                );

        const randomId =
            crypto
                .randomBytes(8)
                .toString(
                    "hex"
                );

        const imageKey =
            `questions/${examId}/${Date.now()}-${randomId}-${safeFileName}`;

        await r2.send(
            new PutObjectCommand({
                Bucket:
                    BUCKET_NAME,

                Key:
                    imageKey,

                Body:
                    req.file.buffer,

                ContentType:
                    req.file
                        .mimetype,

                ContentLength:
                    req.file.size
            })
        );

        const question =
            await Question.create({
                examId,

                imageKey,

                imageName:
                    req.file
                        .originalname,

                questionType,

                order:
                    questionOrder,

                variantCount:
                    questionType ===
                        "multiselect"
                        ? parsedVariantCount
                        : 0,

                correctAnswer:
                    questionType ===
                        "closed" ||
                    questionType ===
                        "open"
                        ? correctAnswer
                            ?.trim() ||
                        ""
                        : "",

                correctAnswers:
                    questionType ===
                        "multiselect"
                        ? parsedCorrectAnswers
                        : [],

                matchingLeft:
                    questionType ===
                        "matching"
                        ? parsedMatchingLeft
                        : [],

                matchingRight:
                    questionType ===
                        "matching"
                        ? parsedMatchingRight
                        : [],

                correctMatches:
                    questionType ===
                        "matching"
                        ? parsedCorrectMatches
                        : {}
            });

        return res
            .status(201)
            .json({
                success:
                    true,

                message:
                    "Sual uğurla əlavə edildi.",

                question
            });
    } catch (error) {
        console.error(
            "CREATE QUESTION ERROR:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sual əlavə edilərkən server xətası baş verdi."
            });
    }
};


// --------------------------------------------------
// GET QUESTIONS BY EXAM
// --------------------------------------------------

export const getQuestionsByExam =
    async (
        req,
        res
    ) => {
        try {
            const {
                examId
            } = req.params;

            const exam =
                await Exam.findById(
                    examId
                );

            if (!exam) {
                return res
                    .status(404)
                    .json({
                        success:
                            false,

                        message:
                            "Sınaq tapılmadı."
                    });
            }

            const questions =
                await Question.find({
                    examId
                }).sort({
                    order:
                        1
                });

            return res.json({
                success:
                    true,

                exam: {
                    _id:
                        exam._id,

                    title:
                        exam.title,

                    subjects:
                        exam.subjects,

                    sections:
                        exam.sections,

                    duration:
                        exam.duration,

                    deadline:
                        exam.deadline,

                    status:
                        exam.status
                },

                questions
            });
        } catch (error) {
            console.error(
                "GET QUESTIONS ERROR:",
                error
            );

            return res
                .status(500)
                .json({
                    success:
                        false,

                    message:
                        "Suallar yüklənərkən server xətası baş verdi."
                });
        }
    };


// --------------------------------------------------
// GET QUESTION IMAGE URL
// --------------------------------------------------

export const getQuestionImageUrl =
    async (
        req,
        res
    ) => {
        try {
            const {
                key
            } = req.query;

            if (!key) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            "Şəkil key-i tələb olunur."
                    });
            }

            const question =
                await Question.findOne({
                    imageKey:
                        key
                });

            if (!question) {
                return res
                    .status(404)
                    .json({
                        success:
                            false,

                        message:
                            "Sual şəkli tapılmadı."
                    });
            }

            const url =
                await getSignedUrl(
                    r2,

                    new GetObjectCommand({
                        Bucket:
                            BUCKET_NAME,

                        Key:
                            key
                    }),

                    {
                        expiresIn:
                            60 * 10
                    }
                );

            return res.json({
                success:
                    true,

                url
            });
        } catch (error) {
            console.error(
                "QUESTION IMAGE URL ERROR:",
                error
            );

            return res
                .status(500)
                .json({
                    success:
                        false,

                    message:
                        "Sual şəkli üçün URL yaradılarkən xəta baş verdi."
                });
        }
    };


// --------------------------------------------------
// DELETE QUESTION
// --------------------------------------------------

export const deleteQuestion =
    async (
        req,
        res
    ) => {
        try {
            const {
                id
            } = req.params;

            const question =
                await Question.findById(
                    id
                );

            if (!question) {
                return res
                    .status(404)
                    .json({
                        success:
                            false,

                        message:
                            "Sual tapılmadı."
                    });
            }

            if (
                question.imageKey
            ) {
                try {
                    await r2.send(
                        new DeleteObjectCommand({
                            Bucket:
                                BUCKET_NAME,

                            Key:
                                question
                                    .imageKey
                        })
                    );
                } catch (
                    r2Error
                ) {
                    console.error(
                        "R2 DELETE ERROR:",
                        r2Error
                    );
                }
            }

            await Question.findByIdAndDelete(
                id
            );

            return res.json({
                success:
                    true,

                message:
                    "Sual uğurla silindi."
            });
        } catch (error) {
            console.error(
                "DELETE QUESTION ERROR:",
                error
            );

            return res
                .status(500)
                .json({
                    success:
                        false,

                    message:
                        "Sual silinərkən server xətası baş verdi."
                });
        }
    };


// --------------------------------------------------
// GET QUESTION BY ID
// --------------------------------------------------

export const getQuestionById = async (
    req,
    res
) => {
    try {
        const {
            id
        } = req.params;

        if (
            !mongoose.Types
                .ObjectId
                .isValid(
                    id
                )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual ID-si düzgün deyil."
                });
        }

        const question =
            await Question.findById(
                id
            );

        if (!question) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sual tapılmadı."
                });
        }

        return res.json({
            success:
                true,

            question
        });
    } catch (error) {
        console.error(
            "GET QUESTION ERROR:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sual yüklənərkən server xətası baş verdi."
            });
    }
};


// --------------------------------------------------
// UPDATE QUESTION
// --------------------------------------------------

export const updateQuestion = async (
    req,
    res
) => {
    let uploadedNewImageKey =
        null;

    try {
        const {
            id
        } = req.params;

        if (
            !mongoose.Types
                .ObjectId
                .isValid(
                    id
                )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual ID-si düzgün deyil."
                });
        }

        const question =
            await Question.findById(
                id
            );

        if (!question) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sual tapılmadı."
                });
        }

        const oldScoringSignature =
            getQuestionScoringSignature(
                question
            );

        const {
            questionType,
            order,
            correctAnswer,
            variantCount
        } = req.body;

        if (!questionType) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual tipi seçilməlidir."
                });
        }

        if (
            !ALLOWED_QUESTION_TYPES.includes(
                questionType
            )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Yanlış sual tipi seçilib."
                });
        }

        const questionOrder =
            Number(
                order
            );

        if (
            !Number.isInteger(
                questionOrder
            ) ||
            questionOrder <
                1
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual nömrəsi düzgün deyil."
                });
        }

        const exam =
            await Exam.findById(
                question.examId
            );

        if (!exam) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sınaq tapılmadı."
                });
        }

        const totalQuestions =
            calculateTotalQuestions(
                exam.sections
            );

        if (
            questionOrder >
            totalQuestions
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        `Sual nömrəsi 1-${totalQuestions} aralığında olmalıdır.`
                });
        }

        const section =
            findSectionByQuestionOrder(
                exam,
                questionOrder
            );

        if (!section) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual nömrəsi heç bir fənn bölməsinə uyğun gəlmir."
                });
        }

        const existingQuestion =
            await Question.findOne({
                examId:
                    question.examId,

                order:
                    questionOrder,

                _id: {
                    $ne:
                        question._id
                }
            });

        if (
            existingQuestion
        ) {
            return res
                .status(409)
                .json({
                    success:
                        false,

                    message:
                        `${questionOrder}-ci sual artıq mövcuddur.`
                });
        }

        let parsedCorrectAnswers =
            [];

        let parsedMatchingLeft =
            [];

        let parsedMatchingRight =
            [];

        let parsedCorrectMatches =
            {};

        let parsedVariantCount =
            0;

        if (
            questionType ===
            "closed"
        ) {
            const allowedAnswers = [
                "A",
                "B",
                "C",
                "D",
                "E"
            ];

            if (
                !correctAnswer ||
                !allowedAnswers.includes(
                    correctAnswer
                )
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            "Qapalı sual üçün düzgün cavab A-E aralığında olmalıdır."
                    });
            }
        }

        if (
            questionType ===
            "multiselect"
        ) {
            parsedVariantCount =
                Number(
                    variantCount
                );

            parsedCorrectAnswers =
                parseJsonField(
                    req.body
                        .correctAnswers,
                    []
                );

            const validation =
                validateMultiselect(
                    parsedVariantCount,
                    parsedCorrectAnswers
                );

            if (
                validation.error
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            validation.error
                    });
            }

            parsedCorrectAnswers =
                validation.answers;
        }

        if (
            questionType ===
            "open"
        ) {
            if (
                typeof correctAnswer !==
                    "string" ||
                !correctAnswer
                    .trim()
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            "Açıq sual üçün düzgün cavab daxil edilməlidir."
                    });
            }
        }

        if (
            questionType ===
            "matching"
        ) {
            parsedMatchingLeft =
                parseJsonField(
                    req.body
                        .matchingLeft,
                    []
                );

            parsedMatchingRight =
                parseJsonField(
                    req.body
                        .matchingRight,
                    []
                );

            parsedCorrectMatches =
                parseJsonField(
                    req.body
                        .correctMatches,
                    {}
                );

            const matchingError =
                validateMatching(
                    parsedMatchingLeft,
                    parsedMatchingRight,
                    parsedCorrectMatches
                );

            if (
                matchingError
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            matchingError
                    });
            }
        }

        const oldImageKey =
            question.imageKey;

        let newImageKey =
            oldImageKey;

        let newImageName =
            question.imageName;

        if (
            req.file
        ) {
            const safeFileName =
                req.file
                    .originalname
                    .replace(
                        /[^a-zA-Z0-9._-]/g,
                        "_"
                    )
                    .replace(
                        /_+/g,
                        "_"
                    );

            const randomId =
                crypto
                    .randomBytes(8)
                    .toString(
                        "hex"
                    );

            newImageKey =
                `questions/${question.examId}/${Date.now()}-${randomId}-${safeFileName}`;

            await r2.send(
                new PutObjectCommand({
                    Bucket:
                        BUCKET_NAME,

                    Key:
                        newImageKey,

                    Body:
                        req.file
                            .buffer,

                    ContentType:
                        req.file
                            .mimetype,

                    ContentLength:
                        req.file
                            .size
                })
            );

            uploadedNewImageKey =
                newImageKey;

            newImageName =
                req.file
                    .originalname;
        }

        question.questionType =
            questionType;

        question.order =
            questionOrder;

        question.imageKey =
            newImageKey;

        question.imageName =
            newImageName;

        question.variantCount =
            questionType ===
                "multiselect"
                ? parsedVariantCount
                : 0;

        question.correctAnswer =
            questionType ===
                "closed" ||
            questionType ===
                "open"
                ? correctAnswer
                    ?.trim() ||
                ""
                : "";

        question.correctAnswers =
            questionType ===
                "multiselect"
                ? parsedCorrectAnswers
                : [];

        question.matchingLeft =
            questionType ===
                "matching"
                ? parsedMatchingLeft
                : [];

        question.matchingRight =
            questionType ===
                "matching"
                ? parsedMatchingRight
                : [];

        question.correctMatches =
            questionType ===
                "matching"
                ? parsedCorrectMatches
                : {};

        await question.save();

        const newScoringSignature =
            getQuestionScoringSignature(
                question
            );

        let recalculation = {
            updatedResults:
                0
        };

        if (
            oldScoringSignature !==
            newScoringSignature
        ) {
            try {
                recalculation =
                    await recalculateExamResults(
                        question.examId
                    );
            } catch (
                recalculationError
            ) {
                console.error(
                    "EXAM RESULT RECALCULATION ERROR:",
                    recalculationError
                );

                return res
                    .status(500)
                    .json({
                        success:
                            false,

                        code:
                            "RESULT_RECALCULATION_FAILED",

                        message:
                            "Sual yeniləndi, lakin əvvəlki tələbə nəticələri yenidən hesablanarkən xəta baş verdi."
                    });
            }
        }

        if (
            req.file &&
            oldImageKey &&
            oldImageKey !==
                newImageKey
        ) {
            try {
                await r2.send(
                    new DeleteObjectCommand({
                        Bucket:
                            BUCKET_NAME,

                        Key:
                            oldImageKey
                    })
                );
            } catch (
                r2Error
            ) {
                console.error(
                    "OLD QUESTION IMAGE DELETE ERROR:",
                    r2Error
                );
            }
        }

        return res.json({
            success:
                true,

            message:
                oldScoringSignature !==
                    newScoringSignature
                    ? "Sual uğurla yeniləndi və əvvəlki tələbə nəticələri yenidən hesablandı."
                    : "Sual uğurla yeniləndi.",

            question,

            recalculatedResults:
                recalculation
                    .updatedResults
        });
    } catch (error) {
        console.error(
            "UPDATE QUESTION ERROR:",
            error
        );

        if (
            uploadedNewImageKey
        ) {
            try {
                await r2.send(
                    new DeleteObjectCommand({
                        Bucket:
                            BUCKET_NAME,

                        Key:
                            uploadedNewImageKey
                    })
                );
            } catch (
                cleanupError
            ) {
                console.error(
                    "NEW IMAGE CLEANUP ERROR:",
                    cleanupError
                );
            }
        }

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sual yenilənərkən server xətası baş verdi."
            });
    }
};


// --------------------------------------------------
// CREATE BULK QUESTIONS
// --------------------------------------------------

export const createBulkQuestions = async (
    req,
    res
) => {
    const uploadedImageKeys =
        [];

    try {
        const {
            examId,
            questions
        } = req.body;

        if (!examId) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "examId tələb olunur."
                });
        }

        if (
            !mongoose.Types
                .ObjectId
                .isValid(
                    examId
                )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sınaq ID-si düzgün deyil."
                });
        }

        if (
            !req.files ||
            !Array.isArray(
                req.files
            ) ||
            req.files.length ===
                0
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Ən azı bir sual şəkli seçilməlidir."
                });
        }

        if (
            req.files.length >
            150
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Bir dəfəyə maksimum 150 sual şəkli yükləmək olar."
                });
        }

        const parsedQuestions =
            parseJsonField(
                questions,
                []
            );

        if (
            !Array.isArray(
                parsedQuestions
            )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual məlumatları düzgün formatda göndərilməyib."
                });
        }

        if (
            parsedQuestions.length !==
            req.files.length
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Şəkil sayı ilə sual məlumatlarının sayı eyni olmalıdır."
                });
        }

        if (
            parsedQuestions.length ===
            0
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Yüklənəcək sual yoxdur."
                });
        }

        const exam =
            await Exam.findById(
                examId
            );

        if (!exam) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sınaq tapılmadı."
                });
        }

        const totalQuestions =
            calculateTotalQuestions(
                exam.sections
            );

        if (
            totalQuestions <
            1
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sınaqda sual bölmələri düzgün qurulmayıb."
                });
        }

        const orders =
            [];

        for (
            let index = 0;
            index <
                parsedQuestions.length;
            index++
        ) {
            const item =
                parsedQuestions[
                    index
                ];

            const questionOrder =
                Number(
                    item?.order
                );

            if (
                !Number.isInteger(
                    questionOrder
                ) ||
                questionOrder <
                    1
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            `${index + 1}-ci şəkil üçün sual nömrəsi düzgün deyil.`
                    });
            }

            if (
                questionOrder >
                totalQuestions
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            `${questionOrder}-ci sual nömrəsi 1-${totalQuestions} aralığında olmalıdır.`
                    });
            }

            const section =
                findSectionByQuestionOrder(
                    exam,
                    questionOrder
                );

            if (!section) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            `${questionOrder}-ci sual heç bir fənn bölməsinə uyğun gəlmir.`
                    });
            }

            orders.push(
                questionOrder
            );
        }

        if (
            new Set(
                orders
            ).size !==
            orders.length
        ) {
            return res
                .status(409)
                .json({
                    success:
                        false,

                    message:
                        "Yüklənən suallar arasında təkrarlanan sual nömrəsi var."
                });
        }

        const existingQuestions =
            await Question.find({
                examId,

                order: {
                    $in:
                        orders
                }
            })
                .select(
                    "order"
                )
                .lean();

        if (
            existingQuestions.length >
            0
        ) {
            const existingOrders =
                existingQuestions
                    .map(
                        (
                            question
                        ) =>
                            question.order
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            a - b
                    );

            return res
                .status(409)
                .json({
                    success:
                        false,

                    message:
                        `Bu sual nömrələri artıq mövcuddur: ${existingOrders.join(", ")}.`
                });
        }

        const normalizedQuestions =
            [];

        for (
            let index = 0;
            index <
                parsedQuestions.length;
            index++
        ) {
            const item =
                parsedQuestions[
                    index
                ];

            const questionType =
                item
                    ?.questionType;

            if (
                !questionType
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            `${index + 1}-ci şəkil üçün sual tipi seçilməyib.`
                    });
            }

            if (
                !ALLOWED_QUESTION_TYPES.includes(
                    questionType
                )
            ) {
                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            `${index + 1}-ci şəkil üçün yanlış sual tipi seçilib.`
                    });
            }

            let parsedCorrectAnswers =
                [];

            let parsedMatchingLeft =
                [];

            let parsedMatchingRight =
                [];

            let parsedCorrectMatches =
                {};

            let parsedVariantCount =
                0;

            if (
                questionType ===
                "closed"
            ) {
                const allowedAnswers = [
                    "A",
                    "B",
                    "C",
                    "D",
                    "E"
                ];

                const answer =
                    String(
                        item
                            ?.correctAnswer ??
                        ""
                    )
                        .trim()
                        .toUpperCase();

                if (
                    !allowedAnswers.includes(
                        answer
                    )
                ) {
                    return res
                        .status(400)
                        .json({
                            success:
                                false,

                            message:
                                `${index + 1}-ci şəkil üçün qapalı sualın düzgün cavabı A-E aralığında olmalıdır.`
                        });
                }

                item.correctAnswer =
                    answer;
            }

            if (
                questionType ===
                "multiselect"
            ) {
                parsedVariantCount =
                    Number(
                        item
                            ?.variantCount
                    );

                parsedCorrectAnswers =
                    parseJsonField(
                        item
                            ?.correctAnswers,
                        []
                    );

                const validation =
                    validateMultiselect(
                        parsedVariantCount,
                        parsedCorrectAnswers
                    );

                if (
                    validation.error
                ) {
                    return res
                        .status(400)
                        .json({
                            success:
                                false,

                            message:
                                `${index + 1}-ci şəkil: ${validation.error}`
                        });
                }

                parsedCorrectAnswers =
                    validation.answers;
            }

            if (
                questionType ===
                "open"
            ) {
                const answer =
                    String(
                        item
                            ?.correctAnswer ??
                        ""
                    ).trim();

                if (!answer) {
                    return res
                        .status(400)
                        .json({
                            success:
                                false,

                            message:
                                `${index + 1}-ci şəkil üçün açıq sualın düzgün cavabı daxil edilməlidir.`
                        });
                }

                item.correctAnswer =
                    answer;
            }

            if (
                questionType ===
                "matching"
            ) {
                parsedMatchingLeft =
                    parseJsonField(
                        item
                            ?.matchingLeft,
                        []
                    );

                parsedMatchingRight =
                    parseJsonField(
                        item
                            ?.matchingRight,
                        []
                    );

                parsedCorrectMatches =
                    parseJsonField(
                        item
                            ?.correctMatches,
                        {}
                    );

                const matchingError =
                    validateMatching(
                        parsedMatchingLeft,
                        parsedMatchingRight,
                        parsedCorrectMatches
                    );

                if (
                    matchingError
                ) {
                    return res
                        .status(400)
                        .json({
                            success:
                                false,

                            message:
                                `${index + 1}-ci şəkil: ${matchingError}`
                        });
                }
            }

            normalizedQuestions.push({
                questionType,

                order:
                    Number(
                        item.order
                    ),

                variantCount:
                    questionType ===
                        "multiselect"
                        ? parsedVariantCount
                        : 0,

                correctAnswer:
                    questionType ===
                        "closed" ||
                    questionType ===
                        "open"
                        ? String(
                            item
                                .correctAnswer ??
                            ""
                        ).trim()
                        : "",

                correctAnswers:
                    questionType ===
                        "multiselect"
                        ? parsedCorrectAnswers
                        : [],

                matchingLeft:
                    questionType ===
                        "matching"
                        ? parsedMatchingLeft
                        : [],

                matchingRight:
                    questionType ===
                        "matching"
                        ? parsedMatchingRight
                        : [],

                correctMatches:
                    questionType ===
                        "matching"
                        ? parsedCorrectMatches
                        : {}
            });
        }

        const createdQuestions =
            [];

        try {
            for (
                let index = 0;
                index <
                    req.files.length;
                index++
            ) {
                const file =
                    req.files[
                        index
                    ];

                const questionData =
                    normalizedQuestions[
                        index
                    ];

                const safeFileName =
                    file
                        .originalname
                        .replace(
                            /[^a-zA-Z0-9._-]/g,
                            "_"
                        )
                        .replace(
                            /_+/g,
                            "_"
                        );

                const randomId =
                    crypto
                        .randomBytes(
                            8
                        )
                        .toString(
                            "hex"
                        );

                const imageKey =
                    `questions/${examId}/${Date.now()}-${randomId}-${safeFileName}`;

                await r2.send(
                    new PutObjectCommand({
                        Bucket:
                            BUCKET_NAME,

                        Key:
                            imageKey,

                        Body:
                            file.buffer,

                        ContentType:
                            file.mimetype,

                        ContentLength:
                            file.size
                    })
                );

                uploadedImageKeys.push(
                    imageKey
                );

                createdQuestions.push({
                    examId,

                    imageKey,

                    imageName:
                        file
                            .originalname,

                    questionType:
                        questionData
                            .questionType,

                    order:
                        questionData
                            .order,

                    variantCount:
                        questionData
                            .variantCount,

                    correctAnswer:
                        questionData
                            .correctAnswer,

                    correctAnswers:
                        questionData
                            .correctAnswers,

                    matchingLeft:
                        questionData
                            .matchingLeft,

                    matchingRight:
                        questionData
                            .matchingRight,

                    correctMatches:
                        questionData
                            .correctMatches
                });
            }
        } catch (
            uploadError
        ) {
            console.error(
                "BULK QUESTION R2 UPLOAD ERROR:",
                uploadError
            );

            for (
                const imageKey of
                uploadedImageKeys
            ) {
                try {
                    await r2.send(
                        new DeleteObjectCommand({
                            Bucket:
                                BUCKET_NAME,

                            Key:
                                imageKey
                        })
                    );
                } catch (
                    cleanupError
                ) {
                    console.error(
                        "BULK R2 CLEANUP ERROR:",
                        cleanupError
                    );
                }
            }

            return res
                .status(500)
                .json({
                    success:
                        false,

                    message:
                        "Sual şəkilləri R2-yə yüklənərkən xəta baş verdi."
                });
        }

        try {
            const questions =
                await Question.insertMany(
                    createdQuestions,
                    {
                        ordered:
                            true
                    }
                );

            return res
                .status(201)
                .json({
                    success:
                        true,

                    message:
                        `${questions.length} sual uğurla əlavə edildi.`,

                    questions
                });
        } catch (
            databaseError
        ) {
            console.error(
                "BULK QUESTION DATABASE ERROR:",
                databaseError
            );

            for (
                const imageKey of
                uploadedImageKeys
            ) {
                try {
                    await r2.send(
                        new DeleteObjectCommand({
                            Bucket:
                                BUCKET_NAME,

                            Key:
                                imageKey
                        })
                    );
                } catch (
                    cleanupError
                ) {
                    console.error(
                        "BULK R2 DATABASE CLEANUP ERROR:",
                        cleanupError
                    );
                }
            }

            return res
                .status(500)
                .json({
                    success:
                        false,

                    message:
                        "Suallar verilənlər bazasına əlavə edilərkən xəta baş verdi."
                });
        }
    } catch (error) {
        console.error(
            "CREATE BULK QUESTIONS ERROR:",
            error
        );

        for (
            const imageKey of
            uploadedImageKeys
        ) {
            try {
                await r2.send(
                    new DeleteObjectCommand({
                        Bucket:
                            BUCKET_NAME,

                        Key:
                            imageKey
                    })
                );
            } catch (
                cleanupError
            ) {
                console.error(
                    "BULK QUESTION GENERAL CLEANUP ERROR:",
                    cleanupError
                );
            }
        }

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Suallar əlavə edilərkən server xətası baş verdi."
            });
    }
};


// =====================================
// REORDER QUESTIONS
// =====================================

export const reorderQuestions = async (
    req,
    res
) => {
    try {
        const {
            examId,
            items
        } = req.body;

        if (!examId) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "examId tələb olunur."
                });
        }

        if (
            !Array.isArray(
                items
            ) ||
            items.length ===
                0
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sıralanacaq suallar göndərilməlidir."
                });
        }

        const questionIds =
            items.map(
                (
                    item
                ) =>
                    item.id
            );

        const orders =
            items.map(
                (
                    item
                ) =>
                    Number(
                        item.order
                    )
            );

        const hasInvalidId =
            items.some(
                (
                    item
                ) =>
                    !item.id
            );

        if (
            hasInvalidId
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual ID-si düzgün deyil."
                });
        }

        const hasInvalidOrder =
            orders.some(
                (
                    order
                ) =>
                    !Number.isInteger(
                        order
                    ) ||
                    order <
                        1
            );

        if (
            hasInvalidOrder
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual sıralaması düzgün deyil."
                });
        }

        const uniqueOrders =
            new Set(
                orders
            );

        if (
            uniqueOrders.size !==
            orders.length
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Sual nömrələri təkrarlana bilməz."
                });
        }

        const uniqueQuestionIds =
            new Set(
                questionIds
            );

        if (
            uniqueQuestionIds.size !==
            questionIds.length
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Eyni sual bir neçə dəfə göndərilə bilməz."
                });
        }

        const questions =
            await Question.find({
                _id: {
                    $in:
                        questionIds
                },

                examId
            }).select(
                "_id order examId"
            );

        if (
            questions.length !==
            items.length
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Göndərilən suallardan biri bu imtahana aid deyil."
                });
        }

        const existingOrders =
            await Question.find({
                examId
            }).select(
                "_id order"
            );

        const incomingIds =
            new Set(
                questionIds
            );

        const conflictingQuestion =
            existingOrders.find(
                (
                    question
                ) =>
                    !incomingIds.has(
                        String(
                            question._id
                        )
                    ) &&
                    uniqueOrders.has(
                        Number(
                            question.order
                        )
                    )
            );

        if (
            conflictingQuestion
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        `№${conflictingQuestion.order} nömrəsi başqa suala aiddir.`
                });
        }

        const operations =
            items.map(
                (
                    item
                ) => ({
                    updateOne: {
                        filter: {
                            _id:
                                item.id,

                            examId
                        },

                        update: {
                            $set: {
                                order:
                                    Number(
                                        item.order
                                    )
                            }
                        }
                    }
                })
            );

        await Question.bulkWrite(
            operations
        );

        const updatedQuestions =
            await Question.find({
                examId
            })
                .sort({
                    order:
                        1
                });

        return res
            .status(200)
            .json({
                success:
                    true,

                message:
                    "Sualların sıralaması uğurla yeniləndi.",

                questions:
                    updatedQuestions
            });
    } catch (error) {
        console.error(
            "Question reorder error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sualların sıralaması yenilənərkən xəta baş verdi.",

                error:
                    error.message
            });
    }
};