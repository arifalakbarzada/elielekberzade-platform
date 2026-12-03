import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBookOpen,
  FiFileText,
  FiGrid,
  FiRefreshCw,
} from "react-icons/fi";
import { FaThumbtack } from "react-icons/fa";
import {
  EmptyExams,
  ExamCard,
  ExamStyles,
  ExamsError,
  ExamsLoading,
  SECONDARY_BUTTON_CLASS,
  getExamType,
  isPinnedExam,
  useExams,
} from "./../examsShared/index.jsx";
const OVERVIEW_STYLES = `
.magistr-exams-page.ex-overview-page {
  min-height:100vh;
  min-width:0;
  padding:26px 20px 42px;
  background:linear-gradient(135deg,#effff8 0%,#eafff5 52%,#f3fff9 100%);
}
.ex-overview-page .ex-overview-wrap { width:100%; max-width:960px; min-width:0; margin:0 auto; }
.ex-overview-page .ex-overview-intro { margin:0 0 19px; min-width:0; }
.ex-overview-page .ex-overview-title { margin:0; color:#102b2a; font-size:clamp(28px,3.4vw,40px); font-weight:800 !important; line-height:1.16; letter-spacing:-.04em; overflow-wrap:anywhere; }
.ex-overview-page .ex-overview-subtitle { margin:6px 0 0; color:#687d77; font-size:15px; line-height:1.55; }
.ex-overview-page .ex-overview-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin:0 0 25px; }
.ex-overview-page .ex-overview-stat { display:grid; grid-template-columns:28px minmax(0,1fr); align-items:center; gap:13px; min-width:0; padding:18px; border:1px solid #dceee6; border-radius:18px; background:rgba(255,255,255,.94); color:#102b2a; text-decoration:none; box-shadow:0 3px 10px #125b3e06; transition:border-color .18s,box-shadow .18s,background .18s; }
.ex-overview-page .ex-overview-stat:first-child { background:#f3fff9; }
.ex-overview-page .ex-overview-stat:hover { border-color:#9ddbc4; background:#fff; color:#102b2a; box-shadow:0 6px 18px #125b3e0b; }
.ex-overview-page .ex-overview-stat:focus-visible,
.ex-overview-page .ex-overview-all:focus-visible { outline:3px solid #0aa575; outline-offset:3px; }
.ex-overview-page .ex-overview-stat-icon { display:block; width:28px; height:28px; color:#169d75; flex-shrink:0; }
.ex-overview-page .ex-overview-stat-copy { min-width:0; }
.ex-overview-page .ex-overview-stat-label { display:block; max-width:13ch; color:#586b64; font-size:13px; font-weight:600; line-height:1.35; overflow-wrap:anywhere; }
.ex-overview-page .ex-overview-stat-value { display:block; margin-top:4px; color:#0b2229; font-size:32px; font-weight:800; line-height:1.08; letter-spacing:-.035em; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
.ex-overview-page .ex-overview-sections { display:grid; gap:27px; min-width:0; }
.ex-overview-page .ex-overview-section { min-width:0; }
.ex-overview-page .ex-overview-section-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:13px; min-width:0; }
.ex-overview-page .ex-overview-section-label { display:flex; align-items:center; gap:12px; min-width:0; }
.ex-overview-page .ex-overview-section-icon { display:grid; place-items:center; width:43px; height:43px; flex:0 0 auto; border-radius:13px; background:linear-gradient(135deg,#d0fbe6,#e6fff1); color:#087856; }
.ex-overview-page .ex-overview-section-icon svg { width:23px; height:23px; }
.ex-overview-page .ex-overview-section-copy { min-width:0; }
.ex-overview-page .ex-overview-section-title { margin:0; color:#102b2a; font-size:clamp(19px,2.4vw,25px); font-weight:800 !important; line-height:1.25; letter-spacing:-.027em; overflow-wrap:anywhere; }
.ex-overview-page .ex-overview-description { margin:3px 0 0; color:#778f83; font-size:11px; line-height:1.4; }
.ex-overview-page .ex-overview-all { display:inline-flex; align-items:center; justify-content:flex-end; gap:7px; flex:0 0 auto; min-height:40px; padding:5px 1px 5px 7px; border-radius:9px; color:#135e49; font-size:13px; font-weight:750; line-height:1.4; text-decoration:none; transition:color .18s; }
.ex-overview-page .ex-overview-all:hover { color:#05966b; }
.ex-overview-page .ex-overview-all svg { width:17px; height:17px; flex:0 0 auto; }
.ex-overview-page .ex-overview-card-list { display:grid; grid-template-columns:minmax(0,1fr); gap:14px; min-width:0; }
@media (min-width:1024px) {
  .ex-overview-page .ex-overview-card-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
.ex-overview-page .ex-overview-empty { padding:19px; border:1px dashed #bbdfce; border-radius:18px; background:#ffffffb3; }
.ex-overview-page .ex-overview-empty p { margin:0; color:#6b8277; font-size:13px; line-height:1.7; }
@media (max-width:639px) {
  .magistr-exams-page.ex-overview-page { padding:21px 15px 32px; }
  .ex-overview-page .ex-overview-title { font-size:30px; }
  .ex-overview-page .ex-overview-subtitle { font-size:13px; }
  .ex-overview-page .ex-overview-stats { gap:8px; margin-bottom:22px; }
  .ex-overview-page .ex-overview-stat { grid-template-columns:22px minmax(0,1fr); gap:8px; padding:13px 10px; border-radius:15px; }
  .ex-overview-page .ex-overview-stat-icon { width:22px; height:22px; }
  .ex-overview-page .ex-overview-stat-label { font-size:11px; }
  .ex-overview-page .ex-overview-stat-value { font-size:27px; }
  .ex-overview-page .ex-overview-section-heading { gap:8px; }
  .ex-overview-page .ex-overview-section-label { gap:9px; }
  .ex-overview-page .ex-overview-section-icon { width:37px; height:39px; border-radius:11px; }
  .ex-overview-page .ex-overview-section-icon svg { width:21px; height:21px; }
  .ex-overview-page .ex-overview-section-title { font-size:20px; }
  .ex-overview-page .ex-overview-description { display:none; }
  .ex-overview-page .ex-overview-all { gap:5px; font-size:11px; }
  .ex-overview-page .ex-overview-all svg { width:15px; height:15px; }
}
@media (max-width:359px) {
  .magistr-exams-page.ex-overview-page { padding-inline:12px; }
  .ex-overview-page .ex-overview-stats { gap:6px; }
  .ex-overview-page .ex-overview-stat { grid-template-columns:17px minmax(0,1fr); gap:6px; padding:12px 8px; }
  .ex-overview-page .ex-overview-stat-icon { width:17px; height:20px; }
  .ex-overview-page .ex-overview-stat-label { font-size:10px; }
  .ex-overview-page .ex-overview-stat-value { font-size:24px; }
  .ex-overview-page .ex-overview-section-title { font-size:18px; }
  .ex-overview-page .ex-overview-all { font-size:10px; }
}
@media (prefers-reduced-motion:reduce) {
  .ex-overview-page :is(.ex-overview-stat,.ex-overview-all) { transition:none; }
}
`;
const OverviewSection = ({
  title,
  description,
  Icon,
  exams,
  total,
  href,
  emptyText,
  now,
  startingExamId,
  onStart,
}) => (
  <section className="ex-overview-section">
    <div className="ex-overview-section-heading">
      <div className="ex-overview-section-label">
        <span className="ex-overview-section-icon">
          <Icon size={16} aria-hidden="true" />
        </span>
        <div className="ex-overview-section-copy">
          <h2 className="ex-overview-section-title">
            {title}
            {/* {typeof total === "number" && (
                            <span className="ml-2 text-xs font-medium text-gray-400">
                                {total}
                            </span>
                        )} */}
          </h2>
          <p className="ex-overview-description">{description}</p>
        </div>
      </div>
      {href && (
        <Link to={href} className="ex-overview-all">
          Hamısına bax
          <FiArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
    {exams.length > 0 ? (
      <div className="ex-overview-card-list">
        {exams.map((exam) => (
          <ExamCard
            key={exam._id}
            exam={exam}
            now={now}
            startingExamId={startingExamId}
            onStart={onStart}
          />
        ))}
      </div>
    ) : (
      <div className="ex-overview-empty">
        <p className="m-0 text-sm leading-6 text-gray-500">{emptyText}</p>
      </div>
    )}
  </section>
);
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
export default function ExamsOverview() {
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
  const groups = useMemo(() => {
    const pinned = exams
      .filter(isPinnedExam)
      .sort((a, b) => {
        const firstSlot = [1, 2].includes(a.pinSlot) ? a.pinSlot : 3;
        const secondSlot = [1, 2].includes(b.pinSlot) ? b.pinSlot : 3;
        return firstSlot - secondSlot;
      })
      .slice(0, 2);
    const pinnedIds = new Set(pinned.map((exam) => String(exam._id)));
    const general = [...exams]
      .sort(compareStudentExams)
      .filter((exam) => getExamType(exam) === "general");
    const topic = [...exams]
      .sort(compareStudentExams)
      .filter((exam) => getExamType(exam) === "topic");
    return {
      pinned,
      general,
      topic,
      generalPreview: general
        .filter((exam) => !pinnedIds.has(String(exam._id)))
        .slice(0, 2),
      topicPreview: topic
        .filter((exam) => !pinnedIds.has(String(exam._id)))
        .slice(0, 2),
    };
  }, [exams]);
  const statistics = [
    {
      label: "Bütün sınaqlar",
      value: exams.length,
      Icon: FiBookOpen,
      href: "/exams/all",
    },
    {
      label: "Ümumi sınaqlar",
      value: groups.general.length,
      Icon: FiFileText,
      href: "/exams/general",
    },
    {
      label: "Mövzu sınaqları",
      value: groups.topic.length,
      Icon: FiBookOpen,
      href: "/exams/topic",
    },
  ];
  if (loading) return <ExamsLoading />;
  return (
    <main lang="az" className="magistr-exams-page ex-overview-page">
      <ExamStyles />
      <style>{OVERVIEW_STYLES}</style>
      <div className="ex-overview-wrap">
        <header className="ex-overview-intro">
          <div className="min-w-0">
            <h1 className="ex-overview-title">Biliklərini sına</h1>
            <p className="ex-overview-subtitle">
              Sınağını seç və hazırlığını yoxla.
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
            <div className="ex-overview-stats">
              {statistics.map(({ label, value, Icon, href }) => (
                <Link key={label} to={href} className="ex-overview-stat">
                  <Icon
                    size={25}
                    className="ex-overview-stat-icon"
                    aria-hidden="true"
                  />
                  <div className="ex-overview-stat-copy">
                    <span className="ex-overview-stat-label">{label}</span>
                    <span className="ex-overview-stat-value">{value}</span>
                  </div>
                </Link>
              ))}
            </div>
            {exams.length === 0 ? (
              <EmptyExams />
            ) : (
              <div className="ex-overview-sections">
                <OverviewSection
                  title="Sabitlənmiş sınaqlar"
                  description="Önə çıxarılan sınaqlar"
                  Icon={FaThumbtack}
                  exams={groups.pinned}
                  total={groups.pinned.length}
                  emptyText="Hazırda sabitlənmiş sınaq yoxdur."
                  now={now}
                  startingExamId={startingExamId}
                  onStart={startExam}
                />
                <OverviewSection
                  title="Ümumi sınaqlar"
                  description="Ümumi hazırlığını qiymətləndir"
                  Icon={FiFileText}
                  exams={groups.generalPreview}
                  total={groups.general.length}
                  href="/exams/general"
                  emptyText={
                    groups.general.length > 0
                      ? "Bu tipdəki sınaqlar yuxarıdakı pin bölməsində göstərilir."
                      : "Hazırda ümumi sınaq yoxdur."
                  }
                  now={now}
                  startingExamId={startingExamId}
                  onStart={startExam}
                />
                <OverviewSection
                  title="Mövzu sınaqları"
                  description="Mövzular üzrə biliklərini möhkəmləndir"
                  Icon={FiBookOpen}
                  exams={groups.topicPreview}
                  total={groups.topic.length}
                  href="/exams/topic"
                  emptyText={
                    groups.topic.length > 0
                      ? "Bu tipdəki sınaqlar yuxarıdakı pin bölməsində göstərilir."
                      : "Hazırda mövzu sınağı yoxdur."
                  }
                  now={now}
                  startingExamId={startingExamId}
                  onStart={startExam}
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
