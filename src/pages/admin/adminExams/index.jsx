import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
    FiSave,
    FiSearch,
    FiChevronLeft,
    FiChevronRight,
} from "react-icons/fi";
import { getAdminExams, reorderExams } from "../../../services/base.js";
const idsOf = (rows) => rows.map((row) => String(row._id));
const sameOrder = (a, b) =>
    a.length === b.length && a.every((id, index) => id === b[index]);
const compareOrder = (a, b) => {
    const rank = (row) =>
        Number.isSafeInteger(row.order) && row.order >= 0 ? row.order : 0;
    return (
        rank(a) - rank(b) ||
        (new Date(b.createdAt).getTime() || 0) -
            (new Date(a.createdAt).getTime() || 0) ||
        String(a._id).localeCompare(String(b._id))
    );
};
const PAGE_SIZE = 20;
const fieldClass =
    "h-10 w-full min-w-0 rounded-xl border border-green-100 bg-white px-3 text-sm text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:opacity-50";
const normalize = (value) =>
    String(value ?? "")
        .normalize("NFC")
        .toLocaleLowerCase("az-AZ")
        .trim();
const subjectsOf = (exam) =>
    Array.isArray(exam.subjects)
        ? exam.subjects.filter((value) => typeof value === "string")
        : [];
const matchesFilters = (exam, search, type, subject) => {
    if (type !== "all" && (exam.examType ?? "general") !== type) return false;
    if (subject !== "all" && !subjectsOf(exam).includes(subject)) return false;
    const text = normalize([exam.title, ...subjectsOf(exam)].join(" "));
    return normalize(search)
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => text.includes(word));
};
const moveToPosition = (rows, id, position) => {
    if (!Number.isInteger(position) || position < 1 || position > rows.length)
        return rows;
    const from = rows.findIndex((row) => String(row._id) === id);
    if (from < 0 || from === position - 1) return rows;
    const next = [...rows];
    const [exam] = next.splice(from, 1);
    next.splice(position - 1, 0, exam);
    return next;
};

