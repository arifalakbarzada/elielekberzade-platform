import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    FiArrowLeft,
    FiArrowRight,
    FiBookOpen,
    FiCalendar,
    FiCheck,
    FiChevronDown,
    FiClock,
    FiFileText,
    FiLoader,
    FiMinus,
    FiRefreshCw,
    FiX,
} from "react-icons/fi";
import { getExamResult } from "../../../../services/base";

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
const RESULT_DETAIL_CSS = `@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.magistr-result-detail {
  --rd-green: #008362;
  --rd-ink: #172c37;
  --rd-muted: #627580;
  min-width: 0;
  min-height: 100vh;
  padding: 18px 24px 32px;
  background: #edf9f5;
  color: var(--rd-ink);
  font-family: 'MagistrNunitoSans', sans-serif !important;
  font-synthesis: none;
  -webkit-font-smoothing: antialiased;
}
.magistr-result-detail *, .magistr-result-detail *::before, .magistr-result-detail *::after { box-sizing: border-box; }
.magistr-result-detail :where(button, h1, h2, h3, p, span) { font-family: inherit !important; }
.magistr-result-detail button { cursor: pointer; }
.magistr-result-detail button:focus-visible, .magistr-result-detail summary:focus-visible { outline: 3px solid #48cda4; outline-offset: 3px; }
.magistr-result-detail .rd-container { width: 100%; max-width: 1160px; min-width: 0; margin: 0 auto; }
.magistr-result-detail .rd-back { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; margin: 0 0 12px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: #586d76; font-size: 14px; font-weight: 650; transition: color .18s ease; }
.magistr-result-detail .rd-back:hover { color: var(--rd-green); }
.magistr-result-detail .rd-hero { position: relative; isolation: isolate; display: grid; grid-template-columns: minmax(0, 1fr) 174px; grid-template-areas: 'copy score' 'meta score'; gap: 14px 24px; overflow: hidden; padding: 25px 26px; border: 1px solid #07755d; border-radius: 16px; background: linear-gradient(110deg, #004c3c 0%, #006a53 60%, #007259 100%); box-shadow: 0 5px 15px #00583d08; }
.magistr-result-detail .rd-hero::before { content: ''; position: absolute; z-index: -1; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 13% -40%, transparent 56%, #8eefd808 56.2%, #8eefd808 72%, transparent 72.2%), linear-gradient(120deg, transparent 62%, #002c2618 62.1%, transparent 92%); }
.magistr-result-detail .rd-hero-copy { grid-area: copy; min-width: 0; align-self: center; text-align: left; }
.magistr-result-detail .rd-complete { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; margin-bottom: 12px; padding: 5px 9px 5px 6px; border: 1px solid #a6f4cc13; border-radius: 8px; background: #60d9a81a; color: #e0ffef; font-size: 12px; font-weight: 700; line-height: 1.4; }
.magistr-result-detail .rd-complete svg { flex-shrink: 0; width: 21px; height: 21px; padding: 4px; border-radius: 50%; background: #93f3b8; color: #007653; stroke-width: 3; }
.magistr-result-detail .rd-title { margin: 0; color: #fff; font-size: clamp(23px, 2.3vw, 32px); font-weight: 850; line-height: 1.2; letter-spacing: -.7px; overflow-wrap: anywhere; }
.magistr-result-detail .rd-message { margin: 8px 0 0; color: #effff6; font-size: 15px; font-weight: 700; line-height: 1.5; }
.magistr-result-detail .rd-helper { margin: 4px 0 0; color: #c1e5d8; font-size: 13px; line-height: 1.6; }
.magistr-result-detail .rd-meta { grid-area: meta; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 7px; min-width: 0; color: #effff7; font-size: 12px; font-weight: 600; line-height: 1.5; }
.magistr-result-detail .rd-meta > span { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 0; padding: 6px 9px; border-radius: 7px; background: #ffffff0c; overflow-wrap: anywhere; }
.magistr-result-detail .rd-meta svg { flex-shrink: 0; color: #c5f8e0; }
.magistr-result-detail .rd-meta .rd-duration { order: 3; }
.magistr-result-detail .rd-score { grid-area: score; position: relative; width: 174px; height: 174px; align-self: center; justify-self: end; }
.magistr-result-detail .rd-score svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.magistr-result-detail .rd-score-center { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.magistr-result-detail .rd-score-value { color: #fff; font-size: 36px; font-weight: 850; letter-spacing: -1.3px; line-height: 1.15; font-variant-numeric: tabular-nums; }
.magistr-result-detail .rd-score-value > span { margin-left: 1px; font-size: 20px; font-weight: 700; }
.magistr-result-detail .rd-score-label { margin-top: 7px; color: #effff7; font-size: 12px; font-weight: 650; }
.magistr-result-detail .rd-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 12px 0 27px; }
.magistr-result-detail .rd-stat { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 16px; border: 1px solid #dfeee8; border-radius: 12px; background: #fff; box-shadow: 0 2px 5px #124c3403; }
.magistr-result-detail .rd-stat-icon { display: flex; align-items: center; justify-content: center; flex: 0 0 44px; width: 44px; height: 44px; border-radius: 12px; }
.magistr-result-detail .rd-stat-icon svg { width: 22px; height: 22px; stroke-width: 2; }
.magistr-result-detail .rd-stat-copy { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; gap: 2px; }
.magistr-result-detail .rd-stat-label { color: #657582; font-size: 13px; font-weight: 600; line-height: 1.35; }
.magistr-result-detail .rd-stat-value { font-size: 23px; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.magistr-result-detail .rd-stat:first-child .rd-stat-icon { color: #128264; background: #eafaf2; }
.magistr-result-detail .rd-stat:first-child .rd-stat-value { color: #117553; }
.magistr-result-detail .rd-stat:nth-child(2) .rd-stat-icon { color: #e34867; background: #fff0f3; }
.magistr-result-detail .rd-stat:nth-child(2) .rd-stat-value { color: #dd3655; }
.magistr-result-detail .rd-stat:nth-child(3) .rd-stat-icon { color: #60707d; background: #f1f5f8; }
.magistr-result-detail .rd-stat:nth-child(3) .rd-stat-value, .magistr-result-detail .rd-stat:nth-child(4) .rd-stat-value { color: #203241; }
.magistr-result-detail .rd-stat:nth-child(4) .rd-stat-icon { color: #147956; background: #eafaf2; }
.magistr-result-detail .rd-answers-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
.magistr-result-detail .rd-section-title { margin: 0; color: #152b35; font-size: 23px; font-weight: 850; line-height: 1.25; letter-spacing: -.55px; }
.magistr-result-detail .rd-section-description { margin: 4px 0 0; color: var(--rd-muted); font-size: 13px; line-height: 1.55; }
.magistr-result-detail .rd-answer-count { flex-shrink: 0; padding: 7px 10px; border: 1px solid #f0f7f3; border-radius: 8px; background: #fff; color: #536471; font-size: 13px; font-weight: 700; white-space: nowrap; }
.magistr-result-detail .rd-filters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px; margin-bottom: 15px; padding: 3px; border: 1px solid #deede7; border-radius: 10px; background: #fff; }
.magistr-result-detail .rd-filter { display: flex; align-items: center; justify-content: center; gap: 7px; min-width: 0; min-height: 38px; padding: 7px 4px; border: 0; border-radius: 7px !important; background: transparent; color: #5e6c79; font-size: 14px; font-weight: 750; line-height: 1.4; transition: background-color .18s ease, color .18s ease; }
.magistr-result-detail .rd-filter:not([aria-pressed='true']):hover { background: #f0faf5; color: #087657; }
.magistr-result-detail .rd-filter[aria-pressed='true'] { background: #008362; color: #fff; box-shadow: 0 2px 5px #00836212; }
.magistr-result-detail .rd-filter-count { display: inline-flex; align-items: center; justify-content: center; min-width: 19px; padding: 1px 4px; border-radius: 4px; background: #f0f4f7; color: #6c7b88; font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; }
.magistr-result-detail .rd-filter[aria-pressed='true'] .rd-filter-count { background: #ffffff21; color: #fff; }
.magistr-result-detail .rd-answer-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 7px; }
.magistr-result-detail .rd-answer { overflow: hidden; min-width: 0; border: 1px solid #dfeee8; border-radius: 10px; background: #fff; transition: border-color .18s ease, box-shadow .18s ease; }
.magistr-result-detail .rd-answer:hover { border-color: #bcdccb; }
.magistr-result-detail .rd-answer[open] { border-color: #a5d7c2; box-shadow: 0 3px 12px #0d6b4306; }
.magistr-result-detail .rd-answer-summary { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 55px; padding: 7px 14px; list-style: none; cursor: pointer; }
.magistr-result-detail .rd-answer-summary::-webkit-details-marker { display: none; }
.magistr-result-detail .rd-answer-summary::marker { content: ''; }
.magistr-result-detail .rd-question { display: flex; align-items: center; min-width: 0; gap: 12px; }
.magistr-result-detail .rd-number { display: flex; justify-content: center; align-items: center; flex-shrink: 0; min-width: 34px; height: 34px; padding: 0 6px; border-radius: 9px; font-size: 13px; font-weight: 800; font-variant-numeric: tabular-nums; }
.magistr-result-detail .rd-question-title { margin: 0; color: #223140; font-size: 15px; font-weight: 800; line-height: 1.35; }
.magistr-result-detail .rd-question-type { margin: 1px 0 0; color: #667785; font-size: 12px; line-height: 1.4; }
.magistr-result-detail .rd-status-wrap { display: flex; align-items: center; gap: 22px; flex-shrink: 0; }
.magistr-result-detail .rd-status { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 7px; font-size: 12px; font-weight: 700; line-height: 1.4; }
.magistr-result-detail .rd-answer[data-status='correct'] :is(.rd-number, .rd-status) { background: #eafaf0; color: #188251; }
.magistr-result-detail .rd-answer[data-status='wrong'] :is(.rd-number, .rd-status) { background: #fff0f3; color: #c83151; }
.magistr-result-detail .rd-answer[data-status='empty'] :is(.rd-number, .rd-status) { background: #f1f5f8; color: #637080; }
.magistr-result-detail .rd-chevron { flex-shrink: 0; color: #7e8b98; transition: transform .2s ease; }
.magistr-result-detail .rd-answer[open] .rd-chevron { transform: rotate(180deg); }
.magistr-result-detail .rd-answer-body { border-color: #e7f1eb; background: #fff; }
.magistr-result-detail .rd-answer-body p { font-size: 12px; line-height: 1.5; }
.magistr-result-detail .rd-answer-body .text-sm { font-size: 15px; line-height: 1.6; }
.magistr-result-detail .rd-answer-body .text-xs { font-size: 13px; line-height: 1.5; }
.magistr-result-detail .rd-next { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 22px; padding: 18px; border: 1px solid #d4eadf; border-radius: 12px; background: #e5f6ee; }
.magistr-result-detail .rd-next-title { margin: 0; color: #175d47; font-size: 14px; font-weight: 800; }
.magistr-result-detail .rd-next-description { margin: 3px 0 0; color: #6c8179; font-size: 13px; line-height: 1.5; }
.magistr-result-detail .rd-primary { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; gap: 8px; min-height: 44px; padding: 10px 16px; border: 0; border-radius: 9px !important; background: #008362; color: #fff; font-size: 14px; font-weight: 800; transition: background-color .18s ease; }
.magistr-result-detail .rd-primary:hover { background: #00694e; }
.magistr-result-detail.rd-loading { display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px; }
.magistr-result-detail.rd-error { padding-top: 40px; }
@media (max-width: 1023px) {
  .magistr-result-detail .rd-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .magistr-result-detail .rd-hero { grid-template-columns: minmax(0, 1fr) 130px; grid-template-areas: 'copy score' 'meta meta'; padding: 22px; gap: 14px; }
  .magistr-result-detail .rd-score { width: 130px; height: 130px; }
  .magistr-result-detail .rd-score-value { font-size: 28px; }
  .magistr-result-detail .rd-score-label { font-size: 11px; }
  .magistr-result-detail .rd-title { font-size: 24px; }
}
@media (max-width: 599px) {
  .magistr-result-detail { padding: 10px 14px 24px; }
  .magistr-result-detail .rd-back { min-height: 32px; margin-bottom: 8px; font-size: 13px; }
  .magistr-result-detail .rd-hero { grid-template-columns: minmax(0, 1fr) 100px; gap: 12px 10px; padding: 17px 14px; border-radius: 12px; }
  .magistr-result-detail .rd-complete { gap: 5px; margin-bottom: 9px; padding: 4px 6px; font-size: 10px; }
  .magistr-result-detail .rd-complete svg { width: 18px; height: 18px; padding: 3px; }
  .magistr-result-detail .rd-title { font-size: 19px; line-height: 1.22; letter-spacing: -.4px; }
  .magistr-result-detail .rd-message { margin-top: 6px; font-size: 12px; line-height: 1.4; font-weight: 650; }
  .magistr-result-detail .rd-helper { font-size: 12px; line-height: 1.45; }
  .magistr-result-detail .rd-score { width: 100px; height: 100px; }
  .magistr-result-detail .rd-score-value { font-size: 24px; letter-spacing: -.8px; }
  .magistr-result-detail .rd-score-value > span { font-size: 12px; }
  .magistr-result-detail .rd-score-label { margin-top: 4px; font-size: 10px; }
  .magistr-result-detail .rd-meta { gap: 5px; font-size: 11px; }
  .magistr-result-detail .rd-meta > span { gap: 5px; padding: 4px 6px; border-radius: 6px; }
  .magistr-result-detail .rd-meta svg { width: 13px; height: 13px; }
  .magistr-result-detail .rd-stats { gap: 7px; margin: 9px 0 23px; }
  .magistr-result-detail .rd-stat { gap: 9px; padding: 10px; border-radius: 10px; }
  .magistr-result-detail .rd-stat-icon { flex-basis: 36px; width: 36px; height: 36px; border-radius: 9px; }
  .magistr-result-detail .rd-stat-icon svg { width: 19px; height: 19px; }
  .magistr-result-detail .rd-stat-label { font-size: 12px; }
  .magistr-result-detail .rd-stat-value { font-size: 19px; }
  .magistr-result-detail .rd-section-title { font-size: 19px; }
  .magistr-result-detail .rd-section-description { font-size: 12px; }
  .magistr-result-detail .rd-answer-count { padding: 5px 8px; font-size: 12px; }
  .magistr-result-detail .rd-answers-heading { margin-bottom: 10px; gap: 8px; }
  .magistr-result-detail .rd-filters { margin-bottom: 11px; gap: 1px; padding: 3px; border-radius: 9px; }
  .magistr-result-detail .rd-filter { gap: 4px; min-height: 36px; padding: 7px 2px; font-size: 12px; }
  .magistr-result-detail .rd-filter-count { min-width: 16px; font-size: 10px; padding: 1px 3px; }
  .magistr-result-detail .rd-answer-list { gap: 6px; }
  .magistr-result-detail .rd-answer-summary { min-height: 55px; padding: 8px 10px; gap: 8px; }
  .magistr-result-detail .rd-question { gap: 9px; }
  .magistr-result-detail .rd-number { min-width: 32px; height: 32px; font-size: 12px; }
  .magistr-result-detail .rd-status-wrap { gap: 10px; }
  .magistr-result-detail .rd-status { gap: 4px; padding: 4px 6px; font-size: 11px; }
  .magistr-result-detail .rd-next { flex-direction: column; align-items: stretch; gap: 12px; padding: 15px; }
  .magistr-result-detail .rd-next .rd-primary { width: 100%; }
}
@media (max-width: 359px) {
  .magistr-result-detail { padding-right: 10px; padding-left: 10px; }
  .magistr-result-detail .rd-hero { grid-template-columns: minmax(0, 1fr) 88px; padding: 14px 12px; }
  .magistr-result-detail .rd-title { font-size: 17px; }
  .magistr-result-detail .rd-score { width: 88px; height: 88px; }
  .magistr-result-detail .rd-score-value { font-size: 22px; }
  .magistr-result-detail .rd-score-label { font-size: 9px; }
  .magistr-result-detail .rd-stat { gap: 7px; padding: 9px 8px; }
  .magistr-result-detail .rd-stat-icon { flex-basis: 32px; width: 32px; height: 32px; }
}
@media (prefers-reduced-motion: reduce) {
  .magistr-result-detail *, .magistr-result-detail *::before, .magistr-result-detail *::after { transition: none !important; }
}
`;
const ResultDetailStyles = () => <style>{RESULT_DETAIL_CSS}</style>;

