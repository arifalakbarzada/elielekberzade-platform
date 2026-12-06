import crypto from "crypto";

import {
    GetObjectCommand
} from "@aws-sdk/client-s3";

import {
    getSignedUrl
} from "@aws-sdk/s3-request-presigner";

import Exam from "../models/Exam.js";
import ExamSession from "../models/ExamSession.js";
import Question from "../models/Question.js";
import ExamResult from "../models/ExamResult.js";
import User from "../models/User.js";

import r2 from "../config/r2.js";

import {
    checkQuestionAnswer,
    getCorrectAnswerValue
} from "../utils/examScoring.js";


// Avtomatik göndərmə son saniyədə edilir. Şəbəkə gecikməsi və
// cihaz saatı fərqinə görə gec çatan göndərişlər 0 bal almasın deyə
// submit zamanı qısa güzəşt müddəti tanınır.
const SUBMIT_GRACE_MS = 30 * 1000;

const generateToken = () => {
    return crypto
        .randomBytes(32)
        .toString("hex");
};


const hashToken = (
    token
) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};


const calculateExpiresAt = (
    startedAt,
    duration,
    deadline
) => {
    let expiresAt = null;

    if (
        duration !== null &&
        duration !== undefined
    ) {
        const parsedDuration =
            Number(
                duration
            );

        if (
            Number.isFinite(
                parsedDuration
            ) &&
            parsedDuration > 0
        ) {
            expiresAt =
                new Date(
                    startedAt.getTime() +
                    parsedDuration *
                    60 *
                    1000
                );
        }
    }

    if (deadline) {
        const deadlineDate =
            new Date(
                deadline
            );

        if (
            !Number.isNaN(
                deadlineDate.getTime()
            ) &&
            (
                !expiresAt ||
                deadlineDate <
                expiresAt
            )
        ) {
            expiresAt =
                deadlineDate;
        }
    }

    return expiresAt;
};


const checkStudentExamAccess = async (
    userId,
    exam
) => {
    if (!exam) {
        return {
            allowed:
                false,

            status:
                404,

            code:
                "EXAM_NOT_FOUND",

            message:
                "Sınaq tapılmadı."
        };
    }

    const user =
        await User.findById(
            userId
        )
            .select(
                "role status verificationStatus"
            )
            .lean();

    if (!user) {
        return {
            allowed:
                false,

            status:
                404,

            code:
                "USER_NOT_FOUND",

            message:
                "İstifadəçi tapılmadı."
        };
    }

    if (
        user.role !==
        "student"
    ) {
        return {
            allowed:
                false,

            status:
                403,

            code:
                "STUDENT_ONLY",

            message:
                "Bu əməliyyat yalnız tələbələr üçündür."
        };
    }

    if (
        user.status !==
        "active"
    ) {
        return {
            allowed:
                false,

            status:
                403,

            code:
                "ACCOUNT_INACTIVE",

            message:
                "Bu hesab aktiv deyil."
        };
    }

    if (
        exam.visibility ===
        "private" &&
        user.verificationStatus !==
        "verified"
    ) {
        return {
            allowed:
                false,

            status:
                403,

            code:
                "VERIFICATION_REQUIRED",

            message:
                "Bu sınaq yalnız təsdiqlənmiş istifadəçilər üçün açıqdır."
        };
    }

    return {
        allowed:
            true,

        user
    };
};


const createExpiredExamResult = async (
    session
) => {
    const existingResult =
        await ExamResult.findOne({
            sessionId:
                session._id
        });

    if (existingResult) {
        return existingResult;
    }

    const examId =
        session.examId?._id ||
        session.examId;

    const questions =
        await Question.find({
            examId
        })
            .sort({
                order:
                    1
            });

    const checkedAnswers =
        questions.map(
            (
                question
            ) => ({
                questionId:
                    question._id,

                answer:
                    null,

                correctAnswer:
                    getCorrectAnswerValue(
                        question
                    ),

                isCorrect:
                    false
            })
        );

    const totalQuestions =
        questions.length;

    const result =
        await ExamResult.create({
            examId,

            studentId:
                session.studentId,

            sessionId:
                session._id,

            answers:
                checkedAnswers,

            totalQuestions,

            correctCount:
                0,

            wrongCount:
                0,

            unansweredCount:
                totalQuestions,

            score:
                0,

            submittedAt:
                new Date()
        });

    return result;
};


