import mongoose from "mongoose";
import crypto from "crypto";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import Exam from "../models/Exam.js";
import Question from "../models/Question.js";
import User from "../models/User.js";
import r2 from "../config/r2.js";
import uploadToR2 from "../utils/uploadToR2.js";
import getR2SignedUrl from "../utils/getR2SignedUrl.js";
import ExamResult from "../models/ExamResult.js";
const compareExamOrder = (a, b) => {
    const rank = (exam) =>
        Number.isSafeInteger(exam.order) && exam.order >= 0 ? exam.order : 0;
    return (
        rank(a) - rank(b) ||
        (new Date(b.createdAt).getTime() || 0) -
            (new Date(a.createdAt).getTime() || 0) ||
        String(a._id).localeCompare(String(b._id))
    );
};
const compareStudentExams = (a, b) =>
    Number(a.isCompleted === true) - Number(b.isCompleted === true) ||
    compareExamOrder(a, b);
const ALLOWED_SUBJECTS = [
    "Məntiq",
    "İnformatika",
    "İngilis dili",
    "Rus dili",
    "Riyaziyyat",
];
const ALLOWED_VISIBILITY = ["public", "private"];
const ALLOWED_STATUSES = ["draft", "published"];
const examError = (message) => {
    const error = new Error(message);
    error.status = 400;
    return error;
};
const parseExamArray = (value) => {
    if (typeof value !== "string") {
        return value;
    }
    try {
        return JSON.parse(value);
    } catch {
        throw examError("Fənlər və ya bölmələr düzgün JSON formatında deyil.");
    }
};
const normalizeSections = (sections) =>
    sections.map((section) => ({
        subject: section.subject,
        startQuestion: Number(section.startQuestion),
        endQuestion: Number(section.endQuestion),
    }));
const validateThumbnail = (thumbnail, required = false) => {
    if (!thumbnail) {
        if (required) {
            throw examError("Sınaq üçün thumbnail mütləq yüklənməlidir.");
        }
        return;
    }
    if (thumbnail.size > 5 * 1024 * 1024) {
        throw examError("Thumbnail maksimum 5 MB ola bilər.");
    }
    if (
        !["image/jpeg", "image/png", "image/webp"].includes(thumbnail.mimetype)
    ) {
        throw examError(
            "Thumbnail yalnız JPG, PNG və WEBP formatında ola bilər.",
        );
    }
};
const makeThumbnailKey = (thumbnail) => {
    const extension = {
        "image/jpeg": "jpeg",
        "image/png": "png",
        "image/webp": "webp",
    }[thumbnail.mimetype];
    return `exams/thumbnails/${crypto.randomUUID()}.${extension}`;
};
const cleanupThumbnail = async (key) => {
    if (!key) return;
    try {
        await deleteFromR2(key);
    } catch (error) {
        console.error("Exam thumbnail cleanup error:", error);
    }
};
const sendExamError = (res, error, fallback) => {
    console.error(fallback, error);
    if ([400, 409].includes(error.status)) {
        return res.status(error.status).json({
            message: error.message,
        });
    }
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message:
                Object.values(error.errors)[0]?.message ||
                "Sınaq məlumatları düzgün deyil.",
        });
    }
    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Sınaq ID-si və ya məlumat formatı düzgün deyil.",
        });
    }
    return res.status(500).json({
        message: fallback,
    });
};
/*
 * Create zamanı standart dəyərlər tətbiq edilir.
 * Update zamanı göndərilməyən sahələr qorunur.
 */
