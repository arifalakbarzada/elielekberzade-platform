import { useEffect, useMemo, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiFileText,
  FiFilter,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import {
  EmptyExams,
  ExamCard,
  ExamStyles,
  ExamsError,
  ExamsLoading,
  FILTERS,
  INPUT_CLASS,
  SEARCH_CLASS,
  SECONDARY_BUTTON_CLASS,
  getExamType,
  getExamTypeLabel,
  getSubjects,
  normalizeSearch,
  useExams,
} from "./../examsShared/index.jsx";
const EXAMS_LIST_STYLES = `
.magistr-exams-page.ex-list-page { min-height:100vh; min-width:0; padding:24px; }
.ex-list-page .ex-list-wrap { width:100%; max-width:960px; min-width:0; margin:0 auto; }
.ex-list-page .ex-list-back { display:inline-flex; align-items:center; gap:7px; min-height:34px; margin-bottom:16px; color:#58776b; font-size:13px; font-weight:600; text-decoration:none; border-radius:8px; }
.ex-list-page .ex-list-back:hover { color:#008764; }
.ex-list-page .ex-list-intro { margin-bottom:22px; }
.ex-list-page .ex-list-title { margin:0; color:#102522; font-size:36px; font-weight:800; line-height:1.18; letter-spacing:-.04em; overflow-wrap:anywhere; }
.ex-list-page .ex-list-subtitle { margin:7px 0 0; color:#73847d; font-size:14px; line-height:1.6; }
.ex-list-page .ex-type-tabs { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-bottom:16px; }
.ex-list-page .ex-type-tab { display:flex; align-items:center; justify-content:center; gap:8px; min-width:0; min-height:49px; padding:10px; border:1px solid #d9eae2; border-radius:14px; background:#fff; color:#275747; font-size:13px; font-weight:700; line-height:1.3; text-decoration:none; text-align:center; transition:background .2s,border-color .2s,box-shadow .2s; }
.ex-list-page .ex-type-tab:hover { border-color:#8cdabd; box-shadow:0 4px 12px #0a764408; }
.ex-list-page .ex-type-tab[aria-current="page"] { color:#fff; border-color:#08a477; background:linear-gradient(120deg,#10b981,#00986c); box-shadow:0 4px 12px #00865e15; }
.ex-list-page .ex-type-tab svg { flex:0 0 auto; }
.ex-list-page .ex-filter-card { min-width:0; margin-bottom:14px; padding:18px; border:1px solid #dfece5; border-radius:18px; background:#ffffffed; box-shadow:0 5px 18px #06623e05; }
.ex-list-page .ex-filter-card h2 { font-size:15px; color:#183a2c; }
.ex-list-page .ex-filter-card label { color:#718278; }
.ex-list-page .ex-filter-card :is(input,select) { font-size:13px; }
.ex-list-page .ex-filter-clear { color:#56816b; }
.ex-list-page .ex-status-tabs { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; margin-bottom:20px; padding:5px; border:1px solid #e1eee7; border-radius:16px; background:#e7f6ef; }
.ex-list-page .ex-status-tab { min-width:0; min-height:41px; padding:8px 9px; gap:7px; border:0; border-radius:11px !important; background:transparent; color:#668372; font-size:13px; font-weight:700; }
.ex-list-page .ex-status-tab[aria-pressed="true"] { color:#fff; background:linear-gradient(120deg,#10b981,#00986c); box-shadow:0 3px 7px #08734412; }
.ex-list-page .ex-status-count { padding:2px 6px; border-radius:6px; background:#ffffffb3; color:#3c6f56; font-size:10px; line-height:1.4; }
.ex-list-page .ex-status-tab[aria-pressed="true"] .ex-status-count { background:#ffffff30; color:#fff; }
.ex-list-page .ex-list-results { min-width:0; scroll-margin-top:96px; outline:none; }
.ex-list-page .ex-list-summary { margin-bottom:12px; color:#6e887b; font-size:12px; }
.ex-list-page .ex-list-cards { display:grid; grid-template-columns:minmax(0,1fr); gap:15px; min-width:0; }
@media (min-width:1024px) {
  .ex-list-page .ex-list-cards { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
.ex-list-page .ex-pagination { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px; margin-top:24px; }
.ex-list-page .ex-page-number { min-width:42px; min-height:42px; border:1px solid #d9eae2; border-radius:12px; background:#fff; color:#35634f; font-size:14px; font-weight:700; }
.ex-list-page .ex-page-number[aria-current="page"] { border-color:#08a477; background:linear-gradient(120deg,#10b981,#00986c); color:#fff; }
.ex-list-page :is(.ex-type-tab,.ex-list-back,.ex-status-tab,.ex-page-number):focus-visible { outline:3px solid #36cda0; outline-offset:3px; }
@media(max-width:639px) {
  .magistr-exams-page.ex-list-page { padding:20px 14px; }
  .ex-list-page .ex-list-title { font-size:29px; }
  .ex-list-page .ex-list-subtitle { font-size:13px; }
  .ex-list-page .ex-list-intro { margin-bottom:18px; }
  .ex-list-page .ex-type-tabs { gap:7px; }
  .ex-list-page .ex-type-tab { min-height:46px; padding:8px 6px; gap:5px; font-size:11px; }
  .ex-list-page .ex-filter-card { padding:14px; border-radius:16px; }
  .ex-list-page .ex-status-tabs { gap:3px; padding:4px; }
  .ex-list-page .ex-status-tab { gap:4px; padding:8px 4px; font-size:11px; }
  .ex-list-page .ex-status-count { padding:2px 4px; font-size:9px; }
  .ex-list-page .ex-list-summary { font-size:11px; }
  .ex-list-page .ex-list-cards { gap:12px; }
}
@media(prefers-reduced-motion:reduce) { .ex-list-page .ex-type-tab { transition:none; } }
`;

const PAGE_SIZE = 6;
const TYPES = [
  {
    key: "all",
    label: "Bütün sınaqlar",
  },
  {
    key: "general",
    label: "Ümumi sınaqlar",
  },
  {
    key: "topic",
    label: "Mövzu sınaqları",
  },
];
const parsePage = (value) => {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : 1;
};
const getPageNumbers = (page, totalPages) => {
  // Hər zaman maksimum 3 səhifə nömrəsi göstərilir.
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  return Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) => start + index,
  );
};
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
export default function Exams() {
  const { examType: requestedType } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const listRef = useRef(null);
  const scrollPendingRef = useRef(false);
  const {
    exams,
    loading,
    loadError,
    startError,
    now,
    startingExamId,
    refresh,
    startExam,
  } = useExams();
  const examType = TYPES.some((type) => type.key === requestedType)
    ? requestedType
    : "all";
  const title = TYPES.find((type) => type.key === examType).label;
  const search = searchParams.get("search") || "";
  const subject = searchParams.get("subject") || "all";
  const requestedStatus = searchParams.get("status");
  const filter = FILTERS.some((item) => item.key === requestedStatus)
    ? requestedStatus
    : "all";
  const requestedPage = parsePage(searchParams.get("page"));
  const hasFilters =
    search.trim() !== "" || subject !== "all" || filter !== "all";
  /*
   * Filtr dəyişdikdə səhifə 1-ə qayıdır.
   * Yazı zamanı brauzer tarixçəsində hər hərf üçün qeyd yaranmır.
   */
  const updateFilter = (name, value) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (!value || value === "all") {
          next.delete(name);
        } else {
          next.set(name, value);
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  };
  const clearFilters = () => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        ["search", "subject", "status", "page"].forEach((key) =>
          next.delete(key),
        );
        return next;
      },
      { replace: true },
    );
  };
  // Pin edilmiş sınaqlar da öz tipinin tam siyahısına daxildir.
  const typeExams = useMemo(
    () =>
      exams.filter(
        (exam) => examType === "all" || getExamType(exam) === examType,
      ),
    [exams, examType],
  );
  const subjectOptions = useMemo(() => {
    const values = new Set();
    typeExams.forEach((exam) => {
      getSubjects(exam).forEach((item) => values.add(item));
    });
    if (subject !== "all") {
      values.add(subject);
    }
    return [...values].sort((a, b) => a.localeCompare(b, "az"));
  }, [typeExams, subject]);
  const matchingExams = useMemo(() => {
    const words = normalizeSearch(search).split(/\s+/).filter(Boolean);
    return [...typeExams].sort(compareStudentExams).filter((exam) => {
      const subjects = getSubjects(exam);
      if (subject !== "all" && !subjects.includes(subject)) {
        return false;
      }
      if (words.length === 0) return true;
      const text = normalizeSearch(
        [exam.title, exam.description, ...subjects, getExamTypeLabel(exam)]
          .filter(Boolean)
          .join(" "),
      );
      return words.every((word) => text.includes(word));
    });
  }, [typeExams, search, subject]);
  const filterCounts = useMemo(() => {
    const completed = matchingExams.filter(
      (exam) => exam.isCompleted === true,
    ).length;
    return {
      all: matchingExams.length,
      completed,
      uncompleted: matchingExams.length - completed,
    };
  }, [matchingExams]);
  const filteredExams = useMemo(() => {
    if (filter === "completed") {
      return matchingExams.filter((exam) => exam.isCompleted === true);
    }
    if (filter === "uncompleted") {
      return matchingExams.filter((exam) => exam.isCompleted !== true);
    }
    return matchingExams;
  }, [matchingExams, filter]);
  const totalPages = Math.max(1, Math.ceil(filteredExams.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * PAGE_SIZE;
  const pageExams = filteredExams.slice(offset, offset + PAGE_SIZE);
  const pageNumbers = getPageNumbers(page, totalPages);
  /*
   * Yeniləmə nəticəsində səhifələrin sayı azalıbsa,
   * URL də mövcud son səhifəyə uyğunlaşdırılır.
   */
  useEffect(() => {
    if (loading || loadError) return;
    const rawPage = searchParams.get("page");
    const canonicalPage = page === 1 ? null : String(page);
    if (rawPage === canonicalPage) return;
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (canonicalPage === null) {
          next.delete("page");
        } else {
          next.set("page", canonicalPage);
        }
        return next;
      },
      { replace: true },
    );
  }, [loading, loadError, page, searchParams, setSearchParams]);
  useEffect(() => {
    if (!scrollPendingRef.current) return;
    scrollPendingRef.current = false;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    listRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    listRef.current?.focus({ preventScroll: true });
  }, [page]);
  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) {
      return;
    }
    scrollPendingRef.current = true;
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextPage === 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }
      return next;
    });
  };
  if (loading) return <ExamsLoading />;
  return (
    <main lang="az" className="magistr-exams-page ex-list-page">
      <ExamStyles />
      <style>{EXAMS_LIST_STYLES}</style>
      <div className="ex-list-wrap">
        <Link to="/exams" className="ex-list-back transition">
          <FiArrowLeft size={16} aria-hidden="true" />
          Sınaqlar səhifəsi
        </Link>
        <header className="ex-list-intro">
          <div className="min-w-0">
            <h1 className="ex-list-title">{title}</h1>
            <p className="ex-list-subtitle">
              Sınaqları axtar, fənn və işlənmə statusuna görə seç.
            </p>
          </div>
        </header>
        <ExamsError
          message={loadError}
          onRetry={refresh}
          disabled={startingExamId !== null}
        />
        <ExamsError message={startError} />
        {!loadError && (
          <>
            {/* Sınaq tipi üzrə keçidlər */}
            <nav aria-label="Sınaq tipi" className="ex-type-tabs">
              {TYPES.map((item) => {
                const selected = examType === item.key;
                return (
                  <Link
                    key={item.key}
                    to={`/exams/${item.key}`}
                    aria-current={selected ? "page" : undefined}
                    className={`ex-type-tab flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-solid px-2 py-2 text-center text-[11px] font-semibold no-underline transition sm:text-sm ${
                      selected
                        ? "border-[#16a34a] bg-[#16a34a] text-white"
                        : "border-green-100 bg-white text-[#14532d] hover:bg-green-50"
                    }`}
                  >
                    {item.key === "topic" ? (
                      <FiBookOpen
                        size={14}
                        className="hidden shrink-0 sm:block"
                        aria-hidden="true"
                      />
                    ) : (
                      <FiFileText
                        size={14}
                        className="hidden shrink-0 sm:block"
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            {/* Axtarış və fənn */}
            <section
              aria-labelledby="exam-filters-title"
              className="ex-filter-card"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2
                  id="exam-filters-title"
                  className="m-0 flex items-center gap-2 text-sm font-semibold text-[#14532d]"
                >
                  <FiFilter size={15} aria-hidden="true" />
                  Axtarış və filtrlər
                </h2>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ex-filter-clear inline-flex min-h-8 items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-xs font-medium hover:bg-green-50"
                  >
                    <FiX size={14} aria-hidden="true" />
                    Təmizlə
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <label
                    htmlFor="exam-search"
                    className="mb-1.5 block text-xs font-medium text-gray-500"
                  >
                    Axtarış
                  </label>
                  <div className="relative">
                    <FiSearch
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <input
                      id="exam-search"
                      type="search"
                      value={search}
                      onChange={(event) =>
                        updateFilter("search", event.target.value)
                      }
                      placeholder="Sınaq adı, mövzu və ya fənn..."
                      className={SEARCH_CLASS}
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="exam-subject"
                    className="mb-1.5 block text-xs font-medium text-gray-500"
                  >
                    Fənn
                  </label>
                  <select
                    id="exam-subject"
                    value={subject}
                    onChange={(event) =>
                      updateFilter("subject", event.target.value)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="all">Bütün fənlər</option>
                    {subjectOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
            {/* İşlənmə statusu */}
            <div
              role="group"
              aria-label="İşlənmə statusu"
              className="ex-status-tabs"
            >
              {FILTERS.map((item) => {
                const selected = filter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateFilter("status", item.key)}
                    className={`ex-status-tab flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-2xl! border border-solid px-1.5 py-2 text-[11px] font-semibold transition sm:text-sm ${
                      selected
                        ? "border-green-300 bg-green-100 text-[#14532d]"
                        : "border-green-100 bg-white text-gray-500 hover:bg-green-50"
                    }`}
                  >
                    <span className="whitespace-nowrap">{item.label}</span>
                    <span className="ex-status-count tabular-nums">
                      {filterCounts[item.key]}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Pagination zamanı bu nöqtəyə qayıdır. */}
            <div ref={listRef} tabIndex={-1} className="ex-list-results">
              <div
                role="status"
                aria-live="polite"
                className="ex-list-summary flex flex-wrap items-center justify-between gap-2"
              >
                <span>
                  {filteredExams.length > 0
                    ? `${filteredExams.length} sınaqdan ${
                        offset + 1
                      }–${Math.min(
                        offset + PAGE_SIZE,
                        filteredExams.length,
                      )} göstərilir`
                    : "0 sınaq"}
                </span>
                {filteredExams.length > 0 && (
                  <span>
                    Səhifə {page} / {totalPages}
                  </span>
                )}
              </div>
              {pageExams.length > 0 ? (
                <div className="ex-list-cards">
                  {pageExams.map((exam) => (
                    <ExamCard
                      key={exam._id}
                      exam={exam}
                      now={now}
                      startingExamId={startingExamId}
                      onStart={startExam}
                    />
                  ))}
                </div>
              ) : (
                <EmptyExams
                  title={
                    hasFilters
                      ? "Uyğun sınaq tapılmadı"
                      : "Hazırda bu bölmədə sınaq yoxdur"
                  }
                  description={
                    hasFilters
                      ? "Axtarış sözünü və ya filtr seçimlərini dəyiş."
                      : "Yeni sınaqlar əlavə edildikdə burada görünəcək."
                  }
                >
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={`${SECONDARY_BUTTON_CLASS} mt-4`}
                    >
                      Filtrləri təmizlə
                    </button>
                  )}
                </EmptyExams>
              )}
            </div>
            {totalPages > 1 && (
              <nav aria-label="Sınaq səhifələri" className="ex-pagination">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => changePage(page - 1)}
                  aria-label="Əvvəlki səhifə"
                  className={SECONDARY_BUTTON_CLASS}
                >
                  <FiChevronLeft size={17} aria-hidden="true" />
                  <span className="hidden sm:inline">Əvvəlki</span>
                </button>
                {pageNumbers.map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => changePage(number)}
                    aria-label={`${number}-ci səhifə`}
                    aria-current={number === page ? "page" : undefined}
                    className={`ex-page-number flex h-10 min-w-10 items-center justify-center rounded-xl border border-solid px-2 text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-600/10 ${
                      number === page
                        ? "border-[#16a34a] bg-[#16a34a] text-white"
                        : "border-green-100 bg-white text-[#14532d] hover:bg-green-50"
                    }`}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => changePage(page + 1)}
                  aria-label="Növbəti səhifə"
                  className={SECONDARY_BUTTON_CLASS}
                >
                  <span className="hidden sm:inline">Növbəti</span>
                  <FiChevronRight size={17} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}
