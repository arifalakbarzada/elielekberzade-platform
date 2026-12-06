import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiFileText,
  FiLoader,
  FiRefreshCw,
} from "react-icons/fi";
import { FaThumbtack } from "react-icons/fa";
import { getPublishedExams, startExamSession } from "../../../services/base.js";
export const EXAM_TYPE_LABELS = {
  general: "Ümumi sınaq",
  topic: "Mövzu sınağı",
};
export const FILTERS = [
  { key: "all", label: "Hamısı" },
  { key: "completed", label: "İşlənib" },
  { key: "uncompleted", label: "İşlənməyib" },
];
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
export const EXAM_STYLES = `
@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}

.magistr-exams-page {
  min-width: 0;
  color: #102522;
  background: #effcf7;
  font-family: 'MagistrNunitoSans', 'Segoe UI', sans-serif !important;
  -webkit-font-smoothing: antialiased;
}
.magistr-exams-page :is(h1,h2,h3,h4,p,a,button,input,select,textarea,label,span,dt,dd,strong,small,td,th) {
  font-family: 'MagistrNunitoSans', 'Segoe UI', sans-serif !important;
}
.magistr-exams-page :is(h1,h2,h3,h4) { font-weight: 800 !important; }
.magistr-exams-page *, .magistr-exams-page *::before, .magistr-exams-page *::after { box-sizing: border-box; }
.ex-input {
  display: block; width: 100%; min-width: 0; min-height: 44px; margin: 0;
  border: 1px solid #d7ebe2; border-radius: 12px; background-color: #fff;
  padding: 10px 12px; color: #173d30; font-size: 14px; line-height: 22px;
  outline: none; transition: border-color .18s, box-shadow .18s;
}
.ex-input:focus { border-color: #0da87a; box-shadow: 0 0 0 3px #10b9811a; }
.ex-input::placeholder { color: #81928b; opacity: 1; }
.ex-input-search { padding-left: 38px; padding-right: 12px; }
.ex-secondary {
  display: inline-flex; min-height: 40px; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid #d7ebe2; border-radius: 12px; background: #fff; padding: 9px 13px;
  font-size: 12px; font-weight: 750; line-height: 20px; color: #21604d; text-decoration: none;
  transition: background .18s, border-color .18s, box-shadow .18s;
}
.ex-secondary:hover:not(:disabled) { background: #e4f8ee; border-color: #abe1c8; color: #174e3c; }
.ex-secondary:focus-visible { outline: 3px solid #9de7c8; outline-offset: 2px; }
.ex-secondary:disabled { cursor: not-allowed; opacity: .5; }
.ex-card {
  min-width: 0; height: 100%; display: flex; flex-direction: column; gap: 12px;
  padding: 13px; border: 1px solid #d9ece3; border-radius: 17px; background: #fff;
  box-shadow: 0 3px 10px #145b3710;
  transition: box-shadow .2s, border-color .2s;
}
.ex-card:hover { border-color: #b5dfcb; box-shadow: 0 7px 20px #145b3715; }
.ex-card-main { display: grid; grid-template-columns: minmax(0,clamp(100px,38%,202px)) minmax(0,1fr); gap: 16px; flex: 1; min-width: 0; }
.ex-card-thumbnail {
  position: relative; isolation: isolate; min-width: 0; min-height: 158px; align-self: stretch;
  overflow: hidden; border-radius: 13px; background: #e8f8ef;
}
.ex-thumbnail-image, .ex-thumbnail-placeholder { position: absolute; inset: 0; overflow: hidden; }
.ex-thumbnail-image img { width: 100%; height: 100%; object-fit: cover; object-position: center; }
.ex-thumbnail-placeholder { display: flex; align-items: center; justify-content: center; color: #12a478; background: linear-gradient(140deg,#ecfaf2,#d7f3e4); }
.ex-card-statuses { position: absolute; z-index: 1; top: 8px; left: 8px; right: 7px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 4px; }
.ex-card-status, .ex-card-new, .ex-card-pin {
  display: inline-flex; align-items: center; gap: 5px; max-width: 100%; width: max-content;
  border-radius: 100px; padding: 5px 9px; color: #153c30; background: #fffffff5;
  font-size: 10px; font-weight: 800; line-height: 14px; white-space: nowrap;
  box-shadow: 0 1px 4px #102f2614;
}
.ex-card-status svg, .ex-card-pin svg { flex-shrink: 0; }
.ex-card-status.is-completed { color: #0b6040; background: #77efb1; }
.ex-card-new { color: #fff; background: #079e70; }
.ex-card-pin { position: absolute; z-index: 1; bottom: 8px; left: 8px; max-width: calc(100% - 16px); background: #ecfff3f5; }
.ex-card-details { min-width: 0; padding: 2px 0; }
.ex-card-type { display: inline-flex; align-items: center; max-width: 100%; padding: 4px 9px; border-radius: 7px; background: #eafbf2; color: #255340; font-size: 11px; font-weight: 750; line-height: 16px; }
.ex-card .ex-card-title { margin: 8px 0 0; color: #0e1823; font-size: clamp(16px,1.55vw,21px); font-weight: 800; line-height: 1.24; letter-spacing: -.025em; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ex-card-meta { display: flex; flex-direction: column; gap: 7px; padding: 0; margin: 13px 0 0; }
.ex-card-meta-row { display: flex; align-items: flex-start; min-width: 0; gap: 8px; font-size: 12px; line-height: 19px; }
.ex-card-meta-row > svg { width: 17px; height: 17px; margin-top: 1px; color: #12a477; flex: 0 0 17px; }
.ex-card-meta-text { display: flex; align-items: flex-start; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
.ex-card-meta-row dt { flex-shrink: 0; display: inline; margin: 0; color: #6f7a82; font-weight: 500; }
.ex-card-meta-row dd { min-width: 0; display: inline; margin: 0; color: #173d31; font-weight: 750; }
.ex-card-meta-row .ex-card-deadline-date, .ex-card-meta-row .ex-card-deadline-time { display: inline-block; }
.ex-card-deadline-time { margin-left: 5px; }
.ex-card-meta-row.ex-deadline-expired > svg, .ex-card-meta-row.ex-deadline-expired dd { color: #b42334; }
.ex-card-meta-row.ex-deadline-urgent > svg, .ex-card-meta-row.ex-deadline-urgent dd { color: #a36510; }
.ex-card-meta-row.ex-deadline-normal > svg { color: #185d48; }
.ex-card-start {
  display: flex; width: 100%; min-height: 45px; flex-shrink: 0; align-items: center; justify-content: center; gap: 9px;
  margin: 0; border: 0; border-radius: 12px; padding: 11px 14px;
  background: linear-gradient(110deg,#10b981,#009468); color: #fff !important;
  font-size: 16px; font-weight: 800; line-height: 22px; text-align: center;
  cursor: pointer; transition: filter .2s, box-shadow .2s;
}
.ex-card-start:hover:not(:disabled) { filter: brightness(.95); box-shadow: 0 4px 12px #05966a26; }
.ex-card-start:focus-visible { outline: 3px solid #7fe4b6; outline-offset: 3px; }
.ex-card-start:disabled { cursor: not-allowed; opacity: .5; }
.ex-card-start svg { flex-shrink: 0; }
.ex-loading { display: flex; min-height: 60vh; align-items: center; justify-content: center; flex-direction: column; gap: 12px; padding: 24px; }
.ex-loading p { margin: 0; color: #667b71; font-size: 14px; }
.ex-loading > svg { color: #0ba779; }
.ex-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid #fecdd3; border-radius: 13px; padding: 12px 14px; margin: 0 0 20px; background: #fff1f2; }
.ex-error p { margin: 0; color: #a6263a; font-size: 14px; line-height: 23px; }
.ex-error button { display: inline-flex; min-height: 36px; align-items: center; gap: 7px; border: 0; border-radius: 8px; padding: 6px 8px; background: transparent; color: #a6263a; font-size: 12px; font-weight: 750; }
.ex-error button:disabled { opacity: .5; }
.ex-empty { min-width: 0; border: 1px solid #d7ebe1; border-radius: 17px; padding: 32px 20px; background: #fff; text-align: center; }
.ex-empty > svg { display: block; margin: 0 auto 12px; color: #0ba779; }
.ex-empty h3 { margin: 0; color: #183f31; font-size: 17px; font-weight: 800; }
.ex-empty p { margin: 8px 0 0; color: #728178; font-size: 14px; line-height: 23px; }
@media (min-width: 480px) {
  .ex-card { padding: 15px; gap: 13px; border-radius: 18px; }
  .ex-card-main { gap: 20px; }
  .ex-card-thumbnail { min-height: 176px; }
  .ex-card-status, .ex-card-new, .ex-card-pin { font-size: 11px; line-height: 16px; padding: 5px 10px; }
  .ex-card-meta-row { font-size: 13px; line-height: 20px; }
  .ex-card-meta { gap: 8px; margin-top: 17px; }
  .ex-card-type { font-size: 12px; line-height: 17px; }
  .ex-card .ex-card-title { font-size: 21px; }
  .ex-card-start { min-height: 48px; font-size: 17px; }
}
@media (max-width: 379px) {
  .ex-card { padding: 10px; gap: 10px; border-radius: 15px; }
  .ex-card-main { gap: 10px; }
  .ex-card-thumbnail { min-height: 154px; border-radius: 10px; }
  .ex-card-statuses { top: 6px; left: 5px; right: 5px; }
  .ex-card-status, .ex-card-new, .ex-card-pin { padding: 4px 6px; font-size: 9px; gap: 3px; }
  .ex-card-pin { left: 5px; bottom: 6px; max-width: calc(100% - 10px); }
  .ex-card-type { padding: 3px 6px; font-size: 10px; line-height: 15px; }
  .ex-card .ex-card-title { margin-top: 7px; font-size: 16px; }
  .ex-card-meta { margin-top: 10px; gap: 5px; }
  .ex-card-meta-row { gap: 5px; font-size: 11px; line-height: 17px; }
  .ex-card-meta-row > svg { width: 14px; height: 14px; flex-basis: 14px; }
  .ex-card-start { min-height: 43px; font-size: 15px; padding: 10px; }
}
@media (prefers-reduced-motion: reduce) { .ex-card, .ex-card-start, .ex-secondary, .ex-input { transition: none; } }
`;
export const ExamStyles = () => <style>{EXAM_STYLES}</style>;

