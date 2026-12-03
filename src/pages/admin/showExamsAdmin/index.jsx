import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { useNavigate } from "react-router-dom";

import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter
} from "@coreui/react";

import {
    FiBookOpen,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiFilter,
    FiGlobe,
    FiLoader,
    FiLock,
    FiPause,
    FiEdit2,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiTrash2,
    FiX
} from "react-icons/fi";

import { FaThumbtack } from "react-icons/fa";

import {
    getAdminExams,
    updateExamPin,
    setExamPublished,
    deleteAdminExam
} from "../../../services/base.js";


const DATE_FORMATTER = new Intl.DateTimeFormat("az-AZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Baku"
});

const INPUT_CLASS =
    "h-11 w-full min-w-0 rounded-xl border border-solid " +
    "border-gray-200 bg-white px-3 text-sm text-gray-700 " +
    "outline-none focus:border-[#16a34a] " +
    "focus:ring-2 focus:ring-[#86efac]/40";

const ACTION_CLASS =
    "inline-flex min-h-10 items-center justify-center gap-1.5 " +
    "rounded-xl border border-solid px-2.5 py-2 " +
    "text-xs font-semibold transition-colors " +
    "focus-visible:outline-none focus-visible:ring-2 " +
    "focus-visible:ring-[#86efac] " +
    "disabled:cursor-not-allowed disabled:opacity-50";


const isPinnedExam = (exam) =>
    typeof exam.isPinned === "boolean"
        ? exam.isPinned
        : exam.pinSlot === 1 || exam.pinSlot === 2;


const normalizeSearch = (value) =>
    String(value || "")
        .normalize("NFC")
        .toLocaleLowerCase("az-AZ")
        .trim();


const formatDate = (value) => {
    if (!value) return "Yoxdur";

    const date = new Date(value);

    return Number.isFinite(date.getTime())
        ? DATE_FORMATTER.format(date)
        : "Göstərilməyib";
};