const expireSessionIfNeeded = async (
    session
) => {
    if (
        session.status !==
        "active"
    ) {
        return false;
    }

    if (
        !session.expiresAt
    ) {
        return false;
    }

    const now =
        new Date();

    const expiresAt =
        new Date(
            session.expiresAt
        );

    if (
        Number.isNaN(
            expiresAt.getTime()
        )
    ) {
        return false;
    }

    if (
        now >=
        expiresAt
    ) {
        session.status =
            "expired";

        await session.save();

        return true;
    }

    return false;
};


const getQuestionWithImageUrl =
    async (
        question
    ) => {
        if (
            !question.imageKey
        ) {
            return {
                ...question,
                imageUrl:
                    null
            };
        }

        try {
            const command =
                new GetObjectCommand({
                    Bucket:
                        process.env
                            .R2_BUCKET_NAME,

                    Key:
                        question.imageKey
                });

            const imageUrl =
                await getSignedUrl(
                    r2,
                    command,
                    {
                        expiresIn:
                            60 * 10
                    }
                );

            return {
                ...question,
                imageUrl
            };
        } catch (error) {
            console.error(
                "Question image URL error",
                {
                    questionId: String(question._id),
                    error: error?.message || "Unknown error"
                }
            );

            return {
                ...question,
                imageUrl:
                    null
            };
        }
    };


export const startExamSession = async (
    req,
    res
) => {
    try {
        const {
            examId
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

                    code:
                        "EXAM_NOT_FOUND",

                    message:
                        "Sınaq tapılmadı."
                });
        }

        const access =
            await checkStudentExamAccess(
                req.user.userId,
                exam
            );

        if (
            !access.allowed
        ) {
            return res
                .status(
                    access.status
                )
                .json({
                    success:
                        false,

                    code:
                        access.code,

                    message:
                        access.message
                });
        }

        if (
            exam.status !==
            "published"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_NOT_PUBLISHED",

                    message:
                        "Bu sınaq hazırda aktiv deyil."
                });
        }

        const now =
            new Date();

        if (
            exam.deadline &&
            now >=
            new Date(
                exam.deadline
            )
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Bu sınağın deadline-ı bitib."
                });
        }

        const sessions =
            await ExamSession.find({
                examId:
                    exam._id,

                studentId:
                    req.user.userId
            })
                .sort({
                    createdAt:
                        -1
                });

        const activeSession =
            sessions.find(
                (
                    item
                ) =>
                    item.status ===
                    "active"
            );

        if (
            activeSession
        ) {
            const expired =
                await expireSessionIfNeeded(
                    activeSession
                );

            if (
                !expired
            ) {
                const token =
                    generateToken();

                activeSession.tokenHash =
                    hashToken(
                        token
                    );

                await activeSession.save();

                return res
                    .status(200)
                    .json({
                        success:
                            true,

                        message:
                            "Aktiv sınaq sessiyanıza davam edə bilərsiniz.",

                        session: {
                            id:
                                activeSession._id,

                            examId:
                                activeSession.examId,

                            startedAt:
                                activeSession.startedAt,

                            expiresAt:
                                activeSession.expiresAt,

                            token
                        }
                    });
            }

            try {
                await createExpiredExamResult(
                    activeSession
                );
            } catch (error) {
                console.error(
                    "Expired result creation error:",
                    error
                );
            }
        }

        if (
            exam.attemptLimit !==
            null &&
            exam.attemptLimit !==
            undefined
        ) {
            const usedAttempts =
                sessions.filter(
                    (
                        item
                    ) =>
                        item.status ===
                        "completed" ||
                        item.status ===
                        "expired"
                ).length;

            if (
                usedAttempts >=
                Number(
                    exam.attemptLimit
                )
            ) {
                return res
                    .status(403)
                    .json({
                        success:
                            false,

                        code:
                            "EXAM_ATTEMPT_LIMIT_REACHED",

                        message:
                            "Bu sınaq üçün icazə verilən giriş sayını artıq istifadə etmisiniz."
                    });
            }
        }

        const token =
            generateToken();

        const startedAt =
            new Date();

        const expiresAt =
            calculateExpiresAt(
                startedAt,
                exam.duration,
                exam.deadline
            );

        const session =
            await ExamSession.create({
                examId:
                    exam._id,

                studentId:
                    req.user.userId,

                tokenHash:
                    hashToken(
                        token
                    ),

                startedAt,

                expiresAt,

                status:
                    "active"
            });

        return res
            .status(201)
            .json({
                success:
                    true,

                message:
                    "Sınaq başladıldı.",

                session: {
                    id:
                        session._id,

                    examId:
                        session.examId,

                    startedAt:
                        session.startedAt,

                    expiresAt:
                        session.expiresAt,

                    token
                }
            });
    } catch (error) {
        console.error(
            "Start exam session error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq başladılarkən xəta baş verdi."
            });
    }
};


