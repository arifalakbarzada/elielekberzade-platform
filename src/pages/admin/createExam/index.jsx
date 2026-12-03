import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import {
    FiBookOpen,
    FiCalendar,
    FiCheck,
    FiClock,
    FiFileText,
    FiHash,
    FiImage,
    FiLoader,
    FiSave,
    FiSettings,
    FiUploadCloud,
    FiX
} from "react-icons/fi";

import axios from "axios";
import Swal from "sweetalert2";

import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";


const apiUrl = import.meta.env.VITE_API_URL;

const SUBJECTS = [
    "Məntiq",
    "Riyaziyyat",
    "İnformatika",
    "Xarici dillər"
];

const FOREIGN_LANGUAGES = [
    "İngilis dili",
    "Rus dili"
];

const EXAM_TYPES = [
    {
        value: "general",
        label: "Ümumi sınaq",
        description: "1–3 fənn üzrə sınaq"
    },
    {
        value: "topic",
        label: "Mövzu sınağı",
        description: "Yalnız bir fənn üzrə sınaq"
    }
];

const ALLOWED_THUMBNAIL_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;
const DEFAULT_QUESTION_COUNT = "20";

const INPUT_CLASS =
    "w-full rounded-xl border border-solid border-slate-200 " +
    "bg-white px-4 py-3 text-sm text-slate-800 outline-none " +
    "transition placeholder:text-slate-400 focus:border-green-600 " +
    "focus:ring-4 focus:ring-green-600/10";

const LABEL_CLASS =
    "mb-2 block text-sm font-semibold text-slate-700";

const CARD_CLASS =
    "min-w-0 rounded-3xl border border-solid border-green-100 " +
    "bg-white p-5 shadow-sm sm:p-7";


