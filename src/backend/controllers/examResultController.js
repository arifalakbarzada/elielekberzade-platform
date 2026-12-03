import mongoose from "mongoose";
import crypto from "crypto";

import {
    GetObjectCommand
} from "@aws-sdk/client-s3";

import {
    getSignedUrl
} from "@aws-sdk/s3-request-presigner";

import ExamResult from "../models/ExamResult.js";
import User from "../models/User.js";
import r2 from "../config/r2.js";
import Exam from "../models/Exam.js";

const BUCKET_NAME =
    process.env.R2_BUCKET_NAME;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const normalizeMatching = (value) => {
    if (!value) {
        return {};
    }

    if (
        typeof value === "object" &&
        !Array.isArray(value) &&
        !(value instanceof Map)
    ) {
        return value;
    }

    if (value instanceof Map) {
        return Object.fromEntries(value);
    }

    return {};
};

const createQuestionImageUrl = async (
    imageKey
) => {
    if (!imageKey) {
        return null;
    }

    return getSignedUrl(
        r2,
        new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: imageKey
        }),
        {
            expiresIn: 60 * 10
        }
    );
};

// --------------------------------------------------
// STUDENT - BİR NƏTİCƏNİ GÖTÜR
// --------------------------------------------------

export const getExamResultById = async (
    req,
    res
) => {
    try {
        const { id } =
            req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message:
                    "Nəticə ID-si tələb olunur."
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(
                id
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Nəticə ID-si düzgün deyil."
            });
        }

        // --------------------------------------------------
        // USER
        // --------------------------------------------------

        const user =
            await User.findById(
                req.user.userId
            )
                .select(
                    "role status verificationStatus"
                )
                .lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                code:
                    "USER_NOT_FOUND",
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.role !==
            "student"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Bu əməliyyat yalnız tələbələr üçündür."
            });
        }

        if (
            user.status !==
            "active"
        ) {
            return res.status(403).json({
                success: false,
                code:
                    "ACCOUNT_INACTIVE",
                message:
                    "Bu hesab aktiv deyil."
            });
        }

        // --------------------------------------------------
        // RESULT
        // --------------------------------------------------

        const result =
            await ExamResult.findOne({
                _id: id,
                studentId:
                    req.user.userId
            })
                .populate({
                    path: "examId",
                    select:
                        "title description subjects sections duration deadline attemptLimit visibility status"
                })
                .populate({
                    path: "studentId",
                    select:
                        "name surname email"
                })
                .populate({
                    path:
                        "answers.questionId",
                    select:
                        "imageName imageKey questionType order variantCount correctAnswer correctAnswers matchingLeft matchingRight correctMatches"
                })
                .lean();

        if (!result) {
            return res.status(404).json({
                success: false,
                message:
                    "Nəticə tapılmadı."
            });
        }

        // --------------------------------------------------
        // PREPARE ANSWERS
        // --------------------------------------------------

        const answers =
            await Promise.all(
                (
                    result.answers ||
                    []
                ).map(
                    async (
                        answer
                    ) => {
                        const question =
                            answer.questionId;

                        if (!question) {
                            return {
                                ...answer,

                                questionId:
                                    null,

                                imageUrl:
                                    null
                            };
                        }

                        let imageUrl =
                            null;

                        try {
                            imageUrl =
                                await createQuestionImageUrl(
                                    question.imageKey
                                );
                        } catch (
                            imageError
                        ) {
                            console.error(
                                "QUESTION IMAGE URL ERROR:",
                                imageError
                            );
                        }

                        return {
                            ...answer,

                            questionId: {
                                _id:
                                    question._id,

                                imageName:
                                    question.imageName,

                                questionType:
                                    question.questionType,

                                order:
                                    question.order,

                                variantCount:
                                    question.variantCount,

                                correctAnswer:
                                    question.correctAnswer,

                                correctAnswers:
                                    question.correctAnswers,

                                matchingLeft:
                                    question.matchingLeft,

                                matchingRight:
                                    question.matchingRight,

                                correctMatches:
                                    normalizeMatching(
                                        question.correctMatches
                                    )
                            },

                            imageUrl
                        };
                    }
                )
            );

        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({
            success: true,

            result: {
                ...result,
                answers
            }
        });

    } catch (error) {
        console.error(
            "Get exam result error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Nəticə yüklənərkən server xətası baş verdi."
        });
    }
};

// --------------------------------------------------
// STUDENT - BÜTÜN NƏTİCƏLƏR
// --------------------------------------------------

export const getExamResults = async (
    req,
    res
) => {
    try {
        // --------------------------------------------------
        // USER
        // --------------------------------------------------

        const user =
            await User.findById(
                req.user.userId
            )
                .select(
                    "role status"
                )
                .lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                code:
                    "USER_NOT_FOUND",
                message:
                    "İstifadəçi tapılmadı."
            });
        }

        if (
            user.role !==
            "student"
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Bu əməliyyat yalnız tələbələr üçündür."
            });
        }

        if (
            user.status !==
            "active"
        ) {
            return res.status(403).json({
                success: false,
                code:
                    "ACCOUNT_INACTIVE",
                message:
                    "Bu hesab aktiv deyil."
            });
        }

        // --------------------------------------------------
        // RESULTS
        // --------------------------------------------------
        // Eyni sınağa aid bir neçə nəticə varsa,
        // yalnız ən son göndərilən nəticə qaytarılır.
        // --------------------------------------------------

        const results =
            await ExamResult.aggregate([
                {
                    $match: {
                        studentId:
                            new mongoose.Types.ObjectId(
                                req.user.userId
                            )
                    }
                },

                {
                    $sort: {
                        submittedAt: -1,
                        _id: -1
                    }
                },

                {
                    $group: {
                        _id:
                            "$examId",

                        latestResult: {
                            $first:
                                "$$ROOT"
                        }
                    }
                },

                {
                    $replaceRoot: {
                        newRoot:
                            "$latestResult"
                    }
                },

                {
                    $sort: {
                        submittedAt: -1,
                        _id: -1
                    }
                }
            ]);

        // --------------------------------------------------
        // EXAM MƏLUMATLARINI GƏTİR
        // --------------------------------------------------

        const examIds =
            results.map(
                (result) =>
                    result.examId
            );

        const exams =
            await Exam
                .find({
                    _id: {
                        $in:
                            examIds
                    }
                })
                .select(
                    "title description subjects sections duration deadline attemptLimit visibility status"
                )
                .lean();

        const examMap =
            new Map(
                exams.map(
                    (exam) => [
                        exam._id.toString(),
                        exam
                    ]
                )
            );

        // --------------------------------------------------
        // RESULTS + EXAM
        // --------------------------------------------------

        const populatedResults =
            results.map(
                (result) => ({
                    ...result,

                    examId:
                        examMap.get(
                            result.examId.toString()
                        ) || null
                })
            );

        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({
            success: true,
            results:
                populatedResults
        });

    } catch (error) {
        console.error(
            "Get exam results error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Nəticələr yüklənərkən server xətası baş verdi."
        });
    }
};