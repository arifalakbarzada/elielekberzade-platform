import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheck,
  FiFileText,
  FiLoader,
  FiMinus,
  FiSearch,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
/*
Copyright 2016 The Nunito Sans Project Authors (https://github.com/Fonthausen/NunitoSans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
*/
const RESULTS_STYLES = `
@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.magistr-results {
  min-height:100vh; min-width:0; padding:28px 24px 36px;
  background:linear-gradient(120deg,#effbf5 0%,#eefcf6 55%,#f4fcf8 100%);
  color:#102b28; font-family:'MagistrNunitoSans','Segoe UI',sans-serif !important;
  -webkit-font-smoothing:antialiased;
}
.magistr-results *, .magistr-results *::before, .magistr-results *::after { box-sizing:border-box; }
.magistr-results :where(h1,h2,h3,p,span,div,a,button,input,select,label,strong,small) { font-family:'MagistrNunitoSans','Segoe UI',sans-serif !important; }
.magistr-results :is(h1,h2,h3) { font-weight:800 !important; }
.magistr-results .er-wrap { min-width:0; width:100%; max-width:1060px; margin:0 auto; }
.magistr-results .er-intro { margin-bottom:30px; }
.magistr-results .er-eyebrow { display:inline-flex; align-items:center; gap:6px; margin-bottom:12px; padding:5px 11px; border-radius:999px; background:#dff9eb; color:#17634c; font-size:12px; font-weight:800; line-height:1.4; }
.magistr-results .er-eyebrow svg { width:15px; height:15px; }
.magistr-results .er-title { margin:0; color:#102b28; font-size:34px; font-weight:800; line-height:1.18; letter-spacing:-.04em; overflow-wrap:anywhere; }
.magistr-results .er-subtitle { margin:11px 0 0; color:#758078; font-size:15px; line-height:1.6; }
.magistr-results .er-stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-bottom:26px; }
.magistr-results .er-stat { display:flex; align-items:center; justify-content:space-between; gap:10px; min-width:0; min-height:74px; padding:15px; border:1px solid #dce6e1; border-radius:14px; background:#ffffffef; box-shadow:0 2px 4px #184e3605; }
.magistr-results .er-stat-label { display:flex; align-items:center; gap:10px; min-width:0; flex:1; }
.magistr-results .er-stat-label svg { width:20px; height:20px; flex:0 0 20px; color:#138968; }
.magistr-results .er-stat-label span { color:#748078; font-size:12px; line-height:1.35; overflow-wrap:anywhere; }
.magistr-results .er-stat-value { max-width:55%; color:#0c654b; font-size:20px; font-weight:800; line-height:1.2; font-variant-numeric:tabular-nums; text-align:right; overflow-wrap:anywhere; }
.magistr-results .er-filters { padding:16px; margin-bottom:18px; border:1px solid #dce6e1; border-radius:18px; background:#fff; box-shadow:0 2px 5px #1b543408; }
.magistr-results .er-filter-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; min-width:0; }
.magistr-results .er-search { grid-column:1/-1; position:relative; min-width:0; }
.magistr-results .er-search > svg { width:17px; height:17px; color:#82928b; }
.magistr-results .er-control { display:block; width:100%; min-width:0; min-height:44px; padding:10px 11px; border:1px solid #dce3df; border-radius:12px; background-color:#fff; color:#294438; font-size:14px; font-weight:500; line-height:1.4; outline:none; transition:border-color .18s,box-shadow .18s; }
.magistr-results .er-control:focus { border-color:#0a9e73; box-shadow:0 0 0 3px #14b98518; }
.magistr-results .er-control::placeholder { color:#87958e; opacity:1; }
.magistr-results .er-search-control { padding-left:36px; padding-right:12px; }
.magistr-results .er-summary { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.magistr-results .er-summary p { margin:0; color:#728379; font-size:13px; }
.magistr-results .er-reset { display:inline-flex; align-items:center; gap:5px; min-height:32px; padding:5px 2px; border:0; border-radius:6px; background:transparent; color:#128362; font-size:12px; font-weight:700; }
.magistr-results .er-grid { display:grid; grid-template-columns:minmax(0,1fr); align-items:start; gap:12px; min-width:0; }
.magistr-results .er-card { min-width:0; padding:16px; border:1px solid #dce6e1; border-radius:16px; background:#fff; box-shadow:0 3px 7px #1b54340a; }
.magistr-results .er-card-top { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; min-width:0; }
.magistr-results .er-card-copy { min-width:0; flex:1; }
.magistr-results .er-card-title { overflow:hidden; margin:0; color:#101c27; font-size:20px; font-weight:800; line-height:1.3; letter-spacing:-.025em; text-overflow:ellipsis; white-space:nowrap; }
.magistr-results .er-meta { display:flex; flex-wrap:wrap; align-items:center; gap:3px 10px; min-width:0; margin-top:7px; color:#81908a; font-size:11px; line-height:1.5; }
.magistr-results .er-meta-item { display:inline-flex; align-items:center; gap:5px; min-width:0; max-width:100%; overflow-wrap:anywhere; }
.magistr-results .er-meta-item svg { width:12px; height:12px; flex:0 0 auto; }
.magistr-results .er-score-wrap { flex:0 0 auto; text-align:right; }
.magistr-results .er-score { margin:0; padding:5px 9px; border-radius:7px; font-size:20px; font-weight:800; line-height:1.15; font-variant-numeric:tabular-nums; white-space:nowrap; }
.magistr-results .er-score-percent { margin-left:1px; font-size:13px; font-weight:700; }
.magistr-results .er-correct-total { margin:4px 0 0; color:#89928f; font-size:11px; line-height:1.4; font-variant-numeric:tabular-nums; }
.magistr-results .er-progress { height:4px; margin:11px 0 12px; overflow:hidden; border-radius:999px; background:#f1f2f3; }
.magistr-results .er-progress-fill { height:100%; border-radius:inherit; }
.magistr-results .er-card-footer { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; }
.magistr-results .er-counts { display:flex; flex-wrap:wrap; align-items:center; gap:5px; }
.magistr-results .er-count { display:inline-flex; align-items:center; gap:4px; padding:5px 7px; border-radius:6px; font-size:11px; font-weight:750; line-height:17px; font-variant-numeric:tabular-nums; }
.magistr-results .er-count > svg { width:12px; height:12px; flex:0 0 auto; }
.magistr-results .er-open { display:inline-flex; flex:0 0 auto; align-items:center; justify-content:center; gap:7px; min-height:40px; padding:9px 13px; border:1px solid #0a96741a; border-radius:7px; background:linear-gradient(115deg,#00936f,#00694f); color:#fff !important; font-size:13px; font-weight:800; line-height:1.3; text-decoration:none; box-shadow:inset 0 1px 0 #ffffff14,0 2px 4px #0073520d; transition:background .18s,box-shadow .18s; }
.magistr-results .er-open:hover { background:linear-gradient(115deg,#008765,#005e47); box-shadow:0 3px 8px #00735220; }
.magistr-results .er-open svg { width:14px; height:14px; flex:0 0 auto; }
.magistr-results :is(.er-open,.er-reset):focus-visible { outline:3px solid #5dd7aa; outline-offset:3px; }
.magistr-results .er-empty { border:1px solid #dce6e1; border-radius:17px; padding:35px 22px; background:#fff; text-align:center; }
.magistr-results .er-empty h2 { color:#17392a; }
.magistr-results .er-empty p { color:#78867e; }
.magistr-results.er-loading { display:flex; align-items:center; justify-content:center; flex-direction:column; gap:12px; }
@media(min-width:1024px) {
  .magistr-results .er-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
  .magistr-results .er-stats { grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }
  .magistr-results .er-filter-grid { grid-template-columns:minmax(0,1.5fr) repeat(2,minmax(0,1fr)); }
  .magistr-results .er-search { grid-column:auto; }
}
@media(min-width:1024px) and (max-width:1279px) {
  .magistr-results .er-stat { padding:13px 11px; gap:7px; }
  .magistr-results .er-stat-label { gap:7px; }
  .magistr-results .er-stat-label svg { width:17px; height:17px; flex-basis:17px; }
  .magistr-results .er-stat-label span { font-size:11px; }
  .magistr-results .er-stat-value { font-size:18px; }
}
@media(max-width:639px) {
  .magistr-results { padding:24px 15px 30px; }
  .magistr-results .er-title { font-size:29px; }
  .magistr-results .er-subtitle { font-size:13px; margin-top:9px; }
  .magistr-results .er-intro { margin-bottom:28px; }
  .magistr-results .er-eyebrow { font-size:11px; margin-bottom:11px; }
  .magistr-results .er-stats { gap:9px; margin-bottom:24px; }
  .magistr-results .er-stat { min-height:66px; padding:12px; gap:7px; border-radius:13px; }
  .magistr-results .er-stat-label { gap:7px; }
  .magistr-results .er-stat-label svg { width:17px; height:17px; flex-basis:17px; }
  .magistr-results .er-stat-label span { font-size:11px; }
  .magistr-results .er-stat-value { font-size:17px; }
  .magistr-results .er-filters { padding:13px; border-radius:16px; }
  .magistr-results .er-filter-grid { gap:8px; }
  .magistr-results .er-control { min-height:42px; font-size:13px; padding-right:7px; }
  .magistr-results .er-card { padding:13px; border-radius:14px; }
  .magistr-results .er-card-top { gap:10px; }
  .magistr-results .er-card-title { font-size:18px; }
  .magistr-results .er-meta { font-size:10px; gap:3px 8px; margin-top:6px; }
  .magistr-results .er-score { font-size:18px; padding:5px 8px; }
  .magistr-results .er-score-percent { font-size:11px; }
  .magistr-results .er-correct-total { font-size:10px; }
}
@media(max-width:359px) {
  .magistr-results { padding-inline:12px; }
  .magistr-results .er-title { font-size:27px; }
  .magistr-results .er-stat { padding:11px 9px; gap:5px; }
  .magistr-results .er-stat-label { gap:5px; }
  .magistr-results .er-stat-label svg { width:15px; height:15px; flex-basis:15px; }
  .magistr-results .er-stat-label span { font-size:10px; }
  .magistr-results .er-stat-value { font-size:15px; }
  .magistr-results .er-control { font-size:12px; padding-left:9px; }
  .magistr-results .er-search-control { padding-left:35px; }
  .magistr-results .er-card { padding:12px; }
  .magistr-results .er-card-title { font-size:16px; }
  .magistr-results .er-meta { gap:3px 7px; }
  .magistr-results .er-score { font-size:17px; padding:5px 7px; }
  .magistr-results .er-counts { gap:4px; }
  .magistr-results .er-count { padding:4px 5px; font-size:10px; }
  .magistr-results .er-open { min-height:36px; padding:8px 10px; font-size:12px; gap:5px; }
}
@media(prefers-reduced-motion:reduce) { .magistr-results :is(.er-control,.er-open) { transition:none; } }
`;