const SectionHeading = ({
    Icon,
    title,
    description
}) => (
    <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-[#16a34a]">
            <Icon size={19} aria-hidden="true" />
        </div>

        <div>
            <h2 className="m-0 text-lg font-bold text-[#14532d]">
                {title}
            </h2>

            {description && (
                <p className="mb-0 mt-1 text-sm leading-6 text-slate-500">
                    {description}
                </p>
            )}
        </div>
    </div>
);


export default function CreateExam() {
    const navigate = useNavigate();

    const thumbnailInputRef = useRef(null);
    const submitInProgressRef = useRef(false);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        examType: "general",
        duration: "",
        deadline: "",
        attemptLimit: "",
        visibility: "public",
        isPinned: false
    });

    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [foreignLanguage, setForeignLanguage] = useState("");
    const [questionCounts, setQuestionCounts] = useState({});

    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState("");

    const [loading, setLoading] = useState(false);

    const isTopic = formData.examType === "topic";
    const maxSubjects = isTopic ? 1 : 3;

    const isForeignSelected =
        selectedSubjects.includes("Xarici dillər");

    useEffect(() => {
        if (!thumbnail) {
            setThumbnailPreview("");
            return;
        }

        const url = URL.createObjectURL(thumbnail);

        setThumbnailPreview(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [thumbnail]);

    const showError = (message) =>
        Swal.fire({
            icon: "error",
            title: "Xəta",
            text: message,
            confirmButtonText: "Bağla",
            confirmButtonColor: "#16a34a"
        });

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleExamTypeChange = (examType) => {
        if (loading || examType === formData.examType) {
            return;
        }

        setFormData((previous) => ({
            ...previous,
            examType: examType
        }));

        if (
            examType === "topic" &&
            selectedSubjects.length > 1
        ) {
            const firstSubject = selectedSubjects[0];

            setSelectedSubjects([firstSubject]);

            setQuestionCounts((previous) => ({
                [firstSubject]:
                    previous[firstSubject] ??
                    DEFAULT_QUESTION_COUNT
            }));

            if (firstSubject !== "Xarici dillər") {
                setForeignLanguage("");
            }
        }
    };

    const toggleSubject = (subject) => {
        if (loading) return;

        const exists = selectedSubjects.includes(subject);

        if (exists) {
            setSelectedSubjects((previous) =>
                previous.filter((item) => item !== subject)
            );

            setQuestionCounts((previous) => {
                const updated = { ...previous };
                delete updated[subject];
                return updated;
            });

            if (subject === "Xarici dillər") {
                setForeignLanguage("");
            }

            return;
        }

        // Mövzu sınağında yeni seçim əvvəlki fənni əvəz edir.
        if (isTopic) {
            setSelectedSubjects([subject]);

            setQuestionCounts({
                [subject]: DEFAULT_QUESTION_COUNT
            });

            if (subject !== "Xarici dillər") {
                setForeignLanguage("");
            }

            return;
        }

        if (selectedSubjects.length >= 3) {
            showError("Ümumi sınaq üçün maksimum 3 fənn seçə bilərsiniz.");
            return;
        }

        setSelectedSubjects((previous) => [
            ...previous,
            subject
        ]);

        setQuestionCounts((previous) => ({
            ...previous,
            [subject]: DEFAULT_QUESTION_COUNT
        }));
    };

    const getDisplaySubject = (subject) =>
        subject === "Xarici dillər"
            ? foreignLanguage || "Xarici dillər"
            : subject;

    const examSubjects = useMemo(
        () =>
            selectedSubjects
                .map((subject) =>
                    subject === "Xarici dillər"
                        ? foreignLanguage
                        : subject
                )
                .filter(Boolean),
        [selectedSubjects, foreignLanguage]
    );

    const structure = useMemo(() => {
        let currentQuestion = 1;
        const rows = [];

        for (const subject of selectedSubjects) {
            const finalSubject =
                subject === "Xarici dillər"
                    ? foreignLanguage
                    : subject;

            const count = Number(questionCounts[subject]);

            if (
                !finalSubject ||
                !Number.isSafeInteger(count) ||
                count < 1
            ) {
                return {
                    sections: [],
                    totalQuestions: 0,
                    valid: false
                };
            }

            const endQuestion = currentQuestion + count - 1;

            if (
                !Number.isSafeInteger(endQuestion) ||
                !Number.isSafeInteger(endQuestion + 1)
            ) {
                return {
                    sections: [],
                    totalQuestions: 0,
                    valid: false
                };
            }

            rows.push({
                subject: finalSubject,
                startQuestion: currentQuestion,
                endQuestion
            });

            currentQuestion = endQuestion + 1;
        }

        return {
            sections: rows,
            totalQuestions: currentQuestion - 1,
            valid: rows.length > 0
        };
    }, [
        selectedSubjects,
        foreignLanguage,
        questionCounts
    ]);

    const {
        sections,
        totalQuestions
    } = structure;

    const handleThumbnailChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!ALLOWED_THUMBNAIL_TYPES.includes(file.type)) {
            event.target.value = "";

            showError(
                "Thumbnail yalnız JPG, PNG və ya WEBP formatında ola bilər."
            );

            return;
        }

        if (file.size > MAX_THUMBNAIL_SIZE) {
            event.target.value = "";

            showError(
                "Thumbnail ölçüsü maksimum 5 MB ola bilər."
            );

            return;
        }

        setThumbnail(file);
    };

    const removeThumbnail = () => {
        setThumbnail(null);
        setThumbnailPreview("");

        if (thumbnailInputRef.current) {
            thumbnailInputRef.current.value = "";
        }
    };

    const validateForm = () => {
        if (!formData.title.trim()) {
            return "Sınaq adı daxil edilməlidir.";
        }

        if (!["general", "topic"].includes(formData.examType)) {
            return "Sınağın tipini seçin.";
        }

        if (!thumbnail) {
            return "Sınaq üçün thumbnail seçilməlidir.";
        }

        if (selectedSubjects.length === 0) {
            return "Ən azı bir fənn seçilməlidir.";
        }

        if (isTopic && selectedSubjects.length !== 1) {
            return "Mövzu sınağı üçün yalnız bir fənn seçilməlidir.";
        }

        if (selectedSubjects.length > maxSubjects) {
            return `Maksimum ${maxSubjects} fənn seçilə bilər.`;
        }

        if (isForeignSelected && !foreignLanguage) {
            return "İngilis dili və ya Rus dilindən birini seçin.";
        }

        for (const subject of selectedSubjects) {
            const count = Number(questionCounts[subject]);

            if (
                !Number.isSafeInteger(count) ||
                count < 1
            ) {
                return `${getDisplaySubject(subject)} üçün sual sayı müsbət tam ədəd olmalıdır.`;
            }
        }

        if (
            !structure.valid ||
            examSubjects.length !== selectedSubjects.length ||
            sections.length !== selectedSubjects.length
        ) {
            return "Fənn və sual sayı seçimlərini yoxlayın.";
        }

        for (const [key, label] of [
            ["duration", "Müddət"],
            ["attemptLimit", "Cəhd limiti"]
        ]) {
            if (formData[key] !== "") {
                const value = Number(formData[key]);

                if (
                    !Number.isSafeInteger(value) ||
                    value < 1
                ) {
                    return `${label} 1 və ya daha böyük tam ədəd olmalıdır.`;
                }
            }
        }

        if (formData.deadline) {
            const deadline = new Date(
                formData.deadline
            ).getTime();

            if (!Number.isFinite(deadline)) {
                return "Son tarix düzgün formatda deyil.";
            }

            if (deadline <= Date.now()) {
                return "Son tarix gələcək tarix olmalıdır.";
            }
        }

        if (!["public", "private"].includes(formData.visibility)) {
            return "Görünürlük seçimi düzgün deyil.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitInProgressRef.current) return;

        const validationError = validateForm();

        if (validationError) {
            showError(validationError);
            return;
        }

        const token =
            localStorage.getItem("token") ||
            localStorage.getItem("accessToken");

        if (!token) {
            showError(
                "Sessiya başa çatıb. Yenidən daxil olun."
            );
            return;
        }

        submitInProgressRef.current = true;
        setLoading(true);

        try {
            const requestData = new FormData();

            requestData.append(
                "title",
                formData.title.trim()
            );

            requestData.append(
                "description",
                formData.description.trim()
            );

            requestData.append(
                "examType",
                formData.examType
            );

            requestData.append(
                "subjects",
                JSON.stringify(examSubjects)
            );

            requestData.append(
                "sections",
                JSON.stringify(sections)
            );

            requestData.append(
                "duration",
                formData.duration === ""
                    ? ""
                    : String(Number(formData.duration))
            );

            requestData.append(
                "deadline",
                formData.deadline
                    ? new Date(formData.deadline).toISOString()
                    : ""
            );

            requestData.append(
                "attemptLimit",
                formData.attemptLimit === ""
                    ? ""
                    : String(Number(formData.attemptLimit))
            );

            requestData.append(
                "visibility",
                formData.visibility
            );

            requestData.append(
                "thumbnail",
                thumbnail
            );

            const response = await axios.post(
                `${apiUrl}/exams`,
                requestData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await Swal.fire({
                icon: "success",
                title: "Sınaq yaradıldı",
                text:
                    response.data?.message ||
                    "Sınaq uğurla yaradıldı.",
                confirmButtonText: "Davam et",
                confirmButtonColor: "#16a34a"
            });

            navigate("/admin/exams");
        } catch (error) {
            console.error("Create exam error:", error);

            showError(
                error.response?.data?.message ||
                "Sınaq yaradılarkən xəta baş verdi."
            );
        } finally {
            submitInProgressRef.current = false;
            setLoading(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Yeni sınaq</title>
            </Helmet>

            <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl">

                    <header className="mb-7 flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#14532d] text-white">
                            <FiFileText size={21} />
                        </div>

                        <div>
                            <h1 className="m-0 text-2xl font-bold tracking-tight text-[#14532d] sm:text-3xl">
                                Yeni sınaq yarat
                            </h1>

                            <p className="mb-0 mt-2 text-sm leading-6 text-slate-500">
                                Sınağın tipini, fənlərini və
                                parametrlərini müəyyənləşdirin.
                            </p>
                        </div>
                    </header>

                    <form onSubmit={handleSubmit}>
                        <fieldset
                            disabled={loading}
                            className="m-0 min-w-0 space-y-6 border-0 p-0 disabled:opacity-70"
                        >

                            {/* SINAQ TİPİ */}
                            <section className={CARD_CLASS}>
                                <SectionHeading
                                    Icon={FiBookOpen}
                                    title="Sınağın tipi"
                                    description="Ümumi və ya mövzu sınağı seçin."
                                />

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {EXAM_TYPES.map((item) => {
                                        const selected =
                                            formData.examType === item.value;

                                        return (
                                            <label
                                                key={item.value}
                                                className={`
                                                    flex cursor-pointer items-start
                                                    gap-3 rounded-2xl border
                                                    border-solid p-4 transition
                                                    ${selected
                                                        ? "border-[#16a34a] bg-green-50"
                                                        : "border-slate-200 bg-white hover:border-green-300"
                                                    }
                                                `}
                                            >
                                                <input
                                                    type="radio"
                                                    name="examType"
                                                    value={item.value}
                                                    checked={selected}
                                                    onChange={() =>
                                                        handleExamTypeChange(item.value)
                                                    }
                                                    className="mt-1 h-4 w-4 shrink-0 accent-[#16a34a]"
                                                />

                                                <span>
                                                    <span className="block font-semibold text-[#14532d]">
                                                        {item.label}
                                                    </span>

                                                    <span className="mt-1 block text-sm text-slate-500">
                                                        {item.description}
                                                    </span>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>

                                {isTopic && (
                                    <p className="mb-0 mt-4 text-sm leading-6 text-slate-500">
                                        Mövzu sınağında başqa fənn seçdikdə
                                        əvvəlki seçim əvəz olunur.
                                    </p>
                                )}
                            </section>

                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                                {/* ƏSAS MƏLUMATLAR */}
                                <section className={`${CARD_CLASS} lg:col-span-2`}>
                                    <SectionHeading
                                        Icon={FiFileText}
                                        title="Əsas məlumatlar"
                                        description="Sınağın adını, açıqlamasını və şəklini əlavə edin."
                                    />

                                    <div className="space-y-5">
                                        <div>
                                            <label
                                                htmlFor="exam-title"
                                                className={LABEL_CLASS}
                                            >
                                                Sınağın adı
                                            </label>

                                            <input
                                                id="exam-title"
                                                name="title"
                                                type="text"
                                                value={formData.title}
                                                onChange={handleChange}
                                                required
                                                placeholder={
                                                    isTopic
                                                        ? "Məsələn: Məntiq — Ardıcıllıqlar"
                                                        : "Məsələn: Magistratura sınağı №1"
                                                }
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="exam-description"
                                                className={LABEL_CLASS}
                                            >
                                                Açıqlama
                                            </label>

                                            <textarea
                                                id="exam-description"
                                                name="description"
                                                value={formData.description}
                                                onChange={handleChange}
                                                rows={5}
                                                placeholder="Sınaq haqqında qısa məlumat..."
                                                className={`${INPUT_CLASS} resize-y`}
                                            />
                                        </div>

                                        {/* THUMBNAIL */}
                                        <div>
                                            <p className={LABEL_CLASS}>
                                                Thumbnail
                                            </p>

                                            <input
                                                ref={thumbnailInputRef}
                                                id="exam-thumbnail"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={handleThumbnailChange}
                                                className="hidden"
                                            />

                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        thumbnailInputRef.current?.click()
                                                    }
                                                    className="flex min-h-52 min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50/40 px-5 py-6 text-center transition hover:border-[#16a34a] hover:bg-green-50"
                                                >
                                                    <FiUploadCloud
                                                        size={28}
                                                        className="mb-4 text-[#16a34a]"
                                                    />

                                                    <span className="font-semibold text-[#14532d]">
                                                        {thumbnail
                                                            ? "Thumbnail dəyiş"
                                                            : "Thumbnail seç"}
                                                    </span>

                                                    <span className="mt-2 text-xs leading-5 text-slate-500">
                                                        JPG, PNG və ya WEBP
                                                        <br />
                                                        Maksimum 5 MB
                                                    </span>

                                                    {thumbnail && (
                                                        <span className="mt-3 block max-w-full truncate rounded-lg bg-white px-3 py-2 text-xs text-slate-600">
                                                            {thumbnail.name}
                                                        </span>
                                                    )}
                                                </button>

                                                <div className="relative h-52 overflow-hidden rounded-2xl border border-solid border-slate-200 bg-slate-50">
                                                    {thumbnailPreview ? (
                                                        <>
                                                            <img
                                                                src={thumbnailPreview}
                                                                alt="Sınaq şəklinin önizləməsi"
                                                                className="h-full w-full object-cover"
                                                            />

                                                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-10">
                                                                <p className="m-0 truncate text-sm font-semibold text-white">
                                                                    {formData.title.trim() ||
                                                                        "Sınaq thumbnail"}
                                                                </p>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={removeThumbnail}
                                                                aria-label="Thumbnail sil"
                                                                className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                                                            >
                                                                <FiX size={18} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                                                            <FiImage
                                                                size={28}
                                                                className="mb-3 text-slate-400"
                                                            />

                                                            <p className="m-0 text-sm font-semibold text-slate-600">
                                                                Şəklin önizləməsi
                                                            </p>

                                                            <p className="mb-0 mt-2 text-xs text-slate-400">
                                                                Seçilmiş şəkil burada görünəcək
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* PARAMETRLƏR */}
                                <section className={CARD_CLASS}>
                                    <SectionHeading
                                        Icon={FiSettings}
                                        title="Sınaq parametrləri"
                                        description="Vaxt, cəhd və görünürlük."
                                    />

                                    <div className="space-y-5">
                                        <div>
                                            <label
                                                htmlFor="exam-duration"
                                                className={LABEL_CLASS}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <FiClock size={16} />
                                                    Müddət — dəqiqə
                                                </span>
                                            </label>

                                            <input
                                                id="exam-duration"
                                                name="duration"
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={formData.duration}
                                                onChange={handleChange}
                                                placeholder="Təyin edilməyib"
                                                className={INPUT_CLASS}
                                            />

                                            <p className="mb-0 mt-2 text-xs leading-5 text-slate-400">
                                                Müddət təyin etmək istəmirsinizsə,
                                                boş saxlayın.
                                            </p>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="exam-attempt-limit"
                                                className={LABEL_CLASS}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <FiHash size={16} />
                                                    Cəhd limiti
                                                </span>
                                            </label>

                                            <input
                                                id="exam-attempt-limit"
                                                name="attemptLimit"
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={formData.attemptLimit}
                                                onChange={handleChange}
                                                placeholder="Təyin edilməyib"
                                                className={INPUT_CLASS}
                                            />

                                            <p className="mb-0 mt-2 text-xs leading-5 text-slate-400">
                                                Xüsusi limit təyin etmək üçün
                                                cəhd sayını daxil edin.
                                            </p>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="exam-deadline"
                                                className={LABEL_CLASS}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <FiCalendar size={16} />
                                                    Son tarix
                                                </span>
                                            </label>

                                            <input
                                                id="exam-deadline"
                                                name="deadline"
                                                type="datetime-local"
                                                value={formData.deadline}
                                                onChange={handleChange}
                                                className={INPUT_CLASS}
                                            />

                                            <p className="mb-0 mt-2 text-xs leading-5 text-slate-400">
                                                Boş saxlanılarsa son tarix
                                                təyin edilməyəcək. Tarix cihazınızın
                                                yerli vaxtı ilə daxil edilir.
                                            </p>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="exam-visibility"
                                                className={LABEL_CLASS}
                                            >
                                                Görünürlük
                                            </label>

                                            <select
                                                id="exam-visibility"
                                                name="visibility"
                                                value={formData.visibility}
                                                onChange={handleChange}
                                                className={INPUT_CLASS}
                                            >
                                                <option value="public">
                                                    Açıq
                                                </option>

                                                <option value="private">
                                                    Yalnız təsdiqlənmiş tələbələr
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* FƏNLƏR */}
                            <section className={CARD_CLASS}>
                                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                                    <SectionHeading
                                        Icon={FiBookOpen}
                                        title="Fənlər"
                                        description={
                                            isTopic
                                                ? "Mövzu sınağı üçün bir fənn seçin."
                                                : "Ən azı 1, maksimum 3 fənn seçin."
                                        }
                                    />

                                    <div className="mb-5 flex shrink-0 items-start gap-2">
                                        <span className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-[#14532d]">
                                            {selectedSubjects.length}/{maxSubjects} fənn
                                        </span>

                                        <span className="rounded-xl bg-[#14532d] px-3 py-2 text-xs font-semibold text-white">
                                            {structure.valid
                                                ? totalQuestions
                                                : "—"} sual
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    {SUBJECTS.map((subject) => {
                                        const active =
                                            selectedSubjects.includes(subject);

                                        return (
                                            <button
                                                key={subject}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => toggleSubject(subject)}
                                                className={`
                                                    flex items-center justify-between
                                                    gap-3 rounded-2xl border border-solid
                                                    p-4 text-left transition
                                                    ${active
                                                        ? "border-[#16a34a] bg-[#16a34a] text-white"
                                                        : "border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:bg-green-50"
                                                    }
                                                `}
                                            >
                                                <span className="text-sm font-semibold">
                                                    {subject}
                                                </span>

                                                <span
                                                    className={`
                                                        flex h-6 w-6 shrink-0
                                                        items-center justify-center
                                                        rounded-full border border-solid
                                                        ${active
                                                            ? "border-white bg-white text-[#16a34a]"
                                                            : "border-slate-300"
                                                        }
                                                    `}
                                                >
                                                    {active && <FiCheck size={14} />}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* XARİCİ DİL */}
                                {isForeignSelected && (
                                    <div className="mt-5 rounded-2xl border border-solid border-green-100 bg-green-50/50 p-4">
                                        <h3 className="m-0 text-base font-bold text-[#14532d]">
                                            Xarici dil
                                        </h3>

                                        <p className="mb-4 mt-1 text-sm leading-6 text-slate-500">
                                            İngilis dili və Rus dilindən yalnız
                                            biri seçilə bilər.
                                        </p>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {FOREIGN_LANGUAGES.map((language) => {
                                                const active =
                                                    foreignLanguage === language;

                                                return (
                                                    <label
                                                        key={language}
                                                        className={`
                                                            flex cursor-pointer items-center
                                                            gap-3 rounded-xl border
                                                            border-solid bg-white p-4
                                                            ${active
                                                                ? "border-[#16a34a]"
                                                                : "border-slate-200"
                                                            }
                                                        `}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="foreignLanguage"
                                                            value={language}
                                                            checked={active}
                                                            onChange={() =>
                                                                setForeignLanguage(language)
                                                            }
                                                            className="h-4 w-4 accent-[#16a34a]"
                                                        />

                                                        <span className="text-sm font-semibold text-[#14532d]">
                                                            {language}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* SUAL SAYLARI */}
                                {selectedSubjects.length > 0 && (
                                    <div className="mt-6">
                                        <h3 className="m-0 text-base font-bold text-[#14532d]">
                                            Sual sayı
                                        </h3>

                                        <p className="mb-4 mt-1 text-sm leading-6 text-slate-500">
                                            Seçilmiş fənlər üzrə sual sayını
                                            müəyyənləşdirin.
                                        </p>

                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                            {selectedSubjects.map((subject, index) => (
                                                <div
                                                    key={subject}
                                                    className="rounded-2xl border border-solid border-slate-200 bg-white p-4"
                                                >
                                                    <label
                                                        htmlFor={`question-count-${index}`}
                                                        className={LABEL_CLASS}
                                                    >
                                                        {getDisplaySubject(subject)}
                                                    </label>

                                                    <input
                                                        id={`question-count-${index}`}
                                                        type="number"
                                                        min="1"
                                                        step="1"
                                                        required
                                                        value={questionCounts[subject] ?? ""}
                                                        onChange={(event) =>
                                                            setQuestionCounts((previous) => ({
                                                                ...previous,
                                                                [subject]: event.target.value
                                                            }))
                                                        }
                                                        placeholder="20"
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* STRUKTUR XÜLASƏSİ */}
                                {selectedSubjects.length > 0 && (
                                    <div className="mt-5 rounded-2xl bg-green-50/70 p-4 sm:p-5">
                                        <p className="m-0 text-sm leading-6 text-slate-600">
                                            Seçilmiş fənlər:{" "}
                                            <span className="font-semibold text-[#14532d]">
                                                {selectedSubjects
                                                    .map(getDisplaySubject)
                                                    .join(", ")}
                                            </span>
                                        </p>

                                        {structure.valid ? (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {sections.map((section) => (
                                                    <span
                                                        key={section.subject}
                                                        className="rounded-xl border border-solid border-green-100 bg-white px-3 py-2 text-xs font-medium text-[#14532d]"
                                                    >
                                                        {section.subject}:{" "}
                                                        {section.startQuestion}–
                                                        {section.endQuestion}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="mb-0 mt-3 text-sm text-slate-500">
                                                Sual aralıqlarını görmək üçün
                                                fənn və sual sayı seçimlərini tamamlayın.
                                            </p>
                                        )}

                                        <div className="mt-4 flex items-center justify-between gap-3 border-0 border-t border-solid border-green-200 pt-3">
                                            <span className="text-sm text-slate-500">
                                                Ümumi sual sayı
                                            </span>

                                            <span className="text-lg font-bold text-[#14532d]">
                                                {structure.valid
                                                    ? totalQuestions
                                                    : "—"}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* ƏMƏLİYYATLAR */}
                            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => navigate("/admin/exams")}
                                    className="rounded-xl border border-solid border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    Ləğv et
                                </button>

                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border-0 bg-[#16a34a] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14532d]"
                                >
                                    {loading ? (
                                        <FiLoader
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <FiSave size={17} />
                                    )}

                                    {loading
                                        ? "Yaradılır..."
                                        : "Sınağı yarat"}
                                </button>
                            </div>
                        </fieldset>
                    </form>
                </div>
            </main>
        </>
    );
}