function OrderRow({ exam, position, total, disabled, onMove }) {
    const [target, setTarget] = useState("");
    const [error, setError] = useState("");
    const id = String(exam._id);
    const submit = (event) => {
        event.preventDefault();
        if (disabled) return;
        const value = Number(target);
        if (
            !/^\d+$/.test(target) ||
            !Number.isSafeInteger(value) ||
            value < 1 ||
            value > total
        ) {
            setError(`1–${total} arası sıra nömrəsi daxil edin.`);
            return;
        }
        onMove(id, value);
        setTarget("");
        setError("");
    };
    return (
        <li className="rounded-xl border border-green-100 bg-white p-3">
            <div className="flex flex-wrap items-center gap-3">
                <span
                    title="Bütün siyahıdakı sıra"
                    className="flex h-9 min-w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 px-2 text-xs font-semibold tabular-nums text-[#14532d]"
                >
                    {position}
                </span>
                <div className="min-w-0 flex-1">
                    <p
                        title={exam.title}
                        className="m-0 truncate text-sm font-semibold text-[#14532d]"
                    >
                        {exam.title || "Adsız sınaq"}
                    </p>
                    <p className="mb-0 mt-1 text-[11px] text-gray-500">
                        {(exam.examType ?? "general") === "topic"
                            ? "Mövzu"
                            : "Ümumi"}{" "}
                        · {subjectsOf(exam).join(", ") || "Fənn göstərilməyib"}{" "}
                        ·{" "}
                        {exam.status === "published"
                            ? "Yayımlanıb"
                            : "Qaralama"}
                        {[1, 2].includes(exam.pinSlot) ? " · Pin edilib" : ""}
                    </p>
                </div>
                <form
                    onSubmit={submit}
                    className="flex w-full items-center justify-end gap-2 sm:w-auto"
                >
                    <label
                        htmlFor={`position-${id}`}
                        className="shrink-0 text-xs text-gray-500"
                    >
                        Yeni sıra
                    </label>
                    <input
                        id={`position-${id}`}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]+"
                        required
                        value={target}
                        disabled={disabled}
                        placeholder={`1–${total}`}
                        autoComplete="off"
                        aria-label={`${exam.title || "Sınaq"}: yeni sıra`}
                        aria-invalid={!!error}
                        aria-describedby={
                            error ? `position-error-${id}` : undefined
                        }
                        onChange={(event) => {
                            setTarget(
                                event.target.value.replace(/[^0-9]/g, ""),
                            );
                            setError("");
                        }}
                        className={`${fieldClass} max-w-24 text-center tabular-nums`}
                    />
                    <button
                        type="submit"
                        disabled={disabled || !target}
                        className="h-10 rounded-xl border border-green-200 bg-green-50 px-3 text-xs font-semibold text-[#14532d] hover:bg-green-100 disabled:opacity-40"
                    >
                        Daşı
                    </button>
                </form>
            </div>
            {error && (
                <p
                    id={`position-error-${id}`}
                    role="alert"
                    className="mb-0 mt-2 text-xs text-red-600"
                >
                    {error}
                </p>
            )}
        </li>
    );
}
export default function AdminExamOrder() {
    const navigate = useNavigate();
    const [exams, setExams] = useState([]);
    const [savedIds, setSavedIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);
    const [search, setSearch] = useState("");
    const [type, setType] = useState("all");
    const [subject, setSubject] = useState("all");
    const [requestedPage, setRequestedPage] = useState(1);
    const savingRef = useRef(false);
    const mountedRef = useRef(false);
    const dirty = !sameOrder(idsOf(exams), savedIds);
    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            setError("");
            setMessage("");
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login", { replace: true });
                return;
            }
            try {
                const data = await getAdminExams(token);
                if (cancelled) return;
                if (!Array.isArray(data?.exams))
                    throw new Error("Sınaq siyahısı düzgün deyil.");
                const rows = [...data.exams].sort(compareOrder);
                setExams(rows);
                setSavedIds(idsOf(rows));
                setRequestedPage(1);
            } catch (err) {
                if (cancelled) return;
                if (err.response?.status === 401)
                    navigate("/login", { replace: true });
                setError(
                    err.response?.data?.message ||
                        err.message ||
                        "Sınaqlar yüklənmədi.",
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [navigate, reload]);
    useEffect(() => {
        if (!dirty) return;
        const warn = (event) => {
            event.preventDefault();
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [dirty]);
    const subjects = useMemo(
        () =>
            [...new Set(exams.flatMap(subjectsOf))].sort((a, b) =>
                a.localeCompare(b, "az"),
            ),
        [exams],
    );
    const filtered = useMemo(
        () =>
            exams.filter((exam) => matchesFilters(exam, search, type, subject)),
        [exams, search, type, subject],
    );
    const positions = useMemo(
        () =>
            new Map(exams.map((exam, index) => [String(exam._id), index + 1])),
        [exams],
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const page = Math.min(requestedPage, totalPages);
    const offset = (page - 1) * PAGE_SIZE;
    const visible = filtered.slice(offset, offset + PAGE_SIZE);
    const hasFilters = search.trim() || type !== "all" || subject !== "all";
    const clearFilters = () => {
        setSearch("");
        setType("all");
        setSubject("all");
        setRequestedPage(1);
    };
    const move = (id, position) => {
        if (savingRef.current || loading) return;
        const next = moveToPosition(exams, id, position);
        const exam = next.find((row) => String(row._id) === id);
        if (!exam) return;
        if (next === exams) {
            setMessage(`Sınaq artıq ${position}-ci sıradadır.`);
            return;
        }
        setExams(next);
        const matching = next.filter((row) =>
            matchesFilters(row, search, type, subject),
        );
        const index = matching.findIndex((row) => String(row._id) === id);
        if (index >= 0) setRequestedPage(Math.floor(index / PAGE_SIZE) + 1);
        setMessage(
            `“${exam.title || "Sınaq"}” ${position}-ci sıraya daşındı. Yadda saxla düyməsini basın.`,
        );
    };
    const save = async () => {
        if (savingRef.current || loading || !exams.length) return;
        savingRef.current = true;
        setSaving(true);
        setError("");
        setMessage("");
        const ids = idsOf(exams);
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login", { replace: true });
                return;
            }
            const data = await reorderExams(ids, token);
            if (!mountedRef.current) return;
            setSavedIds(ids);
            setExams((previous) =>
                previous.map((exam, index) => ({ ...exam, order: index + 1 })),
            );
            setMessage(data.message || "Sıralama yadda saxlanıldı.");
        } catch (err) {
            if (!mountedRef.current) return;
            if (err.response?.status === 401)
                navigate("/login", { replace: true });
            setError(
                err.response?.data?.message || "Sıralama yadda saxlanılmadı.",
            );
        } finally {
            savingRef.current = false;
            if (mountedRef.current) setSaving(false);
        }
    };
    return (
        <main className="min-h-screen bg-[#f7faf8] px-4 py-6 sm:px-6">
            <Helmet>
                <title>Sınaqların sıralanması</title>
            </Helmet>
            <div className="mx-auto max-w-4xl">
                <header className="sticky top-0 z-10 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-green-100 bg-[#f7faf8] py-3">
                    <div>
                        <h1 className="m-0 text-xl font-bold text-[#14532d] sm:text-2xl">
                            Sınaqların sıralanması
                        </h1>
                        <p className="mb-0 mt-1 text-xs text-gray-500">
                            Sınağı tapın, yeni sıra nömrəsini yazın və daşıyın.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={save}
                        disabled={loading || saving || !exams.length}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border-0 bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-50"
                    >
                        <FiSave aria-hidden="true" />
                        {saving ? "Yadda saxlanılır..." : "Yadda saxla"}
                    </button>
                </header>
                <p className="mb-4 rounded-xl border border-green-100 bg-white p-3 text-xs leading-5 text-gray-500">
                    Sıra nömrəsi bütün siyahıya aiddir. Məsələn, 150-ci sınağı
                    3-cü yerə daşıdıqda aradakı sınaqlar bir pillə aşağı keçir.
                    Əvvəl “Daşı”, sonra “Yadda saxla” düyməsini basın.
                    Tələbələrdə işlənmiş sınaqlar sona keçir; pin bölməsi ayrıca
                    qalır.
                </p>
                <fieldset
                    disabled={loading || saving}
                    className="mb-4 grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-green-100 bg-white p-3 sm:grid-cols-3"
                >
                    <div>
                        <label
                            htmlFor="order-search"
                            className="mb-1 block text-xs text-gray-500"
                        >
                            Axtarış
                        </label>
                        <div className="relative">
                            <FiSearch
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-3 text-gray-400"
                            />
                            <input
                                id="order-search"
                                type="search"
                                value={search}
                                placeholder="Sınaq adı..."
                                className={`${fieldClass} pl-9`}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setRequestedPage(1);
                                }}
                            />
                        </div>
                    </div>
                    <div>
                        <label
                            htmlFor="order-type"
                            className="mb-1 block text-xs text-gray-500"
                        >
                            Sınaq tipi
                        </label>
                        <select
                            id="order-type"
                            value={type}
                            className={fieldClass}
                            onChange={(event) => {
                                setType(event.target.value);
                                setRequestedPage(1);
                            }}
                        >
                            <option value="all">Bütün tiplər</option>
                            <option value="general">Ümumi sınaq</option>
                            <option value="topic">Mövzu sınağı</option>
                        </select>
                    </div>
                    <div>
                        <label
                            htmlFor="order-subject"
                            className="mb-1 block text-xs text-gray-500"
                        >
                            Fənn
                        </label>
                        <select
                            id="order-subject"
                            value={subject}
                            className={fieldClass}
                            onChange={(event) => {
                                setSubject(event.target.value);
                                setRequestedPage(1);
                            }}
                        >
                            <option value="all">Bütün fənlər</option>
                            {subject !== "all" &&
                                !subjects.includes(subject) && (
                                    <option value={subject}>{subject}</option>
                                )}
                            {subjects.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                </fieldset>
                {error && (
                    <div
                        role="alert"
                        className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                        <button
                            type="button"
                            disabled={saving || loading}
                            className="ml-3 border-0 bg-transparent font-semibold underline"
                            onClick={() => {
                                if (
                                    dirty &&
                                    !window.confirm(
                                        "Yadda saxlanılmamış sıra itəcək. Siyahı yenilənsin?",
                                    )
                                )
                                    return;
                                setReload((value) => value + 1);
                            }}
                        >
                            Siyahını yenidən yüklə
                        </button>
                    </div>
                )}
                <p
                    role="status"
                    aria-live="polite"
                    className="mb-3 text-xs leading-5 text-[#15803d]"
                >
                    {message ||
                        (loading
                            ? "Yüklənir..."
                            : dirty
                              ? "Yadda saxlanılmamış dəyişikliklər var."
                              : "Sıralama dəyişdirilə bilər.")}
                </p>
                {!loading && (
                    <div className="mb-3 flex items-center justify-between gap-3 text-xs text-gray-500">
                        <span>
                            {filtered.length} uyğun sınaq · Cəmi {exams.length}
                        </span>
                        {!!hasFilters && (
                            <button
                                type="button"
                                disabled={saving}
                                onClick={clearFilters}
                                className="border-0 bg-transparent text-[#15803d] underline"
                            >
                                Filtrləri təmizlə
                            </button>
                        )}
                    </div>
                )}
                {loading ? (
                    <div aria-label="Sınaqlar yüklənir" className="space-y-2">
                        {Array.from({ length: 6 }, (_, index) => (
                            <div
                                key={index}
                                className="h-20 animate-pulse rounded-xl bg-gray-200/60 motion-reduce:animate-none"
                            />
                        ))}
                    </div>
                ) : visible.length ? (
                    <ol
                        className="m-0 list-none space-y-2 p-0"
                        aria-label="Sınaqların sırası"
                    >
                        {visible.map((exam) => (
                            <OrderRow
                                key={String(exam._id)}
                                exam={exam}
                                position={positions.get(String(exam._id))}
                                total={exams.length}
                                disabled={saving}
                                onMove={move}
                            />
                        ))}
                    </ol>
                ) : (
                    !error && (
                        <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500">
                            {exams.length
                                ? "Uyğun sınaq tapılmadı. Filtrləri dəyişin."
                                : "Hələ sınaq əlavə edilməyib."}
                        </div>
                    )
                )}
                {!loading && filtered.length > 0 && (
                    <nav
                        aria-label="Sınaq səhifələri"
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500"
                    >
                        <span>
                            {offset + 1}–
                            {Math.min(offset + PAGE_SIZE, filtered.length)} /{" "}
                            {filtered.length}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Əvvəlki səhifə"
                                disabled={saving || page === 1}
                                onClick={() => setRequestedPage(page - 1)}
                                className="h-10 rounded-lg border border-green-100 bg-white px-3 disabled:opacity-30"
                            >
                                <FiChevronLeft />
                            </button>
                            <label htmlFor="order-page" className="sr-only">
                                Səhifə seç
                            </label>
                            <select
                                id="order-page"
                                value={page}
                                disabled={saving}
                                onChange={(event) =>
                                    setRequestedPage(Number(event.target.value))
                                }
                                className={`${fieldClass} w-auto`}
                            >
                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => (
                                        <option
                                            key={index + 1}
                                            value={index + 1}
                                        >
                                            {index + 1} / {totalPages}
                                        </option>
                                    ),
                                )}
                            </select>
                            <button
                                type="button"
                                aria-label="Növbəti səhifə"
                                disabled={saving || page === totalPages}
                                onClick={() => setRequestedPage(page + 1)}
                                className="h-10 rounded-lg border border-green-100 bg-white px-3 disabled:opacity-30"
                            >
                                <FiChevronRight />
                            </button>
                        </div>
                    </nav>
                )}
            </div>
        </main>
    );
}