export const getExamSession = async (
    req,
    res
) => {
    try {
        const {
            token
        } = req.params;

        if (!token) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Token tələb olunur."
                });
        }

        const session =
            await ExamSession.findOne({
                tokenHash:
                    hashToken(
                        token
                    )
            }).populate(
                "examId",
                "title description subjects sections duration deadline attemptLimit status visibility"
            );

        if (!session) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Keçici sınaq linki tapılmadı."
                });
        }

        if (
            session.studentId.toString() !==
            req.user.userId
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Bu sınaq linkinə giriş icazəniz yoxdur."
                });
        }

        const access =
            await checkStudentExamAccess(
                req.user.userId,
                session.examId
            );

        if (
            !access.allowed
        ) {
            return res
                .status(
                    access.status
                )
                .json({
                    success:
                        false,

                    code:
                        access.code,

                    message:
                        access.message
                });
        }

        if (
            session.examId.status !==
            "published"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_NOT_PUBLISHED",

                    message:
                        "Bu sınaq artıq aktiv deyil."
                });
        }

        const expired =
            await expireSessionIfNeeded(
                session
            );

        if (expired) {
            try {
                await createExpiredExamResult(
                    session
                );
            } catch (error) {
                console.error(
                    "Expired result creation error:",
                    error
                );
            }

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_SESSION_EXPIRED",

                    message:
                        "Bu sınaq linkinin vaxtı bitib.",

                    status:
                        "expired"
                });
        }

        if (
            session.status !==
            "active"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Bu sınaq linki artıq aktiv deyil.",

                    status:
                        session.status
                });
        }

        const now =
            new Date();

        if (
            session.examId.deadline &&
            now >=
            new Date(
                session.examId.deadline
            )
        ) {
            session.status =
                "expired";

            await session.save();

            try {
                await createExpiredExamResult(
                    session
                );
            } catch (error) {
                console.error(
                    "Deadline result creation error:",
                    error
                );
            }

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Bu sınağın deadline-ı bitib.",

                    status:
                        "expired"
                });
        }

        return res
            .status(200)
            .json({
                success:
                    true,

                session: {
                    id:
                        session._id,

                    examId:
                        session.examId._id,

                    startedAt:
                        session.startedAt,

                    expiresAt:
                        session.expiresAt,

                    status:
                        session.status,

                    exam: {
                        title:
                            session.examId.title,

                        description:
                            session.examId.description,

                        subjects:
                            session.examId.subjects,

                        sections:
                            session.examId.sections,

                        duration:
                            session.examId.duration,

                        deadline:
                            session.examId.deadline,

                        attemptLimit:
                            session.examId.attemptLimit,

                        visibility:
                            session.examId.visibility
                    }
                }
            });
    } catch (error) {
        console.error(
            "Get exam session error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq sessiyası gətirilə bilmədi."
            });
    }
};