export const INPUT_CLASS = "ex-input";
export const SEARCH_CLASS = "ex-input ex-input-search";
export const SECONDARY_BUTTON_CLASS = "ex-secondary";
const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
const DATE_FORMATTER = new Intl.DateTimeFormat("az-AZ", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Baku",
});
const TIME_FORMATTER = new Intl.DateTimeFormat("az-AZ", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Baku",
});
const START_ERROR_MESSAGES = {
  EXAM_ALREADY_COMPLETED: "Bu sınağı artıq tamamlamısınız.",
  EXAM_SESSION_EXPIRED: "Bu sınağın müddəti başa çatıb.",
  EXAM_REACTIVATION_REQUIRED:
    "Bu sınağı yenidən başlatmaq üçün administrator tərəfindən aktivləşdirilməlidir.",
  VERIFICATION_REQUIRED: "Bu sınaq yalnız təsdiqlənmiş tələbələr üçün açıqdır.",
  ACCOUNT_INACTIVE: "Hesabınız aktiv deyil.",
};
export const getExamType = (exam) => exam.examType ?? "general";
export const getExamTypeLabel = (exam) =>
  EXAM_TYPE_LABELS[getExamType(exam)] || "Digər sınaq";
export const isPinnedExam = (exam) =>
  typeof exam.isPinned === "boolean"
    ? exam.isPinned
    : exam.pinSlot === 1 || exam.pinSlot === 2;
