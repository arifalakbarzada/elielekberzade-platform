import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import {
    FiAlertTriangle,
    FiArrowLeft,
    FiBookOpen,
    FiCheck,
    FiFileText,
    FiImage,
    FiLoader,
    FiSave,
    FiSettings,
    FiUploadCloud,
    FiX
} from "react-icons/fi";

import axios from "axios";
import Swal from "sweetalert2";

import {
    useNavigate,
    useParams
} from "react-router-dom";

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
    "w-full min-w-0 rounded-xl border border-solid border-slate-200 " +
    "bg-white px-4 py-3 text-sm text-slate-800 outline-none transition " +
    "placeholder:text-slate-400 focus:border-green-600 " +
    "focus:ring-4 focus:ring-green-600/10";

const LABEL_CLASS =
    "mb-2 block text-sm font-semibold text-slate-700";

const CARD_CLASS =
    "min-w-0 rounded-3xl border border-solid border-green-100 " +
    "bg-white p-5 shadow-sm sm:p-7";

const EMPTY_FORM = {
    title: "",
    description: "",
    examType: "general",
    duration: "",
    deadline: "",
    attemptLimit: "",
    visibility: "public",
    isPinned: false
};

const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken");

const formatDateTimeLocal = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) return "";

    const pad = (number) => String(number).padStart(2, "0");

    return (
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-` +
        `${pad(date.getDate())}T${pad(date.getHours())}:` +
        `${pad(date.getMinutes())}`
    );
};

const showError = (message) =>
    Swal.fire({
        icon: "error",
        title: "Xəta",
        text: message,
        confirmButtonText: "Bağla",
        confirmButtonColor: "#16a34a"
    });


const SectionHeading = ({ Icon, title, description }) => (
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


// ID dəyişərsə əvvəlki sınağın forması və sorğuları ayrılır.
export default function EditExam() {
    const { id } = useParams();

    return <EditExamForm key={id} id={id} />;
}


function EditExamForm({ id }) {
    const navigate = useNavigate();

    const thumbnailInputRef = useRef(null);
    const savingRef = useRef(false);
    const mountedRef = useRef(true);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [error, setError] = useState("");

    const [originalStatus, setOriginalStatus] = useState("draft");
    const [originalDeadline, setOriginalDeadline] = useState("");

    const [formData, setFormData] = useState(EMPTY_FORM);

    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [foreignLanguage, setForeignLanguage] = useState("");
    const [questionCounts, setQuestionCounts] = useState({});

    const [currentThumbnailUrl, setCurrentThumbnailUrl] = useState("");
    const [hasCurrentThumbnail, setHasCurrentThumbnail] = useState(false);
    const [selectedThumbnail, setSelectedThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState("");

    const isTopic = formData.examType === "topic";
    const maxSubjects = isTopic ? 1 : 3;

    const isForeignSelected =
        selectedSubjects.includes("Xarici dillər");

    const shownThumbnail =
        thumbnailPreview || currentThumbnailUrl;

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedThumbnail) {
            setThumbnailPreview("");
            return;
        }

        const url = URL.createObjectURL(selectedThumbnail);
        setThumbnailPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedThumbnail]);

    useEffect(() => {
        let cancelled = false;

        const fetchExam = async () => {
            setLoading(true);
            setLoaded(false);
            setError("");

            try {
                const token = getToken();

                if (!token) {
                    throw new Error(
                        "Sessiya başa çatıb. Yenidən daxil olun."
                    );
                }

                const response = await axios.get(
                    `${apiUrl}/exams/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (cancelled) return;

                const exam = response.data?.exam;

                if (!exam) {
                    throw new Error("Sınaq məlumatı tapılmadı.");
                }

                const deadline = formatDateTimeLocal(exam.deadline);

                setFormData({
                    title: exam.title || "",
                    description: exam.description || "",
                    examType: exam.examType ?? "general",
                    duration: String(exam.duration ?? ""),
                    deadline,
                    attemptLimit: String(exam.attemptLimit ?? ""),
                    visibility: exam.visibility || "public"
                });

                setOriginalDeadline(deadline);
                setOriginalStatus(exam.status || "draft");

                setCurrentThumbnailUrl(exam.thumbnailUrl || "");

                setHasCurrentThumbnail(
                    Boolean(exam.thumbnailKey || exam.thumbnailUrl)
                );

                setSelectedThumbnail(null);

                const loadedSubjects = [];
                const counts = {};
                let detectedLanguage = "";

                const addSubject = (subject, count) => {
                    const isForeign =
                        FOREIGN_LANGUAGES.includes(subject);

                    const uiSubject = isForeign
                        ? "Xarici dillər"
                        : subject;

                    if (!SUBJECTS.includes(uiSubject)) {
                        throw new Error(
                            `Sınaqda dəstəklənməyən fənn var: ${subject}.`
                        );
                    }

                    if (loadedSubjects.includes(uiSubject)) {
                        throw new Error(
                            "Sınaqda təkrar və ya uyğun olmayan fənn bölmələri var."
                        );
                    }

                    if (isForeign) {
                        detectedLanguage = subject;
                    }

                    loadedSubjects.push(uiSubject);
                    counts[uiSubject] = String(count);
                };

                if (
                    Array.isArray(exam.sections) &&
                    exam.sections.length > 0
                ) {
                    exam.sections.forEach((section) => {
                        const count =
                            Number(section.endQuestion) -
                            Number(section.startQuestion) +
                            1;

                        addSubject(
                            section.subject,
                            Number.isSafeInteger(count) && count > 0
                                ? count
                                : ""
                        );
                    });
                } else if (Array.isArray(exam.subjects)) {
                    exam.subjects.forEach((subject) =>
                        addSubject(subject, DEFAULT_QUESTION_COUNT)
                    );
                }

                setSelectedSubjects(loadedSubjects);
                setForeignLanguage(detectedLanguage);
                setQuestionCounts(counts);
                setLoaded(true);
            } catch (requestError) {
                if (cancelled) return;

                setError(
                    requestError.response?.data?.message ||
                    requestError.message ||
                    "Sınaq yüklənərkən xəta baş verdi."
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchExam();

        return () => {
            cancelled = true;
        };
    }, [id, reloadKey]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleExamTypeChange = (examType) => {
        if (saving || examType === formData.examType) return;

        setFormData((previous) => ({
            ...previous,
            examType
        }));

        if (
            examType === "topic" &&
            selectedSubjects.length > 1
        ) {
            const firstSubject = selectedSubjects[0];

            setSelectedSubjects([firstSubject]);

            setQuestionCounts((previous) => ({
                [firstSubject]:
                    previous[firstSubject] ?? DEFAULT_QUESTION_COUNT
            }));

            if (firstSubject !== "Xarici dillər") {
                setForeignLanguage("");
            }
        }
    };

    const toggleSubject = (subject) => {
        if (saving) return;

        if (selectedSubjects.includes(subject)) {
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
            showError("Maksimum 3 fənn seçə bilərsiniz.");
            return;
        }

        setSelectedSubjects((previous) => [...previous, subject]);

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
        const sections = [];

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
                return { valid: false, sections: [], total: 0 };
            }

            const endQuestion = currentQuestion + count - 1;

            if (!Number.isSafeInteger(endQuestion + 1)) {
                return { valid: false, sections: [], total: 0 };
            }

            sections.push({
                subject: finalSubject,
                startQuestion: currentQuestion,
                endQuestion
            });

            currentQuestion = endQuestion + 1;
        }

        return {
            valid: sections.length > 0,
            sections,
            total: currentQuestion - 1
        };
    }, [selectedSubjects, foreignLanguage, questionCounts]);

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
            showError("Thumbnail maksimum 5 MB ola bilər.");
            return;
        }

        setSelectedThumbnail(file);
    };

    const removeNewThumbnail = () => {
        setSelectedThumbnail(null);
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
            return "Sınağın tipi düzgün deyil.";
        }

        if (
            selectedSubjects.length < 1 ||
            selectedSubjects.length > maxSubjects
        ) {
            return isTopic
                ? "Mövzu sınağı yalnız bir fəndən ibarət olmalıdır."
                : "Ümumi sınaqda 1–3 fənn seçilməlidir.";
        }

        if (isForeignSelected && !foreignLanguage) {
            return "İngilis dili və ya Rus dilindən birini seçin.";
        }

        if (
            !structure.valid ||
            structure.sections.length !== selectedSubjects.length ||
            examSubjects.length !== selectedSubjects.length
        ) {
            return "Hər fənn üçün müsbət tam ədəd olan sual sayı daxil edin.";
        }

        for (const [key, label] of [
            ["duration", "Müddət"],
            ["attemptLimit", "Cəhd limiti"]
        ]) {
            if (formData[key] !== "") {
                const value = Number(formData[key]);

                if (!Number.isSafeInteger(value) || value < 1) {
                    return `${label} 1 və ya daha böyük tam ədəd olmalıdır.`;
                }
            }
        }

        if (
            formData.deadline !== originalDeadline &&
            formData.deadline
        ) {
            const deadline = new Date(formData.deadline).getTime();

            if (!Number.isFinite(deadline)) {
                return "Son tarix düzgün deyil.";
            }

            if (deadline <= Date.now()) {
                return "Yeni son tarix gələcəkdə olmalıdır.";
            }
        }

        if (!["public", "private"].includes(formData.visibility)) {
            return "Görünürlük seçimi düzgün deyil.";
        }

        if (!hasCurrentThumbnail && !selectedThumbnail) {
            return "Sınaq üçün thumbnail seçilməlidir.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (savingRef.current || !loaded) return;

        const validationError = validateForm();

        if (validationError) {
            showError(validationError);
            return;
        }

        const token = getToken();

        if (!token) {
            showError("Sessiya başa çatıb. Yenidən daxil olun.");
            return;
        }

        savingRef.current = true;
        setSaving(true);
        setError("");

        try {
            const requestData = new FormData();

            requestData.append("title", formData.title.trim());
            requestData.append("description", formData.description.trim());
            requestData.append("examType", formData.examType);
            requestData.append("visibility", formData.visibility);

            requestData.append(
                "subjects",
                JSON.stringify(examSubjects)
            );

            requestData.append(
                "sections",
                JSON.stringify(structure.sections)
            );

            requestData.append(
                "duration",
                formData.duration === ""
                    ? ""
                    : String(Number(formData.duration))
            );

            requestData.append(
                "attemptLimit",
                formData.attemptLimit === ""
                    ? ""
                    : String(Number(formData.attemptLimit))
            );

            // Dəyişdirilməyən tarixin saniyələri və mövcud dəyəri qorunur.
            if (formData.deadline !== originalDeadline) {
                requestData.append(
                    "deadline",
                    formData.deadline
                        ? new Date(formData.deadline).toISOString()
                        : ""
                );
            }

            if (selectedThumbnail) {
                requestData.append("thumbnail", selectedThumbnail);
            }

            const response = await axios.patch(
                `${apiUrl}/exams/${id}`,
                requestData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!mountedRef.current) return;

            await Swal.fire({
                icon: "success",
                title: "Sınaq yeniləndi",
                text:
                    response.data?.message ||
                    "Dəyişikliklər yadda saxlanıldı.",
                confirmButtonText: "Davam et",
                confirmButtonColor: "#16a34a"
            });

            if (mountedRef.current) {
                navigate("/admin/exams");
            }
        } catch (requestError) {
            if (!mountedRef.current) return;

            const message =
                requestError.response?.data?.message ||
                "Sınaq yenilənərkən xəta baş verdi.";

            setError(message);
            showError(message);
        } finally {
            savingRef.current = false;

            if (mountedRef.current) setSaving(false);
        }
    };

    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-[60vh] flex-col items-center justify-center gap-3"
            >
                <FiLoader
                    size={28}
                    className="animate-spin text-[#16a34a]"
                />

                <p className="text-sm text-slate-500">
                    Sınaq yüklənir...
                </p>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>Sınağa düzəliş et</title>
            </Helmet>

            <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl">

                    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="m-0 text-2xl font-bold text-[#14532d] sm:text-3xl">
                                    Sınağa düzəliş et
                                </h1>

                                {loaded && (
                                    <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-[#14532d]">
                                        {originalStatus === "published"
                                            ? "Yayımlanıb"
                                            : "Qaralama"}
                                    </span>
                                )}
                            </div>

                            <p className="mb-0 mt-2 text-sm leading-6 text-slate-500">
                                Sınağın tipini, məlumatlarını və sual
                                strukturunu yeniləyin.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => navigate("/admin/exams")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-solid border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50"
                        >
                            <FiArrowLeft size={17} />
                            Geri
                        </button>
                    </header>

                    {error && (
                        <div
                            role="alert"
                            className="mb-6 rounded-2xl border border-solid border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700"
                        >
                            {error}

                            {!loaded && (
                                <button
                                    type="button"
                                    onClick={() => setReloadKey((value) => value + 1)}
                                    className="mt-3 block font-semibold underline"
                                >
                                    Yenidən yoxla
                                </button>
                            )}
                        </div>
                    )}

                    {loaded && (
                        <form onSubmit={handleSubmit}>
                            <fieldset
                                disabled={saving}
                                className="m-0 min-w-0 space-y-6 border-0 p-0 disabled:opacity-70"
                            >
                                <section className={CARD_CLASS}>
                                    <SectionHeading
                                        Icon={FiBookOpen}
                                        title="Sınağın tipi"
                                        description="Ümumi və ya mövzu sınağı seçin."
                                    />

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {EXAM_TYPES.map((item) => (
                                            <label
                                                key={item.value}
                                                className={`flex cursor-pointer items-start gap-3 rounded-2xl border border-solid p-4 ${
                                                    formData.examType === item.value
                                                        ? "border-[#16a34a] bg-green-50"
                                                        : "border-slate-200 bg-white"
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="examType"
                                                    value={item.value}
                                                    checked={formData.examType === item.value}
                                                    onChange={() =>
                                                        handleExamTypeChange(item.value)
                                                    }
                                                    className="mt-1 h-4 w-4 accent-[#16a34a]"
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
                                        ))}
                                    </div>

                                    {isTopic && (
                                        <p className="mb-0 mt-4 text-sm leading-6 text-slate-500">
                                            Mövzu tipinə keçdikdə ilk seçilmiş fənn
                                            saxlanılır. Aşağıdan başqa fənn seçərək
                                            onu əvəz edə bilərsiniz.
                                        </p>
                                    )}
                                </section>

                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                    <section className={`${CARD_CLASS} lg:col-span-2`}>
                                        <SectionHeading
                                            Icon={FiFileText}
                                            title="Əsas məlumatlar"
                                            description="Sınağın adı, açıqlaması və thumbnail-i."
                                        />

                                        <div className="space-y-5">
                                            <div>
                                                <label htmlFor="edit-title" className={LABEL_CLASS}>
                                                    Sınağın adı
                                                </label>

                                                <input
                                                    id="edit-title"
                                                    name="title"
                                                    value={formData.title}
                                                    onChange={handleChange}
                                                    required
                                                    className={INPUT_CLASS}
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="edit-description" className={LABEL_CLASS}>
                                                    Açıqlama
                                                </label>

                                                <textarea
                                                    id="edit-description"
                                                    name="description"
                                                    value={formData.description}
                                                    onChange={handleChange}
                                                    rows={5}
                                                    className={`${INPUT_CLASS} resize-y`}
                                                />
                                            </div>

                                            <div>
                                                <p className={LABEL_CLASS}>Thumbnail</p>

                                                <input
                                                    ref={thumbnailInputRef}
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
                                                        className="flex min-h-52 min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50/40 px-5 py-6 text-center hover:border-[#16a34a]"
                                                    >
                                                        <FiUploadCloud
                                                            size={28}
                                                            className="mb-4 text-[#16a34a]"
                                                        />

                                                        <span className="font-semibold text-[#14532d]">
                                                            Yeni thumbnail seç
                                                        </span>

                                                        <span className="mt-2 text-xs leading-5 text-slate-500">
                                                            JPG, PNG və ya WEBP
                                                            <br />
                                                            Maksimum 5 MB
                                                        </span>

                                                        {selectedThumbnail && (
                                                            <span className="mt-3 max-w-full truncate text-xs text-slate-600">
                                                                {selectedThumbnail.name}
                                                            </span>
                                                        )}
                                                    </button>

                                                    <div className="relative h-52 overflow-hidden rounded-2xl border border-solid border-slate-200 bg-slate-50">
                                                        {shownThumbnail ? (
                                                            <>
                                                                <img
                                                                    src={shownThumbnail}
                                                                    alt={formData.title || "Sınaq thumbnail"}
                                                                    className="h-full w-full object-cover"
                                                                />

                                                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-10">
                                                                    <p className="m-0 text-xs font-medium text-white">
                                                                        {selectedThumbnail
                                                                            ? "Yeni thumbnail"
                                                                            : "Hazırkı thumbnail"}
                                                                    </p>
                                                                </div>

                                                                {selectedThumbnail && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={removeNewThumbnail}
                                                                        aria-label="Yeni thumbnail seçimini ləğv et"
                                                                        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm"
                                                                    >
                                                                        <FiX size={18} />
                                                                    </button>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
                                                                <FiImage size={28} />
                                                                <span className="text-sm">
                                                                    Şəkil göstərilmir
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <p className="mb-0 mt-3 text-xs leading-5 text-slate-500">
                                                    Yeni şəkil seçməsəniz, hazırkı
                                                    thumbnail saxlanılacaq.
                                                </p>
                                            </div>
                                        </div>
                                    </section>

                                    <section className={CARD_CLASS}>
                                        <SectionHeading
                                            Icon={FiSettings}
                                            title="Sınaq parametrləri"
                                            description="Vaxt, cəhd və görünürlük."
                                        />

                                        <div className="space-y-5">
                                            <div>
                                                <label htmlFor="edit-duration" className={LABEL_CLASS}>
                                                    Müddət — dəqiqə
                                                </label>

                                                <input
                                                    id="edit-duration"
                                                    type="number"
                                                    name="duration"
                                                    min="1"
                                                    step="1"
                                                    value={formData.duration}
                                                    onChange={handleChange}
                                                    placeholder="Təyin edilməyib"
                                                    className={INPUT_CLASS}
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="edit-attempts" className={LABEL_CLASS}>
                                                    Cəhd limiti
                                                </label>

                                                <input
                                                    id="edit-attempts"
                                                    type="number"
                                                    name="attemptLimit"
                                                    min="1"
                                                    step="1"
                                                    value={formData.attemptLimit}
                                                    onChange={handleChange}
                                                    placeholder="Təyin edilməyib"
                                                    className={INPUT_CLASS}
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="edit-deadline" className={LABEL_CLASS}>
                                                    Son tarix
                                                </label>

                                                <input
                                                    id="edit-deadline"
                                                    type="datetime-local"
                                                    name="deadline"
                                                    value={formData.deadline}
                                                    onChange={handleChange}
                                                    className={INPUT_CLASS}
                                                />

                                                <p className="mb-0 mt-2 text-xs leading-5 text-slate-400">
                                                    Cihazınızın yerli vaxtı ilə
                                                    göstərilir. Boş saxlasanız,
                                                    son tarix silinəcək.
                                                </p>
                                            </div>

                                            <div>
                                                <label htmlFor="edit-visibility" className={LABEL_CLASS}>
                                                    Görünürlük
                                                </label>

                                                <select
                                                    id="edit-visibility"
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

                                        <div className="mb-5 flex items-start gap-2">
                                            <span className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-[#14532d]">
                                                {selectedSubjects.length}/{maxSubjects} fənn
                                            </span>

                                            <span className="rounded-xl bg-[#14532d] px-3 py-2 text-xs font-semibold text-white">
                                                {structure.valid ? structure.total : "—"} sual
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        {SUBJECTS.map((subject) => {
                                            const active =
                                                selectedSubjects.includes(subject);

                                            const disabled =
                                                !isTopic &&
                                                !active &&
                                                selectedSubjects.length >= 3;

                                            return (
                                                <button
                                                    key={subject}
                                                    type="button"
                                                    aria-pressed={active}
                                                    disabled={disabled}
                                                    onClick={() => toggleSubject(subject)}
                                                    className={`flex items-center justify-between gap-3 rounded-2xl border border-solid p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                        active
                                                            ? "border-[#16a34a] bg-[#16a34a] text-white"
                                                            : "border-slate-200 bg-white text-slate-700 hover:border-green-300"
                                                    }`}
                                                >
                                                    <span className="text-sm font-semibold">
                                                        {subject}
                                                    </span>

                                                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-solid ${
                                                        active
                                                            ? "border-white bg-white text-[#16a34a]"
                                                            : "border-slate-300"
                                                    }`}>
                                                        {active && <FiCheck size={14} />}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {isForeignSelected && (
                                        <div className="mt-5 rounded-2xl bg-green-50/60 p-4">
                                            <h3 className="m-0 text-base font-bold text-[#14532d]">
                                                Xarici dil
                                            </h3>

                                            <p className="mb-4 mt-1 text-sm text-slate-500">
                                                Yalnız bir dil seçilə bilər.
                                            </p>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                {FOREIGN_LANGUAGES.map((language) => (
                                                    <label
                                                        key={language}
                                                        className={`flex cursor-pointer items-center gap-3 rounded-xl border border-solid bg-white p-4 ${
                                                            foreignLanguage === language
                                                                ? "border-[#16a34a]"
                                                                : "border-slate-200"
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="foreignLanguage"
                                                            value={language}
                                                            checked={foreignLanguage === language}
                                                            onChange={() => setForeignLanguage(language)}
                                                            className="h-4 w-4 accent-[#16a34a]"
                                                        />

                                                        <span className="text-sm font-semibold text-[#14532d]">
                                                            {language}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {selectedSubjects.length > 0 && (
                                        <>
                                            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                                {selectedSubjects.map((subject, index) => (
                                                    <div
                                                        key={subject}
                                                        className="rounded-2xl border border-solid border-slate-200 p-4"
                                                    >
                                                        <label
                                                            htmlFor={`edit-count-${index}`}
                                                            className={LABEL_CLASS}
                                                        >
                                                            {getDisplaySubject(subject)} — sual sayı
                                                        </label>

                                                        <input
                                                            id={`edit-count-${index}`}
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
                                                            className={INPUT_CLASS}
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-5 rounded-2xl bg-green-50/70 p-4">
                                                {structure.valid ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        {structure.sections.map((section) => (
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
                                                    <p className="m-0 text-sm text-slate-500">
                                                        Fənn və sual sayı seçimlərini tamamlayın.
                                                    </p>
                                                )}

                                                <div className="mt-4 flex items-center justify-between gap-3">
                                                    <span className="text-sm text-slate-500">
                                                        Ümumi sual sayı
                                                    </span>

                                                    <span className="text-lg font-bold text-[#14532d]">
                                                        {structure.valid ? structure.total : "—"}
                                                    </span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </section>

                                {originalStatus === "published" && (
                                    <div className="flex gap-3 rounded-2xl border border-solid border-amber-200 bg-amber-50 p-4 text-amber-900">
                                        <FiAlertTriangle
                                            size={20}
                                            className="mt-0.5 shrink-0"
                                        />

                                        <div>
                                            <p className="m-0 font-semibold">
                                                Yayımlanmış sınaq
                                            </p>

                                            <p className="mb-0 mt-1 text-sm leading-6">
                                                Tip, fənlər, sual strukturu, müddət,
                                                son tarix, cəhd limiti və ya görünürlük
                                                dəyişdikdə sınaq yenidən qaralama
                                                vəziyyətinə keçiriləcək.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/admin/exams")}
                                        className="rounded-xl border border-solid border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700"
                                    >
                                        Ləğv et
                                    </button>

                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center gap-2 rounded-xl border-0 bg-[#16a34a] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#14532d]"
                                    >
                                        {saving ? (
                                            <FiLoader size={17} className="animate-spin" />
                                        ) : (
                                            <FiSave size={17} />
                                        )}

                                        {saving
                                            ? "Yadda saxlanılır..."
                                            : "Dəyişiklikləri yadda saxla"}
                                    </button>
                                </div>
                            </fieldset>
                        </form>
                    )}
                </div>
            </main>
        </>
    );
}