export const completeExamSession = async (
    req,
    res
) => {
    try {
        const {
            token
        } = req.params;

        if (!token) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Token tələb olunur."
                });
        }

        const session =
            await ExamSession.findOne({
                tokenHash:
                    hashToken(
                        token
                    )
            }).populate(
                "examId",
                "deadline visibility status"
            );

        if (!session) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sessiya tapılmadı."
                });
        }

        if (
            session.studentId.toString() !==
            req.user.userId
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Bu sessiyaya giriş icazəniz yoxdur."
                });
        }

        const access =
            await checkStudentExamAccess(
                req.user.userId,
                session.examId
            );

        if (
            !access.allowed
        ) {
            return res
                .status(
                    access.status
                )
                .json({
                    success:
                        false,

                    code:
                        access.code,

                    message:
                        access.message
                });
        }

        if (
            session.status !==
            "active"
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Bu sessiya artıq aktiv deyil."
                });
        }

        const now =
            new Date();

        if (
            session.expiresAt &&
            now >=
            new Date(
                session.expiresAt
            )
        ) {
            session.status =
                "expired";

            await session.save();

            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_SESSION_EXPIRED",

                    message:
                        "Sınaq vaxtınız bitib.",

                    status:
                        "expired"
                });
        }

        if (
            session.examId.deadline &&
            now >=
            new Date(
                session.examId.deadline
            )
        ) {
            session.status =
                "expired";

            await session.save();

            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Sınağın deadline-ı bitib.",

                    status:
                        "expired"
                });
        }

        session.status =
            "completed";

        await session.save();

        return res
            .status(200)
            .json({
                success:
                    true,

                message:
                    "Sınaq tamamlandı."
            });
    } catch (error) {
        console.error(
            "Complete exam session error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq tamamlanarkən xəta baş verdi."
            });
    }
};


export const reactivateExamSession = async (
    req,
    res
) => {
    try {
        const {
            sessionId
        } = req.params;

        if (!sessionId) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "sessionId tələb olunur."
                });
        }

        const oldSession =
            await ExamSession.findById(
                sessionId
            );

        if (!oldSession) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sessiya tapılmadı."
                });
        }

        const exam =
            await Exam.findById(
                oldSession.examId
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

        const now =
            new Date();

        if (
            exam.deadline &&
            now >=
            new Date(
                exam.deadline
            )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Sınağın deadline-ı bitdiyi üçün yenidən aktivləşdirmək mümkün deyil."
                });
        }

        const student =
            await User.findById(
                oldSession.studentId
            )
                .select(
                    "role status verificationStatus"
                )
                .lean();

        if (!student) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    code:
                        "USER_NOT_FOUND",

                    message:
                        "Tələbə tapılmadı."
                });
        }

        if (
            student.role !==
            "student"
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    code:
                        "STUDENT_ONLY",

                    message:
                        "Sessiya tələbəyə aid deyil."
                });
        }

        if (
            student.status !==
            "active"
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    code:
                        "ACCOUNT_INACTIVE",

                    message:
                        "Tələbə hesabı aktiv deyil."
                });
        }

        if (
            exam.visibility ===
            "private" &&
            student.verificationStatus !==
            "verified"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "VERIFICATION_REQUIRED",

                    message:
                        "Bu private sınaq yalnız təsdiqlənmiş istifadəçi üçün aktivləşdirilə bilər."
                });
        }

        if (
            exam.status !==
            "published"
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_NOT_PUBLISHED",

                    message:
                        "Bu sınaq hazırda aktiv deyil."
                });
        }

        oldSession.status =
            "cancelled";

        await oldSession.save();

        const token =
            generateToken();

        const startedAt =
            new Date();

        const expiresAt =
            calculateExpiresAt(
                startedAt,
                exam.duration,
                exam.deadline
            );

        const newSession =
            await ExamSession.create({
                examId:
                    exam._id,

                studentId:
                    oldSession.studentId,

                tokenHash:
                    hashToken(
                        token
                    ),

                startedAt,

                expiresAt,

                status:
                    "active"
            });

        return res
            .status(201)
            .json({
                success:
                    true,

                message:
                    "Sınaq sessiyası yenidən aktivləşdirildi.",

                session: {
                    id:
                        newSession._id,

                    examId:
                        newSession.examId,

                    studentId:
                        newSession.studentId,

                    startedAt:
                        newSession.startedAt,

                    expiresAt:
                        newSession.expiresAt,

                    token
                }
            });
    } catch (error) {
        console.error(
            "Reactivate exam session error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq sessiyası yenidən aktivləşdirilərkən xəta baş verdi."
            });
    }
};