export const normalizeSearch = (value) =>
  String(value ?? "")
    .normalize("NFC")
    .toLocaleLowerCase("az-AZ")
    .trim();
export const getSubjects = (exam) => [
  ...new Set(
    (Array.isArray(exam.subjects) ? exam.subjects : [])
      .filter((subject) => typeof subject === "string")
      .map((subject) => subject.trim())
      .filter(Boolean),
  ),
];
const getSubjectLabel = (exam) => {
  const subjects = getSubjects(exam);
  return subjects.length > 1 ? "Ümumi" : subjects[0] || "Göstərilməyib";
};
export const getQuestionCount = (exam) => {
  if (Number.isInteger(exam.questionCount) && exam.questionCount >= 0) {
    return exam.questionCount;
  }
  if (Number.isInteger(exam.totalQuestions) && exam.totalQuestions >= 0) {
    return exam.totalQuestions;
  }
  if (Array.isArray(exam.questions)) {
    return exam.questions.length;
  }
  if (!Array.isArray(exam.sections)) {
    return null;
  }
  return exam.sections.reduce((total, section) => {
    const start = Number(section?.startQuestion);
    const end = Number(section?.endQuestion);
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < 1 ||
      end < start
    ) {
      return total;
    }
    return total + end - start + 1;
  }, 0);
};
export const getDeadlineInfo = (deadline, now) => {
  const empty = {
    date: "Yoxdur",
    time: "",
    text: "Yoxdur",
    expired: false,
    urgent: false,
  };
  if (!deadline) return empty;
  const timestamp = new Date(deadline).getTime();
  if (!Number.isFinite(timestamp)) {
    return {
      ...empty,
      date: "Göstərilməyib",
      text: "Göstərilməyib",
    };
  }
  const date = DATE_FORMATTER.format(timestamp);
  const time = TIME_FORMATTER.format(timestamp);
  const remaining = timestamp - now;
  return {
    date,
    time,
    text: `${date}, ${time}`,
    expired: remaining <= 0,
    urgent: remaining > 0 && remaining <= 3 * 24 * 60 * 60 * 1000,
  };
};
const isNewExam = (exam, now) => {
  if (exam.isCompleted === true || !exam.createdAt) {
    return false;
  }
  const createdAt = new Date(exam.createdAt).getTime();
  const age = now - createdAt;
  return Number.isFinite(createdAt) && age >= 0 && age < TWO_DAYS_MS;
};
/*
 * Overview və siyahı səhifəsi eyni service funksiyalarından istifadə edir.
 */