const apiUrl = import.meta.env.VITE_API_URL;
const DATE_FORMATTER = new Intl.DateTimeFormat("az-AZ", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Baku",
});
const SCORE_FORMATTER = new Intl.NumberFormat("az-AZ", {
  maximumFractionDigits: 1,
});
const getScore = (score) => {
  const value = Number(score);
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
};
const getCount = (count) => {
  const value = Number(count);
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
};
const getScoreInfo = (score) => {
  if (score >= 80) {
    return {
      label: "Əla nəticə",
      badge: "bg-[#86efac]/35 text-[#14532d]",
      bar: "bg-[#16a34a]",
    };
  }
  if (score >= 60) {
    return {
      label: "Yaxşı nəticə",
      badge: "bg-amber-50 text-amber-800",
      bar: "bg-amber-500",
    };
  }
  return {
    label: "İnkişaf etmək olar",
    badge: "bg-rose-50 text-rose-700",
    bar: "bg-rose-400",
  };
};
const getSubmittedTime = (result) => {
  if (!result.submittedAt) return 0;
  const timestamp = new Date(result.submittedAt).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};
const formatDate = (date) => {
  if (!date) return "Tarix göstərilməyib";
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime())
    ? DATE_FORMATTER.format(parsed)
    : "Tarix göstərilməyib";
};
const normalizeSearch = (value) =>
  String(value || "")
    .normalize("NFC")
    .toLocaleLowerCase("az-AZ")
    .trim();