export const getExamQuestions = async (
    req,
    res
) => {
    try {
        const {
            token
        } = req.params;

        if (!token) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Token tələb olunur."
                });
        }

        const session =
            await ExamSession.findOne({
                tokenHash:
                    hashToken(
                        token
                    )
            }).populate(
                "examId",
                "title description subjects sections duration deadline attemptLimit status visibility"
            );

        if (!session) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Keçici sınaq linki tapılmadı."
                });
        }

        if (
            session.studentId.toString() !==
            req.user.userId
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Bu sınağa giriş icazəniz yoxdur."
                });
        }

        const access =
            await checkStudentExamAccess(
                req.user.userId,
                session.examId
            );

        if (
            !access.allowed
        ) {
            return res
                .status(
                    access.status
                )
                .json({
                    success:
                        false,

                    code:
                        access.code,

                    message:
                        access.message
                });
        }

        if (
            session.examId.status !==
            "published"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_NOT_PUBLISHED",

                    message:
                        "Bu sınaq artıq aktiv deyil."
                });
        }

        const expired =
            await expireSessionIfNeeded(
                session
            );

        if (expired) {
            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_SESSION_EXPIRED",

                    message:
                        "Sınaq sessiyasının vaxtı bitib.",

                    status:
                        "expired"
                });
        }

        if (
            session.status !==
            "active"
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Sınaq sessiyası artıq aktiv deyil.",

                    status:
                        session.status
                });
        }

        const now =
            new Date();

        if (
            session.examId.deadline &&
            now >=
            new Date(
                session.examId.deadline
            )
        ) {
            session.status =
                "expired";

            await session.save();

            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Sınağın deadline-ı bitib.",

                    status:
                        "expired"
                });
        }

        const questions =
            await Question.find({
                examId:
                    session.examId._id
            })
                .select(
                    "_id imageKey imageName questionType order variantCount matchingLeft matchingRight"
                )
                .sort({
                    order:
                        1
                })
                .lean();

        const questionsWithImages =
            await Promise.all(
                questions.map(
                    getQuestionWithImageUrl
                )
            );

        return res
            .status(200)
            .json({
                success:
                    true,

                exam: {
                    id:
                        session.examId._id,

                    title:
                        session.examId.title,

                    description:
                        session.examId.description,

                    subjects:
                        session.examId.subjects,

                    sections:
                        session.examId.sections,

                    duration:
                        session.examId.duration,

                    deadline:
                        session.examId.deadline,

                    attemptLimit:
                        session.examId.attemptLimit,

                    visibility:
                        session.examId.visibility
                },

                session: {
                    id:
                        session._id,

                    startedAt:
                        session.startedAt,

                    expiresAt:
                        session.expiresAt,

                    serverNow:
                        new Date()
                },

                questions:
                    questionsWithImages
            });
    } catch (error) {
        console.error(
            "Get exam questions error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq sualları gətirilə bilmədi."
            });
    }
};