const readExamPayload = (body, current = null) => {
    const pick = (key, fallback) =>
        body[key] !== undefined ? body[key] : (current?.[key] ?? fallback);
    const title = pick("title", "");
    const description = pick("description", "");
    const examType = pick("examType", "general");
    const visibility = pick("visibility", "public");
    if (typeof title !== "string" || !title.trim()) {
        throw examError("Sınaq adı mütləq qeyd edilməlidir.");
    }
    if (typeof description !== "string") {
        throw examError("Sınağın təsviri mətn olmalıdır.");
    }
    if (!ALLOWED_VISIBILITY.includes(visibility)) {
        throw examError("Sınağın görünürlük seçimi düzgün deyil.");
    }
    const subjects = parseExamArray(pick("subjects", []));
    const sections = parseExamArray(pick("sections", []));
    const structureError = validateExamStructure(subjects, sections, examType);
    if (structureError) {
        throw examError(structureError);
    }
    const duration = parseDuration(pick("duration", null));
    if (duration?.error) {
        throw examError(duration.error);
    }
    const attemptLimit = parseAttemptLimit(pick("attemptLimit", null));
    if (attemptLimit?.error) {
        throw examError(attemptLimit.error);
    }
    // Göndərilməyən mövcud deadline dəyişdirilmir.
    const deadline =
        current && body.deadline === undefined
            ? (current.deadline ?? null)
            : parseDeadline(body.deadline);
    if (deadline?.error) {
        throw examError(deadline.error);
    }
    return {
        title: title.trim(),
        description: description.trim(),
        examType,
        visibility,
        subjects,
        sections: normalizeSections(sections),
        duration,
        deadline,
        attemptLimit,
    };
};
/*
|--------------------------------------------------------------------------
| Delete R2 object
|--------------------------------------------------------------------------
*/
const deleteFromR2 = async (key) => {
    if (!key) {
        return;
    }
    const command = new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
    });
    await r2.send(command);
};
/*
|--------------------------------------------------------------------------
| Get thumbnail URL
|--------------------------------------------------------------------------
*/
const parsePinValue = (value) => {
    // Edit zamanı sahə göndərilmirsə mövcud seçim qorunur.
    if (value === undefined) return undefined;
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    throw examError("Pin seçimi true və ya false olmalıdır.");
};
const saveExamWithPin = async (exam, requestedPin) => {
    if (requestedPin === undefined) {
        await exam.save();
        return;
    }
    if (requestedPin === false) {
        exam.pinSlot = null;
        await exam.save();
        return;
    }
    // Artıq pin edilibsə öz yerini saxlayır.
    if (exam.pinSlot === 1 || exam.pinSlot === 2) {
        await exam.save();
        return;
    }
    // Unikal indeks boş olmayan yerə yazmağa imkan vermir.
    for (const slot of [1, 2]) {
        exam.pinSlot = slot;
        try {
            await exam.save();
            return;
        } catch (error) {
            const pinSlotConflict =
                error.code === 11000 &&
                (error.keyPattern?.pinSlot === 1 ||
                    Object.prototype.hasOwnProperty.call(
                        error.keyValue || {},
                        "pinSlot",
                    ));
            if (!pinSlotConflict) {
                throw error;
            }
        }
    }
    const error = new Error(
        "Maksimum 2 sınaq pin edilə bilər. Əvvəlcə digər sınaqlardan birinin pinini götürün.",
    );
    error.status = 409;
    throw error;
};
const addThumbnailUrl = async (exam) => {
    if (!exam) return exam;
    const thumbnailUrl = exam.thumbnailKey
        ? await getR2SignedUrl(exam.thumbnailKey)
        : null;
    return {
        ...exam,
        examType: exam.examType ?? "general",
        isPinned: exam.pinSlot === 1 || exam.pinSlot === 2,
        thumbnailUrl,
    };
};
/*
|--------------------------------------------------------------------------
| Validate subjects
|--------------------------------------------------------------------------
*/
const validateSubjects = (subjects) => {
    if (!Array.isArray(subjects)) {
        return "Fənlər düzgün formatda göndərilməyib.";
    }
    if (subjects.length < 1 || subjects.length > 3) {
        return "Sınaq ən azı 1, maksimum 3 fəndən ibarət ola bilər.";
    }
    const uniqueSubjects = [...new Set(subjects)];
    if (uniqueSubjects.length !== subjects.length) {
        return "Eyni fənn sınaqda bir dəfədən çox ola bilməz.";
    }
    const invalidSubjects = subjects.filter(
        (subject) => !ALLOWED_SUBJECTS.includes(subject),
    );
    if (invalidSubjects.length > 0) {
        return "Sınaqda icazə verilməyən fənn mövcuddur.";
    }
    if (subjects.includes("İngilis dili") && subjects.includes("Rus dili")) {
        return "İngilis dili və Rus dili eyni sınaqda ola bilməz.";
    }
    return null;
};
/*
|--------------------------------------------------------------------------
| Validate sections
|--------------------------------------------------------------------------
*/
const validateExamStructure = (subjects, sections, examType = "general") => {
    if (!["general", "topic"].includes(examType)) {
        return "Sınağın tipi general və ya topic olmalıdır.";
    }
    const subjectError = validateSubjects(subjects);
    if (subjectError) {
        return subjectError;
    }
    if (examType === "topic" && subjects.length !== 1) {
        return "Mövzu sınağı yalnız bir fəndən ibarət olmalıdır.";
    }
    if (!Array.isArray(sections)) {
        return "Sınaq bölmələri düzgün formatda göndərilməyib.";
    }
    if (examType === "topic" && sections.length !== 1) {
        return "Mövzu sınağında yalnız bir bölmə olmalıdır.";
    }
    if (sections.length !== subjects.length) {
        return "Hər fənn üçün ayrıca bölmə yaradılmalıdır.";
    }
    if (
        sections.some(
            (section) =>
                !section ||
                typeof section !== "object" ||
                Array.isArray(section),
        )
    ) {
        return "Sınaq bölməsi düzgün formatda deyil.";
    }
    const sectionSubjects = sections.map((section) => section.subject);
    if (new Set(sectionSubjects).size !== sectionSubjects.length) {
        return "Sınaq bölmələrində eyni fənn təkrar edilə bilməz.";
    }
    if (subjects.some((subject) => !sectionSubjects.includes(subject))) {
        return "Fənlər və bölmələr uyğun gəlmir.";
    }
    let expectedStart = 1;
    for (let index = 0; index < sections.length; index++) {
        const section = sections[index];
        if (!ALLOWED_SUBJECTS.includes(section.subject)) {
            return `Bölmə ${index + 1}: icazə verilməyən fənn.`;
        }
        const validNumberInput = (value) =>
            typeof value === "number" ||
            (typeof value === "string" && value.trim() !== "");
        if (
            !validNumberInput(section.startQuestion) ||
            !validNumberInput(section.endQuestion)
        ) {
            return `Bölmə ${index + 1}: sual nömrələri düzgün deyil.`;
        }
        const start = Number(section.startQuestion);
        const end = Number(section.endQuestion);
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
            return `Bölmə ${index + 1}: sual nömrələri tam ədəd olmalıdır.`;
        }
        if (start < 1 || end < start) {
            return `Bölmə ${index + 1}: sual aralığı düzgün deyil.`;
        }
        if (start !== expectedStart) {
            return `Bölmə ${index + 1}: gözlənilən başlanğıc ${expectedStart}-dir.`;
        }
        expectedStart = end + 1;
    }
    return null;
};
/*
|--------------------------------------------------------------------------
| Calculate total questions
|--------------------------------------------------------------------------
*/
const calculateTotalQuestions = (sections) => {
    if (!Array.isArray(sections) || sections.length === 0) {
        return 0;
    }
    return Math.max(...sections.map((section) => Number(section.endQuestion)));
};
/*
|--------------------------------------------------------------------------
| Parse duration
|--------------------------------------------------------------------------
*/
const parseDuration = (duration) => {
    if (duration === undefined || duration === null || duration === "") {
        return null;
    }
    const parsedDuration = Number(duration);
    if (!Number.isInteger(parsedDuration) || parsedDuration < 1) {
        return {
            error: "Sınaq müddəti düzgün deyil.",
        };
    }
    return parsedDuration;
};
/*
|--------------------------------------------------------------------------
| Parse deadline
|--------------------------------------------------------------------------
*/
const parseDeadline = (deadline) => {
    if (deadline === undefined || deadline === null || deadline === "") {
        return null;
    }
    const deadlineDate = new Date(deadline);
    if (Number.isNaN(deadlineDate.getTime())) {
        return {
            error: "Son tarix düzgün formatda deyil.",
        };
    }
    if (deadlineDate.getTime() <= Date.now()) {
        return {
            error: "Sınağın son tarixi gələcək tarix olmalıdır.",
        };
    }
    return deadlineDate;
};
/*
|--------------------------------------------------------------------------
| Parse attempt limit
|--------------------------------------------------------------------------
*/
const parseAttemptLimit = (attemptLimit) => {
    if (
        attemptLimit === undefined ||
        attemptLimit === null ||
        attemptLimit === ""
    ) {
        return null;
    }
    const parsedAttemptLimit = Number(attemptLimit);
    if (!Number.isInteger(parsedAttemptLimit) || parsedAttemptLimit < 1) {
        return {
            error: "Giriş sayı 1 və ya daha böyük tam ədəd olmalıdır.",
        };
    }
    return parsedAttemptLimit;
};
/*
|--------------------------------------------------------------------------
| CREATE EXAM
|--------------------------------------------------------------------------
*/
export const createExam = async (req, res) => {
    try {
        const {
            title,
            description,
            examType,
            subjects,
            sections,
            duration,
            deadline,
            attemptLimit,
            visibility,
        } = req.body;
        if (!["general", "topic"].includes(examType)) {
            return res.status(400).json({
                message: "Sınağın tipi general və ya topic olmalıdır.",
            });
        }
        let parsedSubjects;
        let parsedSections;
        try {
            parsedSubjects =
                typeof subjects === "string" ? JSON.parse(subjects) : subjects;
            parsedSections =
                typeof sections === "string" ? JSON.parse(sections) : sections;
        } catch {
            return res.status(400).json({
                message: "Fənlər və ya bölmələr düzgün formatda deyil.",
            });
        }
        const thumbnail = req.file;
        if (!thumbnail) {
            return res.status(400).json({
                message: "Sınaq üçün thumbnail mütləq yüklənməlidir.",
            });
        }
        if (thumbnail.size > 5 * 1024 * 1024) {
            return res.status(400).json({
                message: "Thumbnail maksimum 5 MB ola bilər.",
            });
        }
        const thumbnailExtensions = {
            "image/jpeg": "jpeg",
            "image/png": "png",
            "image/webp": "webp",
        };
        const extension = thumbnailExtensions[thumbnail.mimetype];
        if (!extension) {
            return res.status(400).json({
                message:
                    "Thumbnail yalnız JPG, PNG və WEBP formatında ola bilər.",
            });
        }
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Sınaq adı mütləq qeyd edilməlidir.",
            });
        }
        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                message: "Sınağın təsviri mətn olmalıdır.",
            });
        }
        const parsedDuration = parseDuration(duration);
        if (parsedDuration?.error) {
            return res.status(400).json({
                message: parsedDuration.error,
            });
        }
        const parsedDeadline = parseDeadline(deadline);
        if (parsedDeadline?.error) {
            return res.status(400).json({
                message: parsedDeadline.error,
            });
        }
        const parsedAttemptLimit = parseAttemptLimit(attemptLimit);
        if (parsedAttemptLimit?.error) {
            return res.status(400).json({
                message: parsedAttemptLimit.error,
            });
        }
        if (!ALLOWED_VISIBILITY.includes(visibility)) {
            return res.status(400).json({
                message: "Sınağın görünürlük seçimi düzgün deyil.",
            });
        }
        const structureError = validateExamStructure(
            parsedSubjects,
            parsedSections,
            examType,
        );
        if (structureError) {
            return res.status(400).json({
                message: structureError,
            });
        }
        const thumbnailKey = `exams/thumbnails/${crypto.randomUUID()}.${extension}`;
        await uploadToR2({
            buffer: thumbnail.buffer,
            contentType: thumbnail.mimetype,
            key: thumbnailKey,
        });
        const lastOrderedExam = await Exam.findOne({ order: { $gte: 0 } })
            .sort({ order: -1 })
            .select("order")
            .lean();
        const nextOrder = (lastOrderedExam?.order ?? 0) + 1;
        const exam = await Exam.create({
            order: nextOrder,
            title: title.trim(),
            description: description?.trim() || "",
            examType,
            subjects: parsedSubjects,
            sections: parsedSections,
            duration: parsedDuration,
            deadline: parsedDeadline,
            attemptLimit: parsedAttemptLimit,
            visibility,
            status: "draft",
            thumbnailKey,
            createdBy: req.user.userId,
        });
        return res.status(201).json({
            message: "Sınaq uğurla yaradıldı.",
            exam: await addThumbnailUrl(exam.toObject()),
        });
    } catch (error) {
        console.error("Create exam error:", error);
        return res.status(500).json({
            message: "Sınaq yaradılarkən server xətası baş verdi.",
        });
    }
};
/*
|--------------------------------------------------------------------------
| GET ALL EXAMS - ADMIN
|--------------------------------------------------------------------------
*/
export const getExams = async (req, res) => {
    try {
        const exams = await Exam.find({})
            .sort({
                createdAt: -1,
            })
            .lean();
        const examsWithThumbnail = await Promise.all(
            exams.sort(compareExamOrder).map(addThumbnailUrl),
        );
        return res.status(200).json({
            exams: examsWithThumbnail,
        });
    } catch (error) {
        console.error("Get exams error:", error);
        return res.status(500).json({
            message: "Sınaqlar yüklənərkən xəta baş verdi.",
        });
    }
};
/*
|--------------------------------------------------------------------------
| GET PUBLISHED EXAMS - STUDENT
|--------------------------------------------------------------------------
*/
export const getPublishedExams = async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    try {
        const user = await User.findById(req.user.userId)
            .select("_id role status verificationStatus")
            .lean();
        if (!user) {
            return res.status(404).json({
                message: "İstifadəçi tapılmadı.",
            });
        }
        if (user.role !== "student") {
            return res.status(403).json({
                message: "Bu endpoint yalnız tələbələr üçündür.",
            });
        }
        if (user.status !== "active") {
            return res.status(403).json({
                message: "Hesabınız aktiv deyil.",
            });
        }
        const visibilityFilter =
            user.verificationStatus === "verified"
                ? { $in: ["public", "private"] }
                : "public";
        const now = new Date();
        const exams = await Exam.find({
            status: "published",
            visibility: visibilityFilter,
            $or: [{ deadline: null }, { deadline: { $gt: now } }],
        })
            .sort({
                deadline: 1,
                createdAt: -1,
                _id: 1,
            })
            .lean();
        const completedExamIds =
            exams.length > 0
                ? await ExamResult.distinct("examId", {
                      studentId: user._id,
                      examId: {
                          $in: exams.map((exam) => exam._id),
                      },
                  })
                : [];
        const completedIds = new Set(completedExamIds.map(String));
        const examsWithThumbnail = await Promise.all(
            exams.map(async (exam) => {
                const examWithThumbnail = await addThumbnailUrl(exam);
                const questionCount = (
                    Array.isArray(exam.sections) ? exam.sections : []
                ).reduce((total, section) => {
                    const start = Number(section.startQuestion);
                    const end = Number(section.endQuestion);
                    if (
                        !Number.isInteger(start) ||
                        !Number.isInteger(end) ||
                        start < 1 ||
                        end < start
                    ) {
                        return total;
                    }
                    return total + end - start + 1;
                }, 0);
                return {
                    ...examWithThumbnail,
                    questionCount,
                    isCompleted: completedIds.has(String(exam._id)),
                };
            }),
        );
        return res.status(200).json({
            exams: examsWithThumbnail.sort(compareStudentExams),
        });
    } catch (error) {
        console.error("Get published exams error:", error);
        return res.status(500).json({
            message: "Yayımlanmış sınaqlar yüklənərkən xəta baş verdi.",
        });
    }
};
/*
|--------------------------------------------------------------------------
| GET EXAM BY ID - ADMIN
|--------------------------------------------------------------------------
*/
export const getExamById = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await Exam.findById(id).lean();
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        return res.status(200).json({
            exam: await addThumbnailUrl(exam),
        });
    } catch (error) {
        console.error("Get exam by id error:", error);
        return res.status(500).json({
            message: "Sınaq yüklənərkən xəta baş verdi.",
        });
    }
};
/*
|--------------------------------------------------------------------------
| Check existing questions against new structure
|--------------------------------------------------------------------------
*/
const validateExistingQuestionsForStructure = async (examId, sections) => {
    const questions = await Question.find({
        examId,
    })
        .select("order questionType")
        .sort({
            order: 1,
        })
        .lean();
    const totalQuestions = calculateTotalQuestions(sections);
    const outsideRange = questions.find(
        (question) => question.order > totalQuestions,
    );
    if (outsideRange) {
        return `Mövcud ${outsideRange.order}-ci sual yeni sınaq strukturuna daxil deyil. Əvvəlcə həmin sualı silin və ya bölmə sayını artırın.`;
    }
    for (const question of questions) {
        const section = sections.find(
            (item) =>
                question.order >= item.startQuestion &&
                question.order <= item.endQuestion,
        );
        if (!section) {
            return `${question.order}-ci sual üçün uyğun fənn bölməsi tapılmadı.`;
        }
    }
    return null;
};
/*
|--------------------------------------------------------------------------
| UPDATE EXAM
|--------------------------------------------------------------------------
*/
export const updateExam = async (req, res) => {
    let newThumbnailKey = null;
    let saved = false;
    try {
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        const body = req.body || {};
        const requestedPin = parsePinValue(body.isPinned);
        const payload = readExamPayload(body, exam);
        const thumbnail = req.file;
        validateThumbnail(thumbnail);
        const questionStructureError =
            await validateExistingQuestionsForStructure(
                exam._id,
                payload.sections,
            );
        if (questionStructureError) {
            throw examError(questionStructureError);
        }
        const oldDeadline = exam.deadline
            ? new Date(exam.deadline).getTime()
            : null;
        const newDeadline = payload.deadline
            ? new Date(payload.deadline).getTime()
            : null;
        const structureChanged =
            (exam.examType ?? "general") !== payload.examType ||
            JSON.stringify(exam.subjects) !==
                JSON.stringify(payload.subjects) ||
            JSON.stringify(normalizeSections(exam.sections)) !==
                JSON.stringify(payload.sections) ||
            (exam.duration ?? null) !== payload.duration ||
            (exam.attemptLimit ?? null) !== payload.attemptLimit ||
            exam.visibility !== payload.visibility ||
            oldDeadline !== newDeadline;
        const movedToDraft = exam.status === "published" && structureChanged;
        const oldThumbnailKey = exam.thumbnailKey;
        exam.set(payload);
        // Pin seçiminin dəyişməsi sınağı draft etmir.
        if (movedToDraft) {
            exam.status = "draft";
        }
        if (thumbnail) {
            newThumbnailKey = makeThumbnailKey(thumbnail);
            exam.thumbnailKey = newThumbnailKey;
        }
        await exam.validate();
        if (thumbnail) {
            await uploadToR2({
                buffer: thumbnail.buffer,
                contentType: thumbnail.mimetype,
                key: newThumbnailKey,
            });
        }
        // Pin seçimi və digər dəyişikliklər birlikdə saxlanılır.
        await saveExamWithPin(exam, requestedPin);
        saved = true;
        if (
            newThumbnailKey &&
            oldThumbnailKey &&
            oldThumbnailKey !== newThumbnailKey
        ) {
            await cleanupThumbnail(oldThumbnailKey);
        }
        return res.status(200).json({
            message: movedToDraft
                ? "Sınaq yeniləndi. Tip, struktur və ya parametrlər dəyişdiyi üçün yenidən draft vəziyyətinə gətirildi."
                : "Sınaq uğurla yeniləndi.",
            exam: await addThumbnailUrl(exam.toObject()),
        });
    } catch (error) {
        if (!saved && newThumbnailKey) {
            await cleanupThumbnail(newThumbnailKey);
        }
        return sendExamError(
            res,
            error,
            "Sınaq yenilənərkən server xətası baş verdi.",
        );
    }
};
export const updateExamPin = async (req, res) => {
    try {
        const requestedPin = parsePinValue(req.body?.isPinned);
        if (requestedPin === undefined) {
            return res.status(400).json({
                message: "isPinned sahəsi göndərilməlidir.",
            });
        }
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        // İki pin limiti unikal indekslə qorunur.
        await saveExamWithPin(exam, requestedPin);
        return res.status(200).json({
            message: requestedPin
                ? "Sınaq pin edildi."
                : "Sınağın pini götürüldü.",
            exam: {
                _id: exam._id,
                pinSlot: exam.pinSlot ?? null,
                isPinned: exam.pinSlot === 1 || exam.pinSlot === 2,
            },
        });
    } catch (error) {
        return sendExamError(
            res,
            error,
            "Pin seçimi yenilənərkən xəta baş verdi.",
        );
    }
};
/*
|--------------------------------------------------------------------------
| PUBLISH EXAM
|--------------------------------------------------------------------------
*/
export const publishExam = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await Exam.findById(id);
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        if (!exam.thumbnailKey) {
            return res.status(400).json({
                message: "Thumbnail olmayan sınaq yayımlana bilməz.",
            });
        }
        const structureError = validateExamStructure(
            exam.subjects,
            exam.sections,
            exam.examType ?? "general",
        );
        if (structureError) {
            return res.status(400).json({
                message: structureError,
            });
        }
        if (exam.deadline && new Date(exam.deadline).getTime() <= Date.now()) {
            return res.status(400).json({
                message: "Son tarixi keçmiş sınaq yayımlana bilməz.",
            });
        }
        const totalQuestions = calculateTotalQuestions(exam.sections);
        if (totalQuestions < 1) {
            return res.status(400).json({
                message: "Sınaqda ən azı 1 sual olmalıdır.",
            });
        }
        const questions = await Question.find({
            examId: exam._id,
            order: {
                $gte: 1,
                $lte: totalQuestions,
            },
        })
            .select("order questionType")
            .sort({
                order: 1,
            })
            .lean();
        const existingOrders = new Set(
            questions.map((question) => Number(question.order)),
        );
        const missingOrders = [];
        for (let order = 1; order <= totalQuestions; order++) {
            if (!existingOrders.has(order)) {
                missingOrders.push(order);
            }
        }
        if (missingOrders.length > 0) {
            const firstMissing = missingOrders[0];
            const missingSection = exam.sections.find(
                (section) =>
                    firstMissing >= section.startQuestion &&
                    firstMissing <= section.endQuestion,
            );
            return res.status(400).json({
                message: missingSection
                    ? `${missingSection.subject} bölməsində ${missingOrders.length} sual çatışmır. Çatışmayan ilk sual: ${firstMissing}.`
                    : `Sınaqda ${missingOrders.length} sual çatışmır. İlk çatışmayan sual: ${firstMissing}.`,
            });
        }
        exam.status = "published";
        await exam.save();
        return res.status(200).json({
            message: "Sınaq uğurla yayımlandı.",
            exam: await addThumbnailUrl(exam.toObject()),
        });
    } catch (error) {
        return sendExamError(
            res,
            error,
            "Sınaq yayımlanarkən server xətası baş verdi.",
        );
    }
};
/*
|--------------------------------------------------------------------------
| UNPUBLISH EXAM
|--------------------------------------------------------------------------
*/
export const unpublishExam = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await Exam.findById(id);
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        exam.status = "draft";
        await exam.save();
        return res.status(200).json({
            message: "Sınaq yayımdan çıxarıldı.",
            exam: await addThumbnailUrl(exam.toObject()),
        });
    } catch (error) {
        console.error("Unpublish exam error:", error);
        return res.status(500).json({
            message: "Sınaq yayımdan çıxarılarkən xəta baş verdi.",
        });
    }
};
/*
|--------------------------------------------------------------------------
| DELETE EXAM
|--------------------------------------------------------------------------
*/
export const deleteExam = async (req, res) => {
    try {
        const { id } = req.params;
        const exam = await Exam.findById(id);
        if (!exam) {
            return res.status(404).json({
                message: "Sınaq tapılmadı.",
            });
        }
        await Question.deleteMany({
            examId: exam._id,
        });
        if (exam.thumbnailKey) {
            try {
                await deleteFromR2(exam.thumbnailKey);
            } catch (deleteError) {
                console.error("Exam thumbnail delete error:", deleteError);
            }
        }
        await Exam.findByIdAndDelete(id);
        return res.status(200).json({
            message: "Sınaq, ona aid suallar və thumbnail silindi.",
        });
    } catch (error) {
        console.error("Delete exam error:", error);
        return res.status(500).json({
            message: "Sınaq silinərkən xəta baş verdi.",
        });
    }
};
// Full list only: filtering is deliberately disabled on the ordering page.
export const reorderExams = async (req, res) => {
    try {
        const ids = req.body?.examIds;
        if (
            !Array.isArray(ids) ||
            ids.some(
                (id) => typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id),
            )
        )
            return res
                .status(400)
                .json({ message: "Sınaq ID-ləri düzgün deyil." });
        const normalized = ids.map((id) => id.toLowerCase());
        if (new Set(normalized).size !== normalized.length) {
            return res
                .status(400)
                .json({ message: "Siyahıda təkrar sınaq var." });
        }
        const current = await Exam.find({}).select("_id").lean();
        const known = new Set(current.map((exam) => String(exam._id)));
        if (
            known.size !== normalized.length ||
            normalized.some((id) => !known.has(id))
        ) {
            return res.status(409).json({
                message:
                    "Sınaq siyahısı dəyişib. Səhifəni yenidən açın və sıralayın.",
            });
        }
        if (normalized.length) {
            await Exam.bulkWrite(
                normalized.map((id, index) => ({
                    updateOne: {
                        filter: { _id: new mongoose.Types.ObjectId(id) },
                        update: { $set: { order: index + 1 } },
                        timestamps: false,
                    },
                })),
            );
        }
        return res.json({
            success: true,
            message: "Sınaqların sırası yadda saxlanıldı.",
        });
    } catch (error) {
        return sendExamError(res, error, "Sıralama yadda saxlanılmadı.");
    }
};