export const useExams = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [startError, setStartError] = useState("");
  const [startingExamId, setStartingExamId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(Date.now());
  const mountedRef = useRef(false);
  const startLockRef = useRef(false);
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
    const load = async () => {
      setLoading(true);
      setLoadError("");
      setStartError("");
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login", { replace: true });
          return;
        }
        const data = await getPublishedExams(token);
        if (cancelled) return;
        const rows = Array.isArray(data) ? data : data?.exams;
        if (!Array.isArray(rows)) {
          throw new Error(
            data?.message || "Sınaqlar yüklənərkən xəta baş verdi.",
          );
        }
        setExams(
          rows.filter((exam) => exam && typeof exam === "object" && exam._id),
        );
        setNow(Date.now());
      } catch (error) {
        if (cancelled) return;
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setExams([]);
        setLoadError(
          error.response?.data?.message ||
            error.message ||
            "Sınaqlar yüklənərkən xəta baş verdi.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [navigate, reloadKey]);
  const refresh = () => {
    if (startLockRef.current || loading) return;
    setReloadKey((value) => value + 1);
  };
  const startExam = async (exam) => {
    if (startLockRef.current) return;
    if (getDeadlineInfo(exam.deadline, Date.now()).expired) {
      setNow(Date.now());
      setStartError("Bu sınağın son tarixi keçib.");
      return;
    }
    startLockRef.current = true;
    setStartingExamId(exam._id);
    setStartError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login", { replace: true });
        return;
      }
      const data = await startExamSession(exam._id, token);
      if (!mountedRef.current) return;
      const sessionToken = data?.session?.token;
      if (!sessionToken || typeof sessionToken !== "string") {
        setStartError(data?.message || "Sınaq başladılarkən xəta baş verdi.");
        return;
      }
      localStorage.setItem(`examSessionToken_${exam._id}`, sessionToken);
      navigate(`/exam-answers/${sessionToken}`);
    } catch (error) {
      if (!mountedRef.current) return;
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }
      const body = error.response?.data;
      const knownMessage = Object.prototype.hasOwnProperty.call(
        START_ERROR_MESSAGES,
        body?.code,
      )
        ? START_ERROR_MESSAGES[body.code]
        : "";
      setStartError(
        knownMessage || body?.message || "Sınaq başladılarkən xəta baş verdi.",
      );
    } finally {
      startLockRef.current = false;
      if (mountedRef.current) {
        setStartingExamId(null);
      }
    }
  };
  return {
    exams,
    loading,
    loadError,
    startError,
    now,
    startingExamId,
    refresh,
    startExam,
  };
};
const ExamThumbnail = ({ exam }) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const showImage = Boolean(
    exam.thumbnailUrl && failedUrl !== exam.thumbnailUrl,
  );
  return showImage ? (
    <div className="ex-thumbnail-image">
      <img
        src={exam.thumbnailUrl}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(exam.thumbnailUrl)}
      />
    </div>
  ) : (
    <div className="ex-thumbnail-placeholder">
      <FiBookOpen size={38} aria-hidden="true" />
    </div>
  );
};
export const ExamCard = ({ exam, now, startingExamId, onStart }) => {
  const deadline = getDeadlineInfo(exam.deadline, now);
  const completed = exam.isCompleted === true;
  const pinned = isPinnedExam(exam);
  const starting = startingExamId === exam._id;
  const subjects = getSubjects(exam);
  const deadlineColor = deadline.expired
    ? "ex-deadline-expired"
    : deadline.urgent
      ? "ex-deadline-urgent"
      : "ex-deadline-normal";
  return (
    <article className="ex-card">
      <div className="ex-card-main">
        <div className="ex-card-thumbnail">
          <ExamThumbnail exam={exam} />
          <div className="ex-card-statuses">
            <span
              className={`ex-card-status${completed ? " is-completed" : ""}`}
            >
              {completed && <FiCheckCircle size={13} aria-hidden="true" />}
              {completed ? "İşlənib" : "İşlənməyib"}
            </span>
            {isNewExam(exam, now) && <span className="ex-card-new">Yeni</span>}
          </div>
          {pinned && (
            <span className="ex-card-pin">
              <FaThumbtack size={10} aria-hidden="true" />
              Sabitlənib
            </span>
          )}
        </div>
        <div className="ex-card-details">
          <span className="ex-card-type">{getExamTypeLabel(exam)}</span>
          <h3 title={exam.title} className="ex-card-title">
            {exam.title || "Adsız sınaq"}
          </h3>
          <dl className="ex-card-meta">
            <div className="ex-card-meta-row">
              <FiBookOpen aria-hidden="true" />
              <div className="ex-card-meta-text">
                <dt>Fənn: </dt>
                <dd title={subjects.join(", ")}>{getSubjectLabel(exam)}</dd>
              </div>
            </div>
            <div className="ex-card-meta-row">
              <FiFileText aria-hidden="true" />
              <div className="ex-card-meta-text">
                <dt>Sual sayı: </dt>
                <dd>{getQuestionCount(exam) ?? "—"}</dd>
              </div>
            </div>
            <div className={`ex-card-meta-row ${deadlineColor}`}>
              <FiCalendar aria-hidden="true" />
              <div className="ex-card-meta-text">
                <dt>Son tarix: </dt>
                <dd title={deadline.text}>
                  <span className="ex-card-deadline-date">{deadline.date}</span>
                  {deadline.time && (
                    <span className="ex-card-deadline-time">
                      {deadline.time}
                    </span>
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
      <button
        type="button"
        disabled={deadline.expired || startingExamId !== null}
        aria-busy={starting}
        onClick={() => onStart(exam)}
        className="ex-card-start"
      >
        {starting ? (
          <>
            <FiLoader
              size={18}
              className="animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Başladılır...
          </>
        ) : deadline.expired ? (
          "Müddəti başa çatıb"
        ) : (
          <>
            Sınağa başla
            <FiArrowRight size={19} aria-hidden="true" />
          </>
        )}
      </button>
    </article>
  );
};
export const ExamsLoading = () => (
  <div role="status" className="magistr-exams-page ex-loading">
    <ExamStyles />
    <FiLoader
      size={28}
      className="animate-spin motion-reduce:animate-none"
      aria-hidden="true"
    />
    <p>Sınaqlar yüklənir...</p>
  </div>
);
export const ExamsError = ({ message, onRetry, disabled = false }) => {
  if (!message) return null;
  return (
    <div role="alert" className="ex-error">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} disabled={disabled}>
          <FiRefreshCw size={14} aria-hidden="true" />
          Yenidən yoxla
        </button>
      )}
    </div>
  );
};
export const EmptyExams = ({
  title = "Hazırda sınaq yoxdur",
  description = "Yeni sınaqlar əlavə edildikdə burada görünəcək.",
  children,
}) => (
  <div className="ex-empty">
    <FiBookOpen size={28} aria-hidden="true" />
    <h3>{title}</h3>
    <p>{description}</p>
    {children}
  </div>
);