const DATE_FORMATTER = new Intl.DateTimeFormat("az-AZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Baku",
});
const NUMBER_FORMATTER = new Intl.NumberFormat("az-AZ", {
    maximumFractionDigits: 1,
});
const FILTERS = [
    { key: "all", label: "Hamısı" },
    { key: "correct", label: "Doğru" },
    { key: "wrong", label: "Yanlış" },
    { key: "empty", label: "Boş" },
];
const STATUS_STYLES = {
    correct: {
        label: "Doğru",
        Icon: FiCheck,
        badge: "bg-green-50 text-[#16a34a]",
        border: "border-green-100",
        answer: "bg-green-50/60",
    },
    wrong: {
        label: "Yanlış",
        Icon: FiX,
        badge: "bg-rose-50 text-rose-600",
        border: "border-rose-100",
        answer: "bg-rose-50/60",
    },
    empty: {
        label: "Cavabsız",
        Icon: FiMinus,
        badge: "bg-slate-100 text-slate-500",
        border: "border-gray-200",
        answer: "bg-gray-50",
    },
};
const toCount = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
};
const toScore = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0;
};
const formatDate = (value) => {
    if (!value) return "Göstərilməyib";
    const date = new Date(value);
    return Number.isFinite(date.getTime())
        ? DATE_FORMATTER.format(date)
        : "Göstərilməyib";
};
const getScoreText = (score) => {
    if (score >= 90) return "Əla nəticə!";
    if (score >= 70) return "Çox yaxşı nəticə!";
    if (score >= 50) return "Yaxşı nəticə!";
    if (score >= 30) return "Daha yaxşı nəticəyə doğru";
    return "Məşq etdikcə nəticən yaxşılaşacaq";
};
const getQuestionTypeLabel = (type) => {
    const labels = {
        closed: "Tək seçim",
        multiselect: "Çox seçim",
        open: "Açıq cavab",
        matching: "Uyğunlaşdırma",
    };
    return labels[type] || "Sual";
};
const getQuestion = (answer) =>
    answer?.questionId && typeof answer.questionId === "object"
        ? answer.questionId
        : {};