const getExam = (result) =>
  result.examId && typeof result.examId === "object" ? result.examId : {};
const getSubjects = (exam) => [
  ...new Set(
    (Array.isArray(exam.subjects) ? exam.subjects : [])
      .filter((subject) => typeof subject === "string")
      .map((subject) => subject.trim())
      .filter(Boolean),
  ),
];
const selectClasses = "er-control";
const selectClassesForSearch = "er-control er-search-control";
const ResultCard = ({ result, onOpen }) => {
  const exam = getExam(result);
  const title = exam.title || "Sınaq";
  const score = getScore(result.score);
  const scoreInfo = getScoreInfo(score);
  const correct = getCount(result.correctCount);
  const wrong = getCount(result.wrongCount);
  const unanswered = getCount(result.unansweredCount);
  const total = getCount(result.totalQuestions);
  const subjects = getSubjects(exam);
  return (
    <article className="er-card">
      <div className="er-card-top">
        <div className="er-card-copy">
          <h2 title={title} className="er-card-title">
            {title}
          </h2>
          <div className="er-meta">
            <span className="er-meta-item">
              <FiCalendar size={11} aria-hidden="true" />
              {formatDate(result.submittedAt)}
            </span>
            {subjects.length > 0 && (
              <span title={subjects.join(", ")} className="er-meta-item">
                <FiBookOpen size={11} className="shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {subjects.length > 1 ? "Ümumi" : subjects[0]}
                </span>
              </span>
            )}
          </div>
        </div>
        <div className="er-score-wrap">
          <p
            aria-label={`Nəticə: ${SCORE_FORMATTER.format(score)} faiz. ${scoreInfo.label}`}
            title={scoreInfo.label}
            className={`er-score ${scoreInfo.badge}`}
          >
            {SCORE_FORMATTER.format(score)}
            <span className="er-score-percent">%</span>
          </p>
          <p
            className="er-correct-total"
            aria-label={`${total} sualdan ${correct} doğru cavab`}
          >
            {correct}/{total} doğru
          </p>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label={`${title}: ümumi nəticə`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        className="er-progress"
      >
        <div
          className={`er-progress-fill ${scoreInfo.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="er-card-footer">
        <div className="er-counts">
          {[
            {
              label: "Doğru",
              value: correct,
              Icon: FiCheck,
              color: "bg-green-50 text-green-700",
            },
            {
              label: "Yanlış",
              value: wrong,
              Icon: FiX,
              color: "bg-rose-50 text-rose-700",
            },
            {
              label: "Boş",
              value: unanswered,
              Icon: FiMinus,
              color: "bg-slate-100 text-slate-600",
            },
          ].map(({ label, value, Icon, color }) => (
            <span
              key={label}
              title={`${label}: ${value}`}
              aria-label={`${label}: ${value}`}
              className={`er-count ${color}`}
            >
              <Icon size={11} aria-hidden="true" />
              <span className="sr-only">{label}: </span>
              {value}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onOpen(result._id)}
          aria-label={`${title}: nəticəyə bax`}
          className="er-open"
        >
          Nəticəyə bax <FiArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
export default function ExamResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  useEffect(() => {
    let cancelled = false;
    const loadResults = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login", { replace: true });
          return;
        }
        const response = await axios.get(`${apiUrl}/exam-results`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (cancelled) return;
        const data = response.data;
        if (!data?.success || !Array.isArray(data.results)) {
          setResults([]);
          setError(data?.message || "Nəticələr yüklənərkən xəta baş verdi.");
          return;
        }
        setResults(data.results);
      } catch (requestError) {
        if (cancelled) return;
        if (requestError.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setResults([]);
        setError(
          requestError.response?.data?.message ||
            "Nəticələr yüklənərkən xəta baş verdi.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    loadResults();
    return () => {
      cancelled = true;
    };
  }, [navigate, reloadKey]);
  const statistics = useMemo(() => {
    const scores = results.map((result) => getScore(result.score));
    return {
      total: results.length,
      average: scores.length
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0,
      best: scores.length
        ? scores.reduce((best, score) => Math.max(best, score), 0)
        : 0,
      correct: results.reduce(
        (sum, result) => sum + getCount(result.correctCount),
        0,
      ),
    };
  }, [results]);
  const filteredResults = useMemo(() => {
    const words = normalizeSearch(search).split(/\s+/).filter(Boolean);
    const rows = results.filter((result) => {
      const exam = getExam(result);
      const score = getScore(result.score);
      if (scoreFilter === "excellent" && score < 80) {
        return false;
      }
      if (scoreFilter === "good" && (score < 60 || score >= 80)) {
        return false;
      }
      if (scoreFilter === "improve" && score >= 60) {
        return false;
      }
      const searchableText = normalizeSearch(
        [exam.title || "Sınaq", ...getSubjects(exam)].join(" "),
      );
      return words.every((word) => searchableText.includes(word));
    });
    return rows.sort((a, b) => {
      if (sort === "highest") {
        return (
          getScore(b.score) - getScore(a.score) ||
          getSubmittedTime(b) - getSubmittedTime(a)
        );
      }
      if (sort === "lowest") {
        return (
          getScore(a.score) - getScore(b.score) ||
          getSubmittedTime(b) - getSubmittedTime(a)
        );
      }
      if (sort === "oldest") {
        return getSubmittedTime(a) - getSubmittedTime(b);
      }
      return getSubmittedTime(b) - getSubmittedTime(a);
    });
  }, [results, search, scoreFilter, sort]);
  const statisticCards = [
    {
      label: "Tamamlanan",
      value: statistics.total,
      Icon: FiFileText,
    },
    {
      label: "Orta nəticə",
      value: results.length
        ? `${SCORE_FORMATTER.format(statistics.average)}%`
        : "—",
      Icon: FiTrendingUp,
    },
    {
      label: "Doğruluq faizi",
      value: results.some((result) => Number(result.totalQuestions) > 0)
        ? `${SCORE_FORMATTER.format(
            (results.reduce(
              (total, result) => total + (Number(result.correctCount) || 0),
              0,
            ) /
              results.reduce(
                (total, result) => total + (Number(result.totalQuestions) || 0),
                0,
              )) *
              100,
          )}%`
        : "—",
      Icon: FiAward,
    },
    {
      label: "Doğru cavab nisbəti",
      value: `${statistics.correct}/${results.reduce(
        (total, result) => total + (Number(result.totalQuestions) || 0),
        0,
      )}`,
      Icon: FiCheck,
    },
  ];
  const resetFilters = () => {
    setSearch("");
    setScoreFilter("all");
    setSort("newest");
  };
  if (loading) {
    return (
      <div role="status" className="magistr-results er-loading">
        <style>{RESULTS_STYLES}</style>
        <FiLoader
          size={28}
          className="animate-spin text-[#16a34a] motion-reduce:animate-none"
          aria-hidden="true"
        />
        <p className="m-0 text-sm text-gray-500">Nəticələr yüklənir...</p>
      </div>
    );
  }
  return (
    <main lang="az" className="magistr-results">
      <style>{RESULTS_STYLES}</style>
      <div className="er-wrap">
        {/* Başlıq */}
        <header className="er-intro">
          <div className="min-w-0">
            <span className="er-eyebrow">
              <FiAward size={13} />
              Nəticələr
            </span>
            <h1 className="er-title">Sınaq nəticələrim</h1>
            <p className="er-subtitle">
              Nəticələrini izlə, cavablarını təhlil et.
            </p>
          </div>
        </header>
        {/* Xəta */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-red-100 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="border-0 bg-transparent p-0 font-semibold text-red-700 underline underline-offset-4"
            >
              Yenidən yoxla
            </button>
          </div>
        )}
        {!error && (
          <>
            {/* Yığcam statistika */}
            <div className="er-stats">
              {statisticCards.map(({ label, value, Icon }) => (
                <div key={label} className="er-stat">
                  <div className="er-stat-label">
                    <Icon
                      size={15}
                      className="shrink-0 text-[#16a34a]"
                      aria-hidden="true"
                    />
                    <span className="text-xs leading-4 text-gray-500">
                      {label}
                    </span>
                  </div>
                  <span className="er-stat-value">{value}</span>
                </div>
              ))}
            </div>
            {results.length > 0 ? (
              <>
                {/* Axtarış və filtrlər */}
                <section
                  aria-label="Nəticələrin axtarışı və filtrləri"
                  className="er-filters"
                >
                  <div className="er-filter-grid">
                    <div className="er-search">
                      <FiSearch
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        aria-label="Sınaq adı və ya fənn üzrə axtar"
                        placeholder="Sınaq və ya fənn axtar..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className={`${selectClassesForSearch}`}
                      />
                    </div>
                    <select
                      aria-label="Nəticəyə görə filtr"
                      value={scoreFilter}
                      onChange={(event) => setScoreFilter(event.target.value)}
                      className={selectClasses}
                    >
                      <option value="all">Bütün nəticələr</option>
                      <option value="excellent">80–100%</option>
                      <option value="good">60–80%-dən az</option>
                      <option value="improve">60%-dən az</option>
                    </select>
                    <select
                      aria-label="Sıralama"
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                      className={selectClasses}
                    >
                      <option value="newest">Ən yeni</option>
                      <option value="oldest">Ən köhnə</option>
                      <option value="highest">Ən yüksək nəticə</option>
                      <option value="lowest">Ən aşağı nəticə</option>
                    </select>
                  </div>
                </section>
                <div className="er-summary">
                  <p aria-live="polite" className="m-0 text-xs text-gray-500">
                    {filteredResults.length} nəticə
                  </p>
                  {(search || scoreFilter !== "all" || sort !== "newest") && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="er-reset"
                    >
                      <FiX size={13} />
                      Filtrləri sıfırla
                    </button>
                  )}
                </div>
                {filteredResults.length > 0 ? (
                  <div className="er-grid">
                    {filteredResults.map((result) => (
                      <ResultCard
                        key={result._id}
                        result={result}
                        onOpen={(id) => navigate(`/exam-result/${id}`)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="er-empty">
                    <FiSearch
                      size={28}
                      className="mx-auto mb-3 text-[#16a34a]"
                      aria-hidden="true"
                    />
                    <h2 className="m-0 text-lg font-semibold text-[#14532d]">
                      Uyğun nəticə tapılmadı
                    </h2>
                    <p className="mb-0 mt-2 text-sm text-gray-500">
                      Axtarışı və ya filtr seçimini dəyiş.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="er-empty">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#86efac]/25 text-[#16a34a]">
                  <FiAward size={27} aria-hidden="true" />
                </div>
                <h2 className="m-0 text-xl font-semibold text-[#14532d]">
                  İlk nəticən səni gözləyir
                </h2>
                <p className="mx-auto mb-0 mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Bir sınağı tamamla. Nəticən və cavab analizin burada
                  görünəcək.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/exams")}
                  className="er-open mt-5"
                >
                  Sınaqlara bax
                  <FiArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