const getQuestionCount = (exam) => {
    if (!Array.isArray(exam.sections)) return 0;

    return exam.sections.reduce((total, section) => {
        const start = Number(section?.startQuestion);
        const end = Number(section?.endQuestion);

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
};


const getDeadlineState = (exam, now) => {
    if (!exam.deadline) {
        return {
            text: "Son tarix yoxdur",
            color: "text-gray-500"
        };
    }

    const timestamp = new Date(exam.deadline).getTime();

    if (!Number.isFinite(timestamp)) {
        return {
            text: "Tarix düzgün deyil",
            color: "text-gray-500"
        };
    }

    const remaining = timestamp - now;

    if (remaining <= 0) {
        return {
            text: "Müddət bitib",
            color: "text-red-600"
        };
    }

    const days = Math.ceil(remaining / 86400000);

    return {
        text: days <= 1
            ? "Son 24 saat"
            : `${days} gün qalıb`,

        color: days <= 1
            ? "text-amber-700"
            : "text-[#16a34a]"
    };
};


const ExamThumbnail = ({ exam }) => {
    const [failedUrl, setFailedUrl] = useState(null);

    const showImage =
        exam.thumbnailUrl &&
        exam.thumbnailUrl !== failedUrl;

    return (
        <div className="relative h-40 overflow-hidden bg-green-50 sm:h-44">
            {showImage ? (
                <img
                    src={exam.thumbnailUrl}
                    alt={exam.title || "Sınaq"}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailedUrl(exam.thumbnailUrl)}
                    className="h-full w-full object-cover object-center"
                />
            ) : (
                <div className="flex h-full items-center justify-center">
                    <FiBookOpen
                        size={36}
                        className="text-[#16a34a]"
                        aria-hidden="true"
                    />
                </div>
            )}

            <div className="absolute inset-x-3 top-3 flex flex-wrap items-center gap-2">
                <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                        exam.status === "published"
                            ? "bg-green-50 text-[#14532d]"
                            : "bg-amber-50 text-amber-800"
                    }`}
                >
                    {exam.status === "published"
                        ? "Yayımlanmış"
                        : "Qaralama"}
                </span>

                {isPinnedExam(exam) && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                        <FaThumbtack size={10} aria-hidden="true" />
                        Pin edilib
                    </span>
                )}
            </div>
        </div>
    );
};


export default function AdminExams() {
    const navigate = useNavigate();

    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [deleteError, setDeleteError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [visibilityFilter, setVisibilityFilter] = useState("all");
    const [pinFilter, setPinFilter] = useState("all");

    const [deleteModal, setDeleteModal] = useState(null);
    const [now, setNow] = useState(Date.now());

    const actionLockRef = useRef(false);
    const mountedRef = useRef(false);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        const updateTime = () => setNow(Date.now());

        const interval = window.setInterval(updateTime, 30000);

        window.addEventListener("focus", updateTime);

        return () => {
            window.clearInterval(interval);
            window.removeEventListener("focus", updateTime);
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        const loadExams = async () => {
            setLoading(true);
            setError("");

            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login", { replace: true });
                    return;
                }

                const data = await getAdminExams(token);

                if (cancelled) return;

                if (!Array.isArray(data?.exams)) {
                    throw new Error(
                        "Serverdən sınaq siyahısı alınmadı."
                    );
                }

                setExams(data.exams);
                setNow(Date.now());
            } catch (requestError) {
                if (cancelled) return;

                if (requestError.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login", { replace: true });
                    return;
                }

                setExams([]);

                setError(
                    requestError.response?.data?.message ||
                    requestError.message ||
                    "Sınaqlar yüklənərkən xəta baş verdi."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadExams();

        return () => {
            cancelled = true;
        };
    }, [navigate, reloadKey]);

    const fetchExams = () => {
        if (actionLockRef.current || loading) return;

        setSuccess("");
        setReloadKey((value) => value + 1);
    };

    const getAuthToken = () => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return null;
        }

        return token;
    };

    const handleActionError = (
        requestError,
        fallback,
        deleting = false
    ) => {
        if (!mountedRef.current) return;

        if (requestError.response?.status === 401) {
            localStorage.removeItem("token");
            navigate("/login", { replace: true });
            return;
        }

        const message =
            requestError.response?.data?.message ||
            requestError.message ||
            fallback;

        if (deleting) {
            setDeleteError(message);
        } else {
            setError(message);
        }
    };

    const beginAction = (key) => {
        if (actionLockRef.current || loading) return false;

        actionLockRef.current = true;

        setActionLoading(key);
        setError("");
        setSuccess("");
        setDeleteError("");

        return true;
    };

    const endAction = () => {
        actionLockRef.current = false;

        if (mountedRef.current) {
            setActionLoading(null);
        }
    };

    const handlePinToggle = async (exam) => {
        if (!beginAction(`pin-${exam._id}`)) return;

        try {
            const token = getAuthToken();

            if (!token) return;

            const data = await updateExamPin(
                exam._id,
                !isPinnedExam(exam),
                token
            );

            if (!mountedRef.current) return;

            const updated = data?.exam;

            if (
                !updated ||
                typeof updated.isPinned !== "boolean"
            ) {
                throw new Error(
                    "Pin məlumatı alınmadı. Siyahını yeniləyin."
                );
            }

            setExams((previous) =>
                previous.map((item) =>
                    item._id === exam._id
                        ? {
                            ...item,
                            isPinned: updated.isPinned,
                            pinSlot: updated.pinSlot ?? null
                        }
                        : item
                )
            );

            setSuccess(
                data.message ||
                (
                    updated.isPinned
                        ? "Sınaq pin edildi."
                        : "Sınağın pini götürüldü."
                )
            );
        } catch (requestError) {
            handleActionError(
                requestError,
                "Pin seçimi dəyişdirilə bilmədi."
            );
        } finally {
            endAction();
        }
    };

    const handlePublishToggle = async (exam) => {
        const isPublished = exam.status === "published";
        const action = isPublished ? "unpublish" : "publish";

        if (!beginAction(`${action}-${exam._id}`)) return;

        try {
            const token = getAuthToken();

            if (!token) return;

            const data = await setExamPublished(
                exam._id,
                !isPublished,
                token
            );

            if (!mountedRef.current) return;

            const updated = data?.exam;

            setExams((previous) =>
                previous.map((item) =>
                    item._id === exam._id
                        ? {
                            ...item,
                            ...(updated || {}),
                            status:
                                updated?.status ||
                                (isPublished ? "draft" : "published")
                        }
                        : item
                )
            );

            setSuccess(
                data?.message ||
                (
                    isPublished
                        ? "Sınaq yayımdan çıxarıldı."
                        : "Sınaq uğurla yayımlandı."
                )
            );
        } catch (requestError) {
            handleActionError(
                requestError,
                "Yayımlama statusu dəyişdirilə bilmədi."
            );
        } finally {
            endAction();
        }
    };

    const handleDelete = async () => {
        if (!deleteModal) return;

        const examId = deleteModal._id;

        if (!beginAction(`delete-${examId}`)) return;

        try {
            const token = getAuthToken();

            if (!token) return;

            await deleteAdminExam(examId, token);

            if (!mountedRef.current) return;

            setExams((previous) =>
                previous.filter((exam) => exam._id !== examId)
            );

            setDeleteModal(null);
            setSuccess("Sınaq uğurla silindi.");
        } catch (requestError) {
            handleActionError(
                requestError,
                "Sınaq silinərkən xəta baş verdi.",
                true
            );
        } finally {
            endAction();
        }
    };

    const closeDeleteModal = () => {
        if (actionLockRef.current) return;

        setDeleteModal(null);
        setDeleteError("");
    };

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setVisibilityFilter("all");
        setPinFilter("all");
    };

    const hasFilters =
        search.trim() !== "" ||
        statusFilter !== "all" ||
        visibilityFilter !== "all" ||
        pinFilter !== "all";

    const filteredExams = useMemo(() => {
        const words = normalizeSearch(search)
            .split(/\s+/)
            .filter(Boolean);

        return exams.filter((exam) => {
            const searchable = normalizeSearch([
                exam.title,
                exam.description,
                ...(Array.isArray(exam.subjects) ? exam.subjects : [])
            ].filter(Boolean).join(" "));

            if (!words.every((word) => searchable.includes(word))) {
                return false;
            }

            if (
                statusFilter !== "all" &&
                exam.status !== statusFilter
            ) {
                return false;
            }

            if (
                visibilityFilter !== "all" &&
                (exam.visibility || "public") !== visibilityFilter
            ) {
                return false;
            }

            if (pinFilter === "pinned" && !isPinnedExam(exam)) {
                return false;
            }

            if (pinFilter === "unpinned" && isPinnedExam(exam)) {
                return false;
            }

            return true;
        });
    }, [
        exams,
        search,
        statusFilter,
        visibilityFilter,
        pinFilter
    ]);

    const stats = useMemo(() => ({
        total: exams.length,

        published: exams.filter(
            (exam) => exam.status === "published"
        ).length,

        draft: exams.filter(
            (exam) => exam.status === "draft"
        ).length,

        publicExams: exams.filter(
            (exam) => (exam.visibility || "public") === "public"
        ).length,

        privateExams: exams.filter(
            (exam) => exam.visibility === "private"
        ).length,

        pinned: exams.filter(isPinnedExam).length
    }), [exams]);

    const statisticCards = [
        {
            label: "Bütün sınaqlar",
            value: stats.total,
            Icon: FiFileText
        },
        {
            label: "Yayımlanmış",
            value: stats.published,
            Icon: FiCheckCircle
        },
        {
            label: "Qaralama",
            value: stats.draft,
            Icon: FiEdit2
        },
        {
            label: "Public",
            value: stats.publicExams,
            Icon: FiGlobe
        },
        {
            label: "Private",
            value: stats.privateExams,
            Icon: FiLock
        },
        {
            label: "Sabitlənib",
            value: `${stats.pinned}/2`,
            Icon: FaThumbtack
        }
    ];

    const busy = actionLoading !== null;

    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-[70vh] flex-col items-center justify-center gap-3"
            >
                <FiLoader
                    size={28}
                    className="animate-spin text-[#16a34a]"
                    aria-hidden="true"
                />

                <p className="m-0 text-sm text-gray-500">
                    Sınaqlar yüklənir...
                </p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#f7faf8] p-4 md:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">

                {/* Başlıq */}
                <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="m-0 text-2xl font-bold text-[#14532d] md:text-3xl">
                            Sınaqlar
                        </h1>

                        <p className="mb-0 mt-1 text-sm text-gray-500">
                            Sınaqları idarə et və seçilənləri önə çıxar.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={fetchExams}
                            aria-label="Siyahını yenilə"
                            className={`${ACTION_CLASS} min-h-11 border-green-100 bg-white text-[#14532d] hover:bg-green-50`}
                        >
                            <FiRefreshCw size={16} />
                            Yenilə
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => navigate("/admin/create-exam")}
                            className={`${ACTION_CLASS} min-h-11 border-[#16a34a] bg-[#16a34a] text-white hover:bg-[#14532d]`}
                        >
                            <FiPlus size={17} />
                            Yeni sınaq
                        </button>
                    </div>
                </header>

                {/* Xəta */}
                {error && (
                    <div
                        role="alert"
                        className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-solid border-red-100 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <span className="min-w-0 leading-6">
                            {error}
                        </span>

                        <button
                            type="button"
                            aria-label="Xəta bildirişini bağla"
                            onClick={() => setError("")}
                            className="shrink-0 rounded-md border-0 bg-transparent p-1 text-red-700"
                        >
                            <FiX size={17} />
                        </button>
                    </div>
                )}

                {/* Uğurlu əməliyyat */}
                {success && (
                    <div
                        role="status"
                        className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-solid border-green-100 bg-green-50 p-4 text-sm text-[#14532d]"
                    >
                        <span className="min-w-0 leading-6">
                            {success}
                        </span>

                        <button
                            type="button"
                            aria-label="Bildirişi bağla"
                            onClick={() => setSuccess("")}
                            className="shrink-0 rounded-md border-0 bg-transparent p-1 text-[#14532d]"
                        >
                            <FiX size={17} />
                        </button>
                    </div>
                )}

                {/* Statistika */}
                <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
                    {statisticCards.map(({ label, value, Icon }) => (
                        <div
                            key={label}
                            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-solid border-green-100 bg-white p-3"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <Icon
                                    size={15}
                                    className="shrink-0 text-[#16a34a]"
                                    aria-hidden="true"
                                />

                                <span className="text-xs leading-4 text-gray-500">
                                    {label}
                                </span>
                            </div>

                            <span className="shrink-0 text-lg font-semibold text-[#14532d] tabular-nums">
                                {value}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Pin məlumatı */}
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-solid border-green-100 bg-[#86efac]/15 px-4 py-3">
                    <FaThumbtack
                        size={14}
                        className="mt-1 shrink-0 text-[#16a34a]"
                        aria-hidden="true"
                    />

                    <p className="m-0 text-xs leading-5 text-[#14532d]">
                        Maksimum 2 sınaq pin edilə bilər.
                        Yer doludursa, əvvəlcə digər sınağın pinini götürün.
                        Qaralama və son tarixi keçmiş sınaqların pini də yer tutur.
                    </p>
                </div>

                {/* Filtrlər */}
                <section
                    aria-label="Sınaq filtrləri"
                    className="mb-5 rounded-2xl border border-solid border-green-100 bg-white p-4"
                >
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 className="m-0 inline-flex items-center gap-2 text-sm font-semibold text-[#14532d]">
                            <FiFilter size={15} />
                            Axtarış və filtrlər
                        </h2>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex items-center gap-1 border-0 bg-transparent text-xs font-medium text-gray-500"
                            >
                                <FiX size={13} />
                                Təmizlə
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="relative">
                            <FiSearch
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                aria-hidden="true"
                            />

                            <input
                                type="search"
                                aria-label="Sınaq axtar"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Sınaq adı və ya fənn..."
                                className={`${INPUT_CLASS} pl-10`}
                            />
                        </div>

                        <select
                            aria-label="Yayımlanma statusu"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            className={INPUT_CLASS}
                        >
                            <option value="all">Bütün statuslar</option>
                            <option value="published">Yayımlanmış</option>
                            <option value="draft">Qaralama</option>
                        </select>

                        <select
                            aria-label="Görünürlük"
                            value={visibilityFilter}
                            onChange={(event) =>
                                setVisibilityFilter(event.target.value)
                            }
                            className={INPUT_CLASS}
                        >
                            <option value="all">Bütün görünürlüklər</option>
                            <option value="public">Public</option>
                            <option value="private">Private</option>
                        </select>

                        <select
                            aria-label="Pin vəziyyəti"
                            value={pinFilter}
                            onChange={(event) =>
                                setPinFilter(event.target.value)
                            }
                            className={INPUT_CLASS}
                        >
                            <option value="all">Bütün pin seçimləri</option>
                            <option value="pinned">Sabitlənənlər</option>
                            <option value="unpinned">Sabitlənməyənlər</option>
                        </select>
                    </div>
                </section>

                <p
                    aria-live="polite"
                    className="mb-4 text-xs text-gray-500"
                >
                    {filteredExams.length} sınaq göstərilir
                </p>

                {/* Boş siyahı */}
                {filteredExams.length === 0 && !error && (
                    <div className="rounded-2xl border border-solid border-green-100 bg-white px-5 py-12 text-center">
                        <FiBookOpen
                            size={32}
                            className="mx-auto mb-3 text-[#16a34a]"
                            aria-hidden="true"
                        />

                        <h2 className="m-0 text-lg font-semibold text-[#14532d]">
                            {exams.length === 0
                                ? "Hələ sınaq yaradılmayıb"
                                : "Uyğun sınaq tapılmadı"}
                        </h2>

                        <p className="mb-0 mt-2 text-sm text-gray-500">
                            {exams.length === 0
                                ? "Yeni sınaq düyməsi ilə ilk sınağı yaradın."
                                : "Axtarış və ya filtr seçimlərini dəyişin."}
                        </p>
                    </div>
                )}

                {/* Sınaqlar */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {filteredExams.map((exam) => {
                        const isPublished = exam.status === "published";
                        const isPrivate = exam.visibility === "private";
                        const pinned = isPinnedExam(exam);

                        const deadlineState = getDeadlineState(exam, now);
                        const questionCount = getQuestionCount(exam);

                        const pinLoading =
                            actionLoading === `pin-${exam._id}`;

                        const publishLoading =
                            actionLoading === `publish-${exam._id}` ||
                            actionLoading === `unpublish-${exam._id}`;

                        const deleteLoading =
                            actionLoading === `delete-${exam._id}`;

                        const subjects = Array.isArray(exam.subjects)
                            ? exam.subjects
                            : [];

                        return (
                            <article
                                key={exam._id}
                                className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border border-solid bg-white shadow-sm ${
                                    pinned
                                        ? "border-[#86efac]"
                                        : "border-green-100"
                                }`}
                            >
                                <ExamThumbnail exam={exam} />

                                <div className="flex flex-1 flex-col p-4 sm:p-5">
                                    <div className="mb-2 flex flex-wrap items-center gap-2">
                                        <span className="rounded-md bg-green-50 px-2 py-1 text-[10px] font-semibold text-[#14532d]">
                                            {exam.examType === "topic"
                                                ? "Mövzu sınağı"
                                                : "Ümumi sınaq"}
                                        </span>

                                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                                            {isPrivate ? (
                                                <FiLock size={12} />
                                            ) : (
                                                <FiGlobe size={12} />
                                            )}

                                            {isPrivate ? "Private" : "Public"}
                                        </span>
                                    </div>

                                    <h2
                                        title={exam.title}
                                        className="m-0 text-lg font-bold leading-6 text-[#14532d]"
                                    >
                                        <span className="line-clamp-2 [overflow-wrap:anywhere]">
                                            {exam.title || "Adsız sınaq"}
                                        </span>
                                    </h2>

                                    {exam.description && (
                                        <p className="mb-0 mt-2 line-clamp-2 text-xs leading-5 text-gray-500 [overflow-wrap:anywhere]">
                                            {exam.description}
                                        </p>
                                    )}

                                    <p className="mb-0 mt-2 text-[11px] leading-5 text-gray-500">
                                        {isPrivate
                                            ? "Yalnız təsdiqlənmiş və aktiv tələbələr üçün."
                                            : "Aktiv tələbələr üçün açıqdır."}
                                    </p>

                                    {subjects.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {subjects.map((subject, index) => (
                                                <span
                                                    key={`${subject}-${index}`}
                                                    className="rounded-lg bg-gray-50 px-2 py-1 text-[11px] font-medium text-gray-600"
                                                >
                                                    {subject}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="mt-4 grid grid-cols-2 gap-2">
                                        <div className="flex items-center gap-2 rounded-xl bg-[#f7faf8] p-3">
                                            <FiFileText
                                                size={16}
                                                className="shrink-0 text-[#16a34a]"
                                            />

                                            <span className="text-xs text-gray-500">
                                                Suallar
                                            </span>

                                            <strong className="ml-auto text-sm text-[#14532d]">
                                                {questionCount}
                                            </strong>
                                        </div>

                                        <div className="flex items-center gap-2 rounded-xl bg-[#f7faf8] p-3">
                                            <FiClock
                                                size={16}
                                                className="shrink-0 text-[#16a34a]"
                                            />

                                            <span className="text-xs text-gray-500">
                                                Müddət
                                            </span>

                                            <strong className="ml-auto text-xs text-[#14532d]">
                                                {Number(exam.duration) > 0
                                                    ? `${exam.duration} dəq.`
                                                    : "Yoxdur"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-solid border-gray-100 p-3">
                                        <div className="flex items-start gap-2">
                                            <FiCalendar
                                                size={15}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />

                                            <div>
                                                <p className="m-0 text-[10px] text-gray-500">
                                                    Son tarix
                                                </p>

                                                <p className="mb-0 mt-0.5 text-xs font-semibold text-gray-700">
                                                    {formatDate(exam.deadline)}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`text-[11px] font-medium ${deadlineState.color}`}
                                        >
                                            {deadlineState.text}
                                        </span>
                                    </div>

                                    <div className="mt-auto pt-4">

                                        {/* Pin */}
                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <span className="text-xs text-gray-500">
                                                {pinned
                                                    ? "Önə çıxarılan sınaq"
                                                    : "Sınağı önə çıxar"}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                aria-pressed={pinned}
                                                aria-busy={pinLoading}
                                                onClick={() => handlePinToggle(exam)}
                                                className={`${ACTION_CLASS} ${
                                                    pinned
                                                        ? "border-green-200 bg-[#86efac]/30 text-[#14532d] hover:bg-green-100"
                                                        : "border-gray-200 bg-white text-gray-600 hover:bg-green-50"
                                                }`}
                                            >
                                                {pinLoading ? (
                                                    <FiLoader
                                                        size={14}
                                                        className="animate-spin"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <FaThumbtack
                                                        size={12}
                                                        aria-hidden="true"
                                                        className={
                                                            pinned
                                                                ? "text-[#16a34a]"
                                                                : "rotate-45"
                                                        }
                                                    />
                                                )}

                                                {pinned ? "Pini götür" : "Pin et"}
                                            </button>
                                        </div>

                                        {/* Əməliyyatlar */}
                                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/exams/${exam._id}/questions`
                                                    )
                                                }
                                                className={`${ACTION_CLASS} border-gray-200 bg-white text-gray-700 hover:bg-gray-50`}
                                            >
                                                <FiFileText size={14} />
                                                Suallar
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/exams/${exam._id}/edit`
                                                    )
                                                }
                                                className={`${ACTION_CLASS} border-gray-200 bg-white text-gray-700 hover:bg-gray-50`}
                                            >
                                                <FiEdit2 size={14} />
                                                Redaktə
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                aria-busy={publishLoading}
                                                onClick={() =>
                                                    handlePublishToggle(exam)
                                                }
                                                className={`${ACTION_CLASS} ${
                                                    isPublished
                                                        ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                                        : "border-green-200 bg-green-50 text-[#14532d] hover:bg-green-100"
                                                }`}
                                            >
                                                {publishLoading ? (
                                                    <FiLoader
                                                        size={14}
                                                        className="animate-spin"
                                                    />
                                                ) : isPublished ? (
                                                    <FiPause size={14} />
                                                ) : (
                                                    <FiCheckCircle size={14} />
                                                )}

                                                {isPublished
                                                    ? "Dayandır"
                                                    : "Yayımla"}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() => {
                                                    setDeleteError("");
                                                    setDeleteModal(exam);
                                                }}
                                                className={`${ACTION_CLASS} border-red-100 bg-red-50 text-red-600 hover:bg-red-100`}
                                            >
                                                {deleteLoading ? (
                                                    <FiLoader
                                                        size={14}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <FiTrash2 size={14} />
                                                )}

                                                Sil
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Silmə təsdiqi */}
                <CModal
                    visible={Boolean(deleteModal)}
                    onClose={closeDeleteModal}
                    alignment="center"
                    backdrop={busy ? "static" : true}
                    keyboard={!busy}
                    aria-labelledby="delete-exam-title"
                >
                    <CModalHeader closeButton={!busy}>
                        <CModalTitle id="delete-exam-title">
                            Sınağı silmək istəyirsiniz?
                        </CModalTitle>
                    </CModalHeader>

                    <CModalBody>
                        <p className="m-0 text-sm leading-6 text-gray-600">
                            <strong className="text-gray-900">
                                {deleteModal?.title}
                            </strong>
                            {" "}adlı sınaq və ona aid suallar silinəcək.
                            Bu əməliyyat geri qaytarıla bilməz.
                        </p>

                        {deleteError && (
                            <p
                                role="alert"
                                className="mb-0 mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                            >
                                {deleteError}
                            </p>
                        )}
                    </CModalBody>

                    <CModalFooter>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={closeDeleteModal}
                            className={`${ACTION_CLASS} border-gray-200 bg-white text-gray-700`}
                        >
                            Ləğv et
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={handleDelete}
                            className={`${ACTION_CLASS} border-red-600 bg-red-600 text-white hover:bg-red-700`}
                        >
                            {busy ? (
                                <FiLoader
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : (
                                <FiTrash2 size={15} />
                            )}

                            {busy ? "Silinir..." : "Bəli, sil"}
                        </button>
                    </CModalFooter>
                </CModal>
            </div>
        </main>
    );
}