const isAnswerEmpty = (value) => {
    if (value === null || value === undefined) return true;
    if (typeof value === "string") {
        return value.trim() === "";
    }
    if (Array.isArray(value)) {
        return value.length === 0 || value.every(isAnswerEmpty);
    }
    if (typeof value === "object") {
        const values = Object.values(value);
        return values.length === 0 || values.every(isAnswerEmpty);
    }
    return false;
};
const getAnswerStatus = (answer) => {
    if (isAnswerEmpty(answer.answer)) return "empty";
    return answer.isCorrect ? "correct" : "wrong";
};
const getCorrectValue = (answer, question) => {
    // Nəticə ilə saxlanılmış cavab varsa, ona üstünlük verilir.
    if (answer.correctAnswer !== null && answer.correctAnswer !== undefined) {
        return answer.correctAnswer;
    }
    switch (question.questionType) {
        case "multiselect":
            return question.correctAnswers;
        case "matching":
            return question.correctMatches;
        default:
            return question.correctAnswer;
    }
};
const toDisplayText = (value) => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "object") {
        return JSON.stringify(value);
    }
    return String(value);
};
const AnswerValue = ({ value, question, emptyText = "Cavab verilməyib" }) => {
    if (isAnswerEmpty(value)) {
        return (
            <span className="text-xs font-normal text-gray-500">{emptyText}</span>
        );
    }
    const type = question.questionType;
    if (
        type === "matching" &&
        typeof value === "object" &&
        !Array.isArray(value)
    ) {
        const leftItems = Array.isArray(question.matchingLeft)
            ? question.matchingLeft
            : [];
        const rightItems = Array.isArray(question.matchingRight)
            ? question.matchingRight
            : [];
        const leftMap = new Map(
            leftItems.map((item) => [String(item.id), item.text]),
        );
        const rightMap = new Map(
            rightItems.map((item) => [String(item.id), item.text]),
        );
        return (
            <div className="space-y-2">
                {Object.entries(value).map(([leftId, rightValue]) => {
                    const rightIds = Array.isArray(rightValue)
                        ? rightValue
                        : [rightValue];
                    const selected = rightIds.filter((item) => !isAnswerEmpty(item));
                    return (
                        <div
                            key={leftId}
                            className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
                        >
                            <span className="[overflow-wrap:anywhere]">
                                {toDisplayText(leftMap.get(leftId) ?? leftId)}
                            </span>
                            <span className="text-gray-400" aria-hidden="true">
                                →
                            </span>
                            <span className="font-normal [overflow-wrap:anywhere]">
                                {selected.length
                                    ? selected
                                        .map((id) =>
                                            toDisplayText(rightMap.get(String(id)) ?? id),
                                        )
                                        .join(", ")
                                    : "Seçilməyib"}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }
    if (type === "closed" || type === "multiselect") {
        const values = Array.isArray(value) ? value : [value];
        return (
            <div className="flex flex-wrap gap-1.5">
                {values.map((item, index) => (
                    <span
                        key={index}
                        className="inline-flex rounded-md bg-white px-2 py-1 text-xs font-semibold ring-1 ring-inset ring-black/5"
                    >
                        Variant {toDisplayText(item)}
                    </span>
                ))}
            </div>
        );
    }
    return (
        <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {Array.isArray(value)
                ? value.map(toDisplayText).join(", ")
                : toDisplayText(value)}
        </span>
    );
};
const QuestionImage = ({ src, number }) => {
    const [failed, setFailed] = useState(false);
    if (failed) {
        return (
            <div className="rounded-xl bg-gray-50 p-4 text-center">
                <p className="m-0 text-xs text-gray-500">Sualın şəkli yüklənmədi.</p>
                <button
                    type="button"
                    onClick={() => setFailed(false)}
                    className="mt-2 border-0 bg-transparent text-xs font-semibold text-[#16a34a]"
                >
                    Yenidən yoxla
                </button>
            </div>
        );
    }
    return (
        <div className="overflow-hidden rounded-xl border border-solid border-gray-100 bg-white p-2 sm:p-3">
            <img
                src={src}
                alt={`Sual ${number}`}
                loading="lazy"
                decoding="async"
                onError={() => setFailed(true)}
                className="mx-auto block h-auto max-h-[700px] max-w-full object-contain"
            />
        </div>
    );
};
const AnswerCard = ({ item }) => {
    const { answer, question, number, status } = item;
    const styles = STATUS_STYLES[status];
    const StatusIcon = styles.Icon;
    return (
        <details
            data-status={status}
            className={`rd-answer group overflow-hidden rounded-2xl border border-solid bg-white ${styles.border}`}
        >
            <summary className="rd-answer-summary">
                <div className="rd-question">
                    <span className="rd-number">{number}</span>
                    <div className="min-w-0">
                        <h3 className="rd-question-title">Sual {number}</h3>
                        <p className="rd-question-type">
                            {getQuestionTypeLabel(question.questionType)}
                        </p>
                    </div>
                </div>
                <div className="rd-status-wrap">
                    <span className={`rd-status ${styles.badge}`}>
                        <StatusIcon size={12} aria-hidden="true" />
                        {styles.label}
                    </span>
                    <FiChevronDown size={16} aria-hidden="true" className="rd-chevron" />
                </div>
            </summary>
            <div className="rd-answer-body space-y-3 border-t border-solid border-gray-100 p-3.5 sm:p-4">
                {answer.imageUrl && (
                    <QuestionImage
                        key={answer.imageUrl}
                        src={answer.imageUrl}
                        number={number}
                    />
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className={`min-w-0 rounded-xl p-3.5 ${styles.answer}`}>
                        <p className="mb-2 mt-0 text-[11px] font-medium text-gray-500">
                            Sizin cavabınız
                        </p>
                        <div className="text-sm font-semibold leading-6 text-gray-800">
                            <AnswerValue value={answer.answer} question={question} />
                        </div>
                    </div>
                    <div className="min-w-0 rounded-xl bg-green-50/70 p-3.5">
                        <p className="mb-2 mt-0 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#16a34a]">
                            <FiCheck size={13} aria-hidden="true" />
                            Düzgün cavab
                        </p>
                        <div className="text-sm font-semibold leading-6 text-[#14532d]">
                            <AnswerValue
                                value={getCorrectValue(answer, question)}
                                question={question}
                                emptyText="Düzgün cavab qeyd edilməyib"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </details>
    );
};
const ScoreRing = ({ score }) => {
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    return (
        <div
            role="img"
            aria-label={`Ümumi nəticə: ${NUMBER_FORMATTER.format(score)} faiz`}
            className="rd-score"
        >
            <svg viewBox="0 0 112 112" className="rd-score-svg" aria-hidden="true">
                <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="rgba(191, 249, 215, 0.28)"
                    strokeWidth="7"
                />
                <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="#a4f5b3"
                    strokeWidth="7"
                    strokeLinecap={score > 0 ? "round" : "butt"}
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - score / 100)}
                />
            </svg>
            <div aria-hidden="true" className="rd-score-center">
                <span className="rd-score-value">
                    {NUMBER_FORMATTER.format(score)}
                    <span className="text-sm">%</span>
                </span>
                <span className="rd-score-label">Ümumi nəticə</span>
            </div>
        </div>
    );
};
export default function ExamResult() {
    const { resultId } = useParams();
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [filter, setFilter] = useState("all");
    useEffect(() => {
        let cancelled = false;
        const loadResult = async () => {
            setLoading(true);
            setError("");
            setResult(null);
            setFilter("all");
            try {
                if (!resultId) {
                    setError("Nəticə ID-si tapılmadı.");
                    return;
                }
                const token = localStorage.getItem("token");
                if (!token) {
                    navigate("/login", { replace: true });
                    return;
                }
                const data = await getExamResult(resultId, token);
                if (cancelled) return;
                if (!data?.success || !data?.result) {
                    setError(data?.message || "Nəticə məlumatları tapılmadı.");
                    return;
                }
                setResult(data.result);
            } catch (requestError) {
                if (cancelled) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login", { replace: true });
                    return;
                }
                setError(
                    requestError.response?.data?.message ||
                    "Nəticə yüklənərkən xəta baş verdi.",
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        loadResult();
        return () => {
            cancelled = true;
        };
    }, [resultId, navigate, reloadKey]);
    const answerItems = useMemo(() => {
        const answers = Array.isArray(result?.answers) ? result.answers : [];
        return answers
            .filter((answer) => answer && typeof answer === "object")
            .map((answer, index) => {
                const question = getQuestion(answer);
                const order = Number(question.order);
                return {
                    answer,
                    question,
                    originalIndex: index,
                    number: Number.isInteger(order) && order > 0 ? order : index + 1,
                    status: getAnswerStatus(answer),
                };
            })
            .sort((a, b) => a.number - b.number || a.originalIndex - b.originalIndex);
    }, [result]);
    const filterCounts = useMemo(() => {
        const counts = {
            all: answerItems.length,
            correct: 0,
            wrong: 0,
            empty: 0,
        };
        answerItems.forEach((item) => {
            counts[item.status] += 1;
        });
        return counts;
    }, [answerItems]);
    const visibleAnswers = useMemo(
        () =>
            filter === "all"
                ? answerItems
                : answerItems.filter((item) => item.status === filter),
        [answerItems, filter],
    );
    if (loading) {
        return (
            <div role="status" className="magistr-result-detail rd-loading">
                <ResultDetailStyles />
                <FiLoader
                    size={28}
                    className="animate-spin text-[#16a34a] motion-reduce:animate-none"
                    aria-hidden="true"
                />
                <p className="m-0 text-sm text-gray-500">Nəticə yüklənir...</p>
            </div>
        );
    }
    if (error || !result) {
        return (
            <main className="magistr-result-detail rd-error">
                <ResultDetailStyles />
                <div className="mx-auto max-w-lg rounded-2xl border border-solid border-green-100 bg-white p-6">
                    <p role="alert" className="m-0 text-sm leading-6 text-rose-700">
                        {error || "Nəticə tapılmadı."}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={() => setReloadKey((value) => value + 1)}
                            className="rd-primary"
                        >
                            <FiRefreshCw size={15} />
                            Yenidən yoxla
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/results")}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-solid border-green-100 bg-white px-4 py-2 text-sm font-semibold text-[#14532d]"
                        >
                            <FiArrowLeft size={15} />
                            Nəticələrə qayıt
                        </button>
                    </div>
                </div>
            </main>
        );
    }
    const exam =
        result.examId && typeof result.examId === "object" ? result.examId : {};
    const score = toScore(result.score);
    const total = toCount(result.totalQuestions);
    const subjects = Array.isArray(exam.subjects)
        ? exam.subjects.filter((subject) => typeof subject === "string")
        : [];
    const statistics = [
        {
            label: "Doğru",
            value: toCount(result.correctCount),
            Icon: FiCheck,
            color: "text-[#16a34a]",
            background: "bg-green-50",
        },
        {
            label: "Yanlış",
            value: toCount(result.wrongCount),
            Icon: FiX,
            color: "text-rose-600",
            background: "bg-rose-50",
        },
        {
            label: "Cavabsız",
            value: toCount(result.unansweredCount),
            Icon: FiMinus,
            color: "text-slate-500",
            background: "bg-slate-100",
        },
        {
            label: "Ümumi sual",
            value: total,
            Icon: FiFileText,
            color: "text-[#14532d]",
            background: "bg-green-50",
        },
    ];
    return (
        <main className="magistr-result-detail">
            <ResultDetailStyles />
            <div className="rd-container">
                {/* Geri keçid */}
                <button
                    type="button"
                    onClick={() => navigate("/exam-results")}
                    className="rd-back"
                >
                    <FiArrowLeft size={15} />
                    Bütün nəticələr
                </button>
                {/* Nəticə və sınaq məlumatları */}
                <section className="rd-hero">
                    <div className="rd-hero-copy">
                        <span className="rd-complete">
                            <FiCheck size={13} aria-hidden="true" />
                            Sınaq tamamlandı
                        </span>
                        <h1 className="rd-title">{exam.title || "Sınaq nəticəsi"}</h1>
                        <p className="rd-message">{getScoreText(score)}</p>
                        <p className="rd-helper">
                            Cavablarını nəzərdən keçir və növbəti sınaqda nəticəni
                            yaxşılaşdır.
                        </p>
                    </div>
                    <ScoreRing score={score} />
                    <div className="rd-meta">
                        <span>
                            <FiCalendar size={14} aria-hidden="true" />
                            {formatDate(result.submittedAt)}
                        </span>
                        <span className="rd-duration">
                            <FiClock size={14} aria-hidden="true" />
                            <span>
                                Sınaq müddəti:{" "}
                                {Number(exam.duration) > 0
                                    ? `${exam.duration} dəqiqə`
                                    : "Göstərilməyib"}
                            </span>
                        </span>
                        {subjects.length > 0 && (
                            <span>
                                <FiBookOpen size={14} aria-hidden="true" />
                                <span className="[overflow-wrap:anywhere]">
                                    {subjects.join(" · ")}
                                </span>
                            </span>
                        )}
                    </div>
                </section>
                {/* Yığcam statistika */}
                <div className="rd-stats">
                    {statistics.map(({ label, value, Icon, color, background }) => (
                        <div key={label} className="rd-stat">
                            <span className={`rd-stat-icon ${background} ${color}`}>
                                <Icon size={15} aria-hidden="true" />
                            </span>
                            <div className="rd-stat-copy">
                                <span className="rd-stat-label">{label}</span>
                                <span className={`rd-stat-value ${color}`}>{value}</span>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Cavablar */}
                <section aria-labelledby="answers-heading">
                    <div className="rd-answers-heading">
                        <div>
                            <h2 id="answers-heading" className="rd-section-title">
                                Cavabların təhlili
                            </h2>
                            <p className="rd-section-description">
                                Sualın üzərinə toxunaraq cavabları müqayisə et.
                            </p>
                        </div>
                        <span aria-live="polite" className="rd-answer-count">
                            {visibleAnswers.length} sual
                        </span>
                    </div>
                    {/* Filtrlər */}
                    <div
                        role="group"
                        aria-label="Cavabların filtri"
                        className="rd-filters"
                    >
                        {FILTERS.map((item) => {
                            const selected = filter === item.key;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setFilter(item.key)}
                                    className="rd-filter"
                                >
                                    {item.label}
                                    <span className="rd-filter-count">
                                        {filterCounts[item.key]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {visibleAnswers.length > 0 ? (
                        <div className="rd-answer-list">
                            {visibleAnswers.map((item) => (
                                <AnswerCard
                                    key={`${resultId}-${item.originalIndex}`}
                                    item={item}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-solid border-green-100 bg-white px-5 py-10 text-center">
                            <FiFileText
                                size={26}
                                className="mx-auto mb-3 text-[#16a34a]"
                                aria-hidden="true"
                            />
                            <p className="m-0 text-sm text-gray-500">
                                {answerItems.length === 0
                                    ? "Cavab məlumatı yoxdur."
                                    : "Bu filtrə uyğun cavab yoxdur."}
                            </p>
                        </div>
                    )}
                </section>
                {/* Növbəti addım */}
                <div className="rd-next">
                    <div>
                        <p className="rd-next-title">Növbəti sınağa hazırsan?</p>
                        <p className="rd-next-description">
                            Məşqə davam et və irəliləyişini izlə.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/exams")}
                        className="rd-primary"
                    >
                        Sınaqlara bax
                        <FiArrowRight size={16} />
                    </button>
                </div>
            </div>
        </main>
    );
}