export const submitExam = async (
    req,
    res
) => {
    try {
        const {
            token
        } = req.params;

        const {
            answers
        } = req.body;

        if (
            !Array.isArray(
                answers
            )
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Cavablar düzgün formatda deyil."
                });
        }

        if (!token) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Token tələb olunur."
                });
        }

        const session =
            await ExamSession.findOne({
                tokenHash:
                    hashToken(
                        token
                    )
            }).populate(
                "examId",
                "title duration deadline attemptLimit status visibility"
            );

        if (!session) {
            return res
                .status(404)
                .json({
                    success:
                        false,

                    message:
                        "Sessiya tapılmadı."
                });
        }

        if (
            session.studentId.toString() !==
            req.user.userId
        ) {
            return res
                .status(403)
                .json({
                    success:
                        false,

                    message:
                        "Bu sessiyaya giriş icazəniz yoxdur."
                });
        }

        const access =
            await checkStudentExamAccess(
                req.user.userId,
                session.examId
            );

        if (
            !access.allowed
        ) {
            return res
                .status(
                    access.status
                )
                .json({
                    success:
                        false,

                    code:
                        access.code,

                    message:
                        access.message
                });
        }

        if (
            session.status !==
            "active"
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    message:
                        "Bu sınaq artıq aktiv deyil.",

                    status:
                        session.status
                });
        }

        const now =
            new Date();

        if (
            session.expiresAt &&
            now.getTime() >=
            new Date(
                session.expiresAt
            ).getTime() +
            SUBMIT_GRACE_MS
        ) {
            session.status =
                "expired";

            await session.save();

            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_SESSION_EXPIRED",

                    message:
                        "Sınaq vaxtınız bitib.",

                    status:
                        "expired"
                });
        }

        if (
            session.examId.deadline &&
            now.getTime() >=
            new Date(
                session.examId.deadline
            ).getTime() +
            SUBMIT_GRACE_MS
        ) {
            session.status =
                "expired";

            await session.save();

            await createExpiredExamResult(
                session
            );

            return res
                .status(403)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_DEADLINE_PASSED",

                    message:
                        "Sınağın deadline-ı bitib.",

                    status:
                        "expired"
                });
        }

        const existingResult =
            await ExamResult.findOne({
                sessionId:
                    session._id
            });

        if (
            existingResult
        ) {
            return res
                .status(400)
                .json({
                    success:
                        false,

                    code:
                        "EXAM_ALREADY_SUBMITTED",

                    message:
                        "Bu sınaq artıq göndərilib."
                });
        }

        const questions =
            await Question.find({
                examId:
                    session.examId._id
            })
                .sort({
                    order:
                        1
                });

        const submittedAnswers =
            new Map();

        for (
            const item of
            answers
        ) {
            if (
                !item ||
                !item.questionId
            ) {
                continue;
            }

            submittedAnswers.set(
                item.questionId.toString(),
                item.answer
            );
        }

        let correctCount =
            0;

        let wrongCount =
            0;

        let unansweredCount =
            0;

        const checkedAnswers =
            [];

        for (
            const question of
            questions
        ) {
            const studentAnswer =
                submittedAnswers.get(
                    question._id.toString()
                );

            const {
                isAnswered,
                isCorrect
            } =
                checkQuestionAnswer(
                    question,
                    studentAnswer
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

            checkedAnswers.push({
                questionId:
                    question._id,

                answer:
                    isAnswered
                        ? studentAnswer
                        : null,

                correctAnswer:
                    getCorrectAnswerValue(
                        question
                    ),

                isCorrect
            });
        }

        const totalQuestions =
            questions.length;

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

        const result =
            await ExamResult.create({
                examId:
                    session.examId._id,

                studentId:
                    session.studentId,

                sessionId:
                    session._id,

                answers:
                    checkedAnswers,

                totalQuestions,

                correctCount,

                wrongCount,

                unansweredCount,

                score,

                submittedAt:
                    new Date()
            });

        session.status =
            "completed";

        await session.save();

        return res
            .status(201)
            .json({
                success:
                    true,

                message:
                    "Sınaq uğurla göndərildi.",

                result: {
                    id:
                        result._id,

                    totalQuestions,

                    correctCount,

                    wrongCount,

                    unansweredCount,

                    score,

                    submittedAt:
                        result.submittedAt
                }
            });
    } catch (error) {
        console.error(
            "Submit exam error:",
            error
        );

        return res
            .status(500)
            .json({
                success:
                    false,

                message:
                    "Sınaq göndərilərkən xəta baş verdi."
            });
    }
};