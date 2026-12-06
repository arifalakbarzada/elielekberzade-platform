import React, { useEffect, useMemo, useRef, useState } from "react";

import { useSelector } from "react-redux";

import { Link, useNavigate } from "react-router-dom";

import {
  FiActivity,
  FiArrowRight,
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
  FiChevronRight,
  FiDownload,
  FiFileText,
  FiGrid,
  FiLoader,
  FiPlay,
  FiPlayCircle,
  FiTarget,
  FiTrendingDown,
  FiTrendingUp,
} from "react-icons/fi";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

import { Bar, Doughnut, Line } from "react-chartjs-2";

import {
  getStudentDashboard,
  startExamSession,
  getPrivatePDFUrl,
  getPublicPDFUrl,
} from "../../../services/base.js";

import ActivityLeaderboard from "../components/acivityLeaderBoard/index.jsx";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
);

// Font definitions and styling are scoped to this dashboard.
const DASHBOARD_FONT_FAMILY =
  "MagistrNunitoSans, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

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
const DASHBOARD_STYLES = `
@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.student-dashboard {
  --dashboard-font: 'MagistrNunitoSans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-family: var(--dashboard-font) !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.student-dashboard :where(h1, h2, h3, h4, h5, h6, p, span, a, button, input, select, textarea, table, th, td, div, label, strong, b, small, li, dt, dd, .lpv-panel) {
  font-family: var(--dashboard-font) !important;
}
.student-dashboard .dashboard-section-title {
  font-family: var(--dashboard-font) !important;
  font-weight: 800 !important;
  letter-spacing: -.025em;
}
.student-dashboard .dashboard-period[aria-pressed="true"] {
  background: #10b981 !important;
  color: #fff !important;
}
.student-dashboard .dashboard-period[aria-pressed="false"] {
  background: transparent !important;
  color: #64748b !important;
}
.student-dashboard .dashboard-welcome {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: 132px;
  overflow: hidden;
  margin-bottom: 16px;
  padding: 24px 28px;
  border: 1px solid #ffffff1f;
  border-radius: 16px;
  background: radial-gradient(ellipse at 64% 0%, #07886a99, transparent 65%), linear-gradient(110deg, #075e4c 0%, #00664f 54%, #004b3b 100%);
  box-shadow: 0 5px 18px #00583e0a, inset 0 1px 0 #ffffff0d;
}
.student-dashboard .dashboard-welcome-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
  max-width: 75%;
}
.student-dashboard .dashboard-welcome-eyebrow {
  margin: 0 0 7px;
  color: #ceede3;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: .11em;
}
.student-dashboard .dashboard-welcome-title {
  margin: 0;
  color: #fff;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -.035em;
  overflow-wrap: anywhere;
}
.student-dashboard .dashboard-welcome-wave {
  display: inline-block;
  margin-left: 7px;
  font-size: .9em;
  vertical-align: 1px;
  letter-spacing: normal;
}
.student-dashboard .dashboard-welcome-description {
  margin: 7px 0 0;
  color: #e0f1eb;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.student-dashboard .dashboard-welcome-art {
  position: absolute;
  z-index: 0;
  top: 0;
  right: 0;
  width: min(64%, 720px);
  height: 100%;
  pointer-events: none;
}
@media (max-width: 639px) {
  .student-dashboard .dashboard-welcome {
    min-height: 128px;
    padding: 20px 18px;
    border-radius: 13px;
  }
  .student-dashboard .dashboard-welcome-copy { max-width: 100%; }
  .student-dashboard .dashboard-welcome-eyebrow {
    margin-bottom: 6px;
    font-size: 9px;
  }
  .student-dashboard .dashboard-welcome-title { font-size: 25px; }
  .student-dashboard .dashboard-welcome-description {
    max-width: 310px;
    margin-top: 6px;
    font-size: 12px;
  }
  .student-dashboard .dashboard-welcome-art { width: 88%; opacity: .5; }
}
`;

const PANEL = `
    min-w-0
    rounded-[18px]
    border
    border-solid
    border-[#e8f0ec]
    bg-white
    shadow-[0_10px_35px_rgba(15,23,42,0.035)]
`;

const numberFormatter = new Intl.NumberFormat("az-AZ", {
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat("az-AZ", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Baku",
});

/* =====================================================
   HELPERS
===================================================== */

const percent = (value) => {
  const number = Number(value);

  if (value === null || value === undefined || !Number.isFinite(number)) {
    return "—";
  }

  return `${numberFormatter.format(number)}%`;
};

const formatDate = (value) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return dateFormatter.format(date);
};

const shortDate = (value) => {
  if (!value) {
    return "—";
  }

  const valueString = String(value).slice(0, 10);

  const parts = valueString.split("-");

  if (parts.length === 3) {
    return `${parts[2]}.${parts[1]}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("az-AZ", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Baku",
  });
};

const formatDuration = (seconds = 0) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));

  const hours = Math.floor(total / 3600);

  const minutes = Math.floor((total % 3600) / 60);

  const secondsLeft = total % 60;

  if (hours) {
    return minutes ? `${hours} saat ${minutes} dəq` : `${hours} saat`;
  }

  if (minutes) {
    return `${minutes} dəq`;
  }

  return `${secondsLeft} san`;
};

/* =====================================================
   LAST RESULT OF EACH EXAM
===================================================== */

const getExamKey = (item) => {
  return String(
    item?.examId?._id ||
      item?.examId ||
      item?.exam?._id ||
      item?.exam?.id ||
      item?.examTitle ||
      item?.title ||
      item?.resultId ||
      item?._id ||
      "",
  );
};

const getResultDate = (item) => {
  return new Date(
    item?.submittedAt || item?.completedAt || item?.createdAt || 0,
  ).getTime();
};

const getLatestExamResults = (performance) => {
  const source =
    performance?.latestByExam ||
    performance?.latestResults ||
    performance?.trend ||
    [];

  if (!Array.isArray(source)) {
    return [];
  }

  const sorted = [...source].sort(
    (a, b) => getResultDate(a) - getResultDate(b),
  );

  const map = new Map();

  sorted.forEach((result) => {
    const key = getExamKey(result);

    if (!key) {
      return;
    }

    map.set(key, result);
  });

  return Array.from(map.values()).sort(
    (a, b) => getResultDate(a) - getResultDate(b),
  );
};

const getResultCorrect = (item) => {
  const candidates = [
    item?.correctCount,
    item?.correctAnswers,
    item?.correctAnswersCount,
    item?.correct,

    item?.stats?.correctCount,
    item?.stats?.correctAnswers,
    item?.stats?.correctAnswersCount,

    item?.summary?.correctCount,
    item?.summary?.correctAnswers,

    item?.result?.correctCount,
    item?.result?.correctAnswers,
  ];

  for (const candidate of candidates) {
    const value = Number(candidate);

    if (Number.isFinite(value) && value >= 0) {
      return value;
    }
  }

  return null;
};

const getResultTotal = (item) => {
  const candidates = [
    item?.totalQuestions,
    item?.questionCount,
    item?.questionsCount,
    item?.totalQuestionCount,

    item?.stats?.totalQuestions,
    item?.stats?.questionCount,

    item?.summary?.totalQuestions,
    item?.summary?.questionCount,

    item?.result?.totalQuestions,
    item?.result?.questionCount,
  ];

  for (const candidate of candidates) {
    const value = Number(candidate);

    if (Number.isFinite(value) && value > 0) {
      return value;
    }
  }

  return null;
};

const calculatePerformanceSummary = (results, fallback) => {
  /*
        Heç bir son nəticə yoxdursa,
        backend-in ümumi statistikasını istifadə edə bilərik.
    */
  if (!Array.isArray(results) || results.length === 0) {
    return {
      correct: Number(fallback?.correctCount) || 0,

      total: Number(fallback?.totalQuestions) || 0,

      percentage: fallback?.correctPercentage ?? null,
    };
  }

  let correctCount = 0;
  let totalQuestions = 0;

  let hasQuestionData = false;

  results.forEach((item) => {
    const total = getResultTotal(item);

    let correct = getResultCorrect(item);

    /*
            totalQuestions var,
            amma correctCount backend-dən gəlmirsə,
            score əsasında hesablaya bilərik.
        */
    if (total !== null && correct === null) {
      const score = Number(
        item?.score ?? item?.percentage ?? item?.correctPercentage,
      );

      if (Number.isFinite(score)) {
        correct = Math.round((score / 100) * total);
      }
    }

    if (total !== null && correct !== null) {
      hasQuestionData = true;

      totalQuestions += total;

      correctCount += Math.min(correct, total);
    }
  });

  /*
        Ən doğru variant:
        yalnız hər sınağın SON nəticəsindəki
        doğru cavab və sual sayı.
    */
  if (hasQuestionData && totalQuestions > 0) {
    return {
      correct: correctCount,

      total: totalQuestions,

      percentage: (correctCount / totalQuestions) * 100,
    };
  }

  /*
        Backend trend-də sadəcə score göndərirsə,
        faiz yenə hesablana bilər.

        Amma burada performance.all.correctCount
        istifadə ETMİRİK.
        Çünki o bütün köhnə cəhdləri də əhatə edir.
    */
  const scores = results
    .map((item) =>
      Number(item?.score ?? item?.percentage ?? item?.correctPercentage),
    )
    .filter(Number.isFinite);

  return {
    correct: null,

    total: null,

    percentage: scores.length
      ? scores.reduce((sum, score) => sum + score, 0) / scores.length
      : null,
  };
};

/* =====================================================
   SMALL UI
===================================================== */

function SectionHeading({ icon: Icon, title, description, to, children }) {
  return (
    <div
      className="
                flex
                min-w-0
                flex-wrap
                items-start
                justify-between
                gap-3
            "
    >
      <div
        className="
                    flex
                    min-w-0
                    items-start
                    gap-2.5
                "
      >
        {Icon && (
          <span
            className="
                            mt-0.5
                            flex
                            h-8
                            w-8
                            shrink-0
                            items-center
                            justify-center
                            rounded-[10px]
                            bg-emerald-50
                            text-emerald-600
                        "
          >
            <Icon size={16} />
          </span>
        )}

        <div className="min-w-0">
          <h2
            className="dashboard-section-title 
                            m-0
                            text-[14px]
                            font-bold
                            leading-5
                            text-[#0f2747]
                            sm:text-[15px]
                        "
          >
            {title}
          </h2>

          {description && (
            <p
              className="
                                mb-0
                                mt-0.5
                                text-[10px]
                                leading-4
                                text-slate-400
                                sm:text-[11px]
                            "
            >
              {description}
            </p>
          )}
        </div>
      </div>

      <div
        className="
                    flex
                    shrink-0
                    items-center
                    gap-2
                "
      >
        {children}

        {to && (
          <Link
            to={to}
            className="
                            inline-flex
                            items-center
                            gap-1
                            rounded-lg
                            px-2
                            py-1
                            text-[10px]
                            font-semibold
                            text-emerald-600
                            no-underline
                            transition
                            hover:bg-emerald-50
                        "
          >
            Hamısına bax
            <FiArrowRight size={12} />
          </Link>
        )}
      </div>
    </div>
  );
}

function Skeleton({ className = "" }) {
  return (
    <div
      className={`
                animate-pulse
                rounded-xl
                bg-slate-100
                ${className}
            `}
    />
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div
        className="
                    mb-3
                    grid
                    grid-cols-2
                    gap-2.5
                    lg:grid-cols-4
                "
      >
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className={`
                            ${PANEL}
                            p-4
                        `}
          >
            <Skeleton
              className="
                                h-[82px]
                                w-full
                            "
            />
          </div>
        ))}
      </div>

      <div
        className="
                    mb-3
                    grid
                    gap-3
                    xl:grid-cols-[1.4fr_.9fr_.42fr]
                "
      >
        <div
          className={`
                        ${PANEL}
                        p-4
                    `}
        >
          <Skeleton className="h-[230px]" />
        </div>

        <div
          className={`
                        ${PANEL}
                        p-4
                    `}
        >
          <Skeleton className="h-[230px]" />
        </div>

        <Skeleton
          className="
                        hidden
                        h-full
                        min-h-[260px]
                        xl:block
                    "
        />
      </div>

      <div
        className={`
                    ${PANEL}
                    mb-4
                    p-4
                `}
      >
        <Skeleton className="h-[190px]" />
      </div>

      <div
        className="
                    mb-4
                    space-y-2
                "
      >
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <Skeleton
            key={index}
            className="
                            h-12
                            w-full
                        "
          />
        ))}
      </div>

      <div
        className="
                    grid
                    gap-3
                    xl:grid-cols-3
                "
      >
        {Array.from({
          length: 3,
        }).map((_, index) => (
          <div
            key={index}
            className={`
                            ${PANEL}
                            p-4
                        `}
          >
            <Skeleton className="h-[190px]" />
          </div>
        ))}
      </div>
    </>
  );
}

/* =====================================================
   TOP CARDS
===================================================== */

function ExamStatCard({ title, value, added, Icon, to }) {
  return (
    <Link
      to={to}
      className={`
                ${PANEL}
                group
                flex
                min-h-[104px]
                items-center
                gap-3
                overflow-hidden
                p-3
                text-inherit
                no-underline
                transition
                duration-200
                hover:-translate-y-0.5
                hover:border-emerald-200
                hover:shadow-[0_14px_35px_rgba(16,185,129,.08)]
                sm:p-4
            `}
    >
      <div
        className="
                    flex
                    h-12
                    w-12
                    shrink-0
                    items-center
                    justify-center
                    rounded-[15px]
                    bg-gradient-to-br
                    from-emerald-50
                    to-[#e7fff4]
                    text-emerald-500
                    transition
                    group-hover:scale-105
                "
      >
        <Icon size={23} />
      </div>

      <div className="min-w-0">
        <p
          className="
                        m-0
                        truncate
                        text-[10px]
                        font-medium
                        text-slate-500
                        sm:text-[11px]
                    "
        >
          {title}
        </p>

        <p
          className="
                        mb-0
                        mt-1
                        text-[22px]
                        font-extrabold
                        leading-none
                        tracking-tight
                        text-[#0f2747]
                        sm:text-2xl
                    "
        >
          {value}
        </p>

        <div
          className="
                        mt-2
                        flex
                        items-center
                        gap-1
                        text-[9px]
                        text-slate-400
                    "
        >
          <FiTrendingUp size={11} className="text-emerald-500" />

          <span
            className="
                            font-bold
                            text-emerald-500
                        "
          >
            +{added}
          </span>

          <span>bu həftə</span>
        </div>
      </div>
    </Link>
  );
}

function CorrectAnswerCard({ summary, difference }) {
  const value = Number(summary?.percentage);

  const safePercent = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;

  const TrendIcon = Number(difference) < 0 ? FiTrendingDown : FiTrendingUp;

  return (
    <div
      className={`
                ${PANEL}
                flex
                min-h-[104px]
                items-center
                gap-3
                p-3
                sm:p-4
            `}
    >
      <div
        className="
                    relative
                    flex
                    h-[64px]
                    w-[64px]
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                "
        style={{
          background: `conic-gradient(
                        #10b981 ${safePercent}%,
                        #dff4ea ${safePercent}% 100%
                    )`,
        }}
      >
        <div
          className="
                        flex
                        h-[49px]
                        w-[49px]
                        items-center
                        justify-center
                        rounded-full
                        bg-white
                    "
        >
          <strong
            className="
                            text-[13px]
                            font-extrabold
                            text-[#0f2747]
                        "
          >
            {percent(summary?.percentage)}
          </strong>
        </div>
      </div>

      <div
        className="
                    min-w-0
                    flex-1
                "
      >
        <p
          className="
                        m-0
                        text-[10px]
                        font-medium
                        text-slate-500
                        sm:text-[11px]
                    "
        >
          Doğru cavab faizi
        </p>

        <div
          className="
                        mt-0.5
                        flex
                        flex-wrap
                        items-end
                        gap-x-2
                    "
        >
          <strong
            className="
                            text-xl
                            font-extrabold
                            leading-none
                            text-[#0f2747]
                        "
          >
            {percent(summary?.percentage)}
          </strong>

          <span
            className="
                            text-[11px]
                            font-semibold
                            tabular-nums
                            text-slate-500
                        "
          >
            {summary?.correct !== null &&
            summary?.correct !== undefined &&
            summary?.total !== null &&
            summary?.total !== undefined ? (
              <span
                className="
            text-[11px]
            font-semibold
            tabular-nums
            text-slate-500
        "
              >
                {numberFormatter.format(summary.correct)}

                {" / "}

                {numberFormatter.format(summary.total)}
              </span>
            ) : (
              <span
                className="
            text-[10px]
            text-slate-400
        "
              >
                Sual statistikası yoxdur
              </span>
            )}
          </span>
        </div>

        {difference !== null &&
          difference !== undefined &&
          Number.isFinite(Number(difference)) && (
            <div
              className={`
                                mt-2
                                inline-flex
                                items-center
                                gap-1
                                text-[9px]
                                font-semibold
                                ${
                                  Number(difference) < 0
                                    ? "text-amber-600"
                                    : "text-emerald-500"
                                }
                            `}
            >
              <TrendIcon size={11} />

              {Number(difference) > 0 ? "+" : ""}

              {numberFormatter.format(difference)}

              <span
                className="
                                    font-normal
                                    text-slate-400
                                "
              >
                əvvəlki həftəyə görə
              </span>
            </div>
          )}
      </div>

      <span
        className="
                    hidden
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-emerald-50
                    text-emerald-400
                    sm:flex
                "
      >
        <FiTarget size={17} />
      </span>
    </div>
  );
}

/* =====================================================
   RESULTS CHART
===================================================== */

function ResultsChart({ results }) {
  const items = useMemo(
    () =>
      [...results]
        .sort((a, b) => getResultDate(a) - getResultDate(b))
        .slice(-10),
    [results],
  );

  const chartData = useMemo(
    () => ({
      labels: items.map((item) =>
        shortDate(item?.submittedAt || item?.completedAt || item?.createdAt),
      ),
      datasets: [
        {
          data: items.map((item) =>
            Number(
              item?.score ?? item?.percentage ?? item?.correctPercentage ?? 0,
            ),
          ),
          borderColor: "#10b981",
          backgroundColor: "rgba(16,185,129,.11)",
          pointBackgroundColor: "#10b981",
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          pointRadius: 3.2,
          pointHoverRadius: 5,
          borderWidth: 2.2,
          fill: true,
          tension: 0.38,
        },
      ],
    }),
    [items],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 350,
      },
      interaction: {
        intersect: false,
        mode: "index",
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          footerFont: { family: DASHBOARD_FONT_FAMILY },
          displayColors: false,
          backgroundColor: "#ffffff",
          titleColor: "#64748b",
          bodyColor: "#0f2747",
          borderColor: "#e2e8f0",
          borderWidth: 1,
          padding: 10,
          titleFont: {
            family: DASHBOARD_FONT_FAMILY,
            size: 10,
          },
          bodyFont: {
            family: DASHBOARD_FONT_FAMILY,
            size: 11,
            weight: "bold",
          },
          callbacks: {
            title: (context) => {
              const item = items[context?.[0]?.dataIndex];

              return formatDate(
                item?.submittedAt || item?.completedAt || item?.createdAt,
              );
            },
            label: (context) => {
              const item = items[context.dataIndex];

              return `${item?.title || "Sınaq"}: ${percent(context.parsed.y)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          border: {
            display: false,
          },
          ticks: {
            color: "#94a3b8",
            font: {
              family: DASHBOARD_FONT_FAMILY,
              size: 9,
            },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 5,
          },
        },
        y: {
          min: 0,
          max: 100,
          border: {
            display: false,
          },
          grid: {
            color: "#eef4f1",
            drawTicks: false,
          },
          ticks: {
            color: "#94a3b8",
            font: {
              family: DASHBOARD_FONT_FAMILY,
              size: 9,
            },
            padding: 5,
            stepSize: 25,
            callback: (value) => `${value}%`,
          },
        },
      },
    }),
    [items],
  );

  return (
    <section
      className={`
                ${PANEL}
                flex
                min-h-65
                flex-col
                p-3.5
                sm:p-4
            `}
    >
      <SectionHeading
        icon={FiBarChart2}
        title="Nəticələrin inkişafı"
        description="Son tamamlanmış sınaqların son nəticələri"
        to="/exam-results"
      />

      {!items.length ? (
        <div
          className="
                        flex
                        flex-1
                        items-center
                        justify-center
                        text-xs
                        text-slate-400
                    "
        >
          Hələ nəticə yoxdur.
        </div>
      ) : (
        <div
          className="
                        relative
                        mt-3
                        h-46.25
                        min-w-0
                    "
        >
          <Line data={chartData} options={options} />
        </div>
      )}
    </section>
  );
}

/* =====================================================
   EXAM DISTRIBUTION
===================================================== */

function AnswerDistribution({ performance }) {
  const correct = Math.max(0, Number(performance?.correctCount) || 0);

  const wrong = Math.max(0, Number(performance?.wrongCount) || 0);

  const unanswered = Math.max(0, Number(performance?.unansweredCount) || 0);

  /*
        Əgər köhnə nəticələrdə
        unansweredCount mövcud deyilsə,
        total-dan qalan hissəni boş kimi
        hesablaya bilərik.
    */
  const totalFromBackend = Math.max(
    0,
    Number(performance?.totalQuestions) || 0,
  );

  const calculatedTotal = correct + wrong + unanswered;

  const missing = Math.max(0, totalFromBackend - calculatedTotal);

  const blank = unanswered + missing;

  const total = correct + wrong + blank;

  const rows = [
    {
      label: "Düz cavablar",

      value: correct,

      color: "#10b981",
    },

    {
      label: "Səhv cavablar",

      value: wrong,

      color: "#ef4444",
    },

    {
      label: "Boş cavablar",

      value: blank,

      color: "#3b82f6",
    },
  ];

  const chartData = useMemo(
    () => ({
      labels: rows.map((item) => item.label),

      datasets: [
        {
          data: rows.map((item) => item.value),

          backgroundColor: rows.map((item) => item.color),

          borderWidth: 0,

          borderRadius: 5,

          spacing: 3,

          hoverOffset: 4,
        },
      ],
    }),
    [correct, wrong, blank],
  );

  const options = useMemo(
    () => ({
      responsive: true,

      maintainAspectRatio: false,

      cutout: "72%",

      animation: {
        duration: 350,
      },

      plugins: {
        legend: {
          display: false,
        },

        tooltip: {
          footerFont: { family: DASHBOARD_FONT_FAMILY },
          titleFont: { family: DASHBOARD_FONT_FAMILY },
          bodyFont: { family: DASHBOARD_FONT_FAMILY },
          backgroundColor: "#ffffff",

          titleColor: "#0f2747",

          bodyColor: "#475569",

          borderColor: "#e2e8f0",

          borderWidth: 1,

          padding: 10,

          displayColors: true,

          callbacks: {
            label: (context) => {
              const value = Number(context.raw) || 0;

              const percentage = total > 0 ? (value / total) * 100 : 0;

              return `${context.label}: ${value} · ${numberFormatter.format(
                percentage,
              )}%`;
            },
          },
        },
      },
    }),
    [total],
  );

  return (
    <section
      className={`
                ${PANEL}
                min-h-[260px]
                p-3.5
                sm:p-4
            `}
    >
      <SectionHeading
        icon={FiCheckCircle}
        title="Cavabların bölgüsü"
        description="Bütün tamamlanmış sınaqlar üzrə ümumi nəticə"
      />

      {total === 0 ? (
        <div
          className="
                                flex
                                min-h-[190px]
                                items-center
                                justify-center
                                text-xs
                                text-slate-400
                            "
        >
          Hələ cavab statistikası yoxdur.
        </div>
      ) : (
        <div
          className="
                                mt-4
                                grid
                                min-w-0
                                items-center
                                gap-5
                                sm:grid-cols-[155px_minmax(0,1fr)]
                                xl:grid-cols-[150px_minmax(0,1fr)]
                            "
        >
          {/* DONUT */}

          <div
            className="
                                    relative
                                    mx-auto
                                    h-[150px]
                                    w-[150px]
                                "
          >
            <Doughnut data={chartData} options={options} />

            <div
              className="
                                        pointer-events-none
                                        absolute
                                        inset-0
                                        flex
                                        flex-col
                                        items-center
                                        justify-center
                                    "
            >
              <strong
                className="
                                            text-[25px]
                                            font-extrabold
                                            leading-none
                                            text-[#0f2747]
                                        "
              >
                {total}
              </strong>

              <span
                className="
                                            mt-1
                                            text-[9px]
                                            text-slate-400
                                        "
              >
                cavab
              </span>
            </div>
          </div>

          {/* LEGEND */}

          <div
            className="
                                    space-y-3
                                "
          >
            {rows.map((item) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;

              return (
                <div
                  key={item.label}
                  className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                    "
                >
                  <span
                    className="
                                                            h-2.5
                                                            w-2.5
                                                            shrink-0
                                                            rounded-full
                                                        "
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <div
                    className="
                                                            min-w-0
                                                            flex-1
                                                        "
                  >
                    <p
                      className="
                                                                m-0
                                                                text-[10px]
                                                                font-medium
                                                                text-slate-500
                                                            "
                    >
                      {item.label}
                    </p>

                    <div
                      className="
                                                                mt-0.5
                                                                flex
                                                                items-baseline
                                                                gap-1.5
                                                            "
                    >
                      <strong
                        className="
                                                                    text-[14px]
                                                                    font-bold
                                                                    tabular-nums
                                                                    text-[#0f2747]
                                                                "
                      >
                        {numberFormatter.format(item.value)}
                      </strong>

                      <span
                        className="
                                                                    text-[9px]
                                                                    font-medium
                                                                    text-slate-400
                                                                "
                      >
                        {numberFormatter.format(percentage)}%
                      </span>
                    </div>

                    <div
                      className="
                                                                mt-1.5
                                                                h-1
                                                                overflow-hidden
                                                                rounded-full
                                                                bg-slate-100
                                                            "
                    >
                      <div
                        className="
                                                                    h-full
                                                                    rounded-full
                                                                "
                        style={{
                          width: `${Math.min(100, Math.max(0, percentage))}%`,

                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

/* =====================================================
   MOTIVATION CARD
===================================================== */

function MotivationCard() {
  return (
    <section
      className="
                relative
                hidden
                min-h-[260px]
                overflow-hidden
                rounded-[18px]
                border
                border-solid
                border-emerald-100
                bg-gradient-to-br
                from-[#ecfff7]
                via-[#cffff0]
                to-[#82e6bd]
                p-4
                xl:block
            "
    >
      <div
        className="
                    relative
                    z-10
                    max-w-[145px]
                "
      >
        <h2
          className="
                        m-0
                        text-[24px]!
                        font-extrabold!
                        leading-[1.15]
                        text-[#0f2747]
                    "
        >
          Hədəflərinə
          <br />
          daha yaxınsan!
        </h2>

        <p
          className="
                        mb-0
                        mt-3
                        text-[10px]
                        leading-4
                        text-[#3f6c62]
                    "
        >
          Davam et, hər sınaq səni zirvəyə aparır.
        </p>
      </div>

      <div
        className="
                    absolute
                    -bottom-8
                    -right-14
                    h-52
                    w-52
                    rotate-45
                    rounded-[48px]
                    bg-emerald-500/10
                "
      />

      <div
        className="
                    absolute
                    bottom-5
                    right-5
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-full
                    bg-white/30
                    text-emerald-700
                    backdrop-blur
                "
      >
        <FiTarget size={31} />
      </div>

      <div
        className="
                    absolute
                    bottom-0
                    left-0
                    h-20
                    w-full
                    bg-gradient-to-t
                    from-emerald-500/15
                    to-transparent
                "
      />
    </section>
  );
}

/* =====================================================
   ACTIVITY TREND
===================================================== */

function ActivityTrend({ activity }) {
  const [period, setPeriod] = useState(7);

  const days = useMemo(
    () => (activity?.days || []).slice(-period),
    [activity, period],
  );

  const total = useMemo(
    () => days.reduce((sum, item) => sum + (Number(item?.seconds) || 0), 0),
    [days],
  );

  const activeDays = useMemo(
    () => days.filter((item) => Number(item?.seconds) > 0).length,
    [days],
  );

  const average = activeDays ? total / activeDays : 0;

  const chartData = useMemo(
    () => ({
      labels: days.map((item) => shortDate(item.date)),
      datasets: [
        {
          data: days.map((item) => (Number(item.seconds) || 0) / 60),
          backgroundColor: days.map((_, index) =>
            index === days.length - 2 ? "#10b981" : "rgba(52,211,153,.48)",
          ),
          hoverBackgroundColor: "#10b981",
          borderRadius: 5,
          borderSkipped: false,
          maxBarThickness: period === 7 ? 38 : 18,
          categoryPercentage: period === 7 ? 0.65 : 0.9,
          barPercentage: 0.85,
        },
      ],
    }),
    [days, period],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 350,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          footerFont: { family: DASHBOARD_FONT_FAMILY },
          titleFont: { family: DASHBOARD_FONT_FAMILY },
          bodyFont: { family: DASHBOARD_FONT_FAMILY },
          displayColors: false,
          backgroundColor: "#fff",
          titleColor: "#64748b",
          bodyColor: "#0f2747",
          borderColor: "#e2e8f0",
          borderWidth: 1,
          padding: 10,
          callbacks: {
            title: (context) => {
              const index = context?.[0]?.dataIndex;

              return days?.[index]?.date || "";
            },
            label: (context) => formatDuration((context.parsed.y || 0) * 60),
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          border: {
            display: false,
          },
          ticks: {
            color: "#94a3b8",
            font: {
              family: DASHBOARD_FONT_FAMILY,
              size: 9,
            },
            maxRotation: 0,
            autoSkip: period !== 7,
            maxTicksLimit: period === 7 ? 7 : 8,
          },
        },
        y: {
          beginAtZero: true,
          border: {
            display: false,
          },
          grid: {
            color: "#eef4f1",
            drawTicks: false,
          },
          ticks: {
            color: "#94a3b8",
            font: {
              family: DASHBOARD_FONT_FAMILY,
              size: 9,
            },
            padding: 5,
            maxTicksLimit: 4,
            callback: (value) => `${value}`,
          },
        },
      },
    }),
    [days, period],
  );

  const previousPeriod = Number(activity?.previousPeriodSeconds);

  const comparison =
    Number.isFinite(previousPeriod) && previousPeriod > 0
      ? ((total - previousPeriod) / previousPeriod) * 100
      : null;

  return (
    <section
      className={`
                ${PANEL}
                mb-4
                p-3.5
                sm:p-4
            `}
    >
      <SectionHeading
        icon={FiActivity}
        title="Aktivlik tendensiyası"
        description="Gündəlik aktiv vaxt (dəqiqə)"
      >
        <div
          className="
                        grid
                        grid-cols-3
                        overflow-hidden
                        rounded-[10px]
                        border
                        border-solid
                        border-slate-100
                        bg-slate-50
                    "
        >
          {[7, 30, 90].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={`
                                    dashboard-period min-h-7
                                    border-0
                                    px-3
                                    text-[9px]
                                    font-semibold
                                    transition
                                    ${
                                      period === value
                                        ? `
                                                bg-emerald-500
                                                text-white
                                                shadow-sm
                                            `
                                        : `
                                                bg-transparent
                                                text-slate-500
                                            `
                                    }
                                `}
            >
              {value} gün
            </button>
          ))}
        </div>
      </SectionHeading>

      <div
        className="
                    mt-3
                    grid
                    min-w-0
                    gap-3
                    lg:grid-cols-[minmax(0,1fr)_230px]
                "
      >
        <div
          className="
                        relative
                        h-[170px]
                        min-w-0
                        sm:h-[185px]
                    "
        >
          <Bar data={chartData} options={options} />
        </div>

        <div
          className="
                        grid
                        grid-cols-2
                        gap-2
                        lg:grid-cols-2
                    "
        >
          <div
            className="
                            rounded-[14px]
                            bg-[#f7fbfa]
                            p-3
                        "
          >
            <span
              className="
                                text-[9px]
                                text-slate-400
                            "
            >
              Bu dövrdə
            </span>

            <strong
              className="
                                mt-1
                                block
                                text-sm
                                leading-5
                                text-[#0f2747]
                            "
            >
              {formatDuration(total)}
            </strong>
          </div>

          <div
            className="
                            rounded-[14px]
                            bg-[#f7fbfa]
                            p-3
                        "
          >
            <span
              className="
                                text-[9px]
                                text-slate-400
                            "
            >
              Ortalama
            </span>

            <strong
              className="
                                mt-1
                                block
                                text-sm
                                text-[#0f2747]
                            "
            >
              {formatDuration(average)}
            </strong>
          </div>

          <div
            className="
                            col-span-2
                            flex
                            items-center
                            gap-3
                            rounded-[14px]
                            bg-gradient-to-r
                            from-emerald-50
                            to-[#f4fffa]
                            p-3
                        "
          >
            <span
              className="
                                flex
                                h-9
                                w-9
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                bg-white
                                text-emerald-500
                                shadow-sm
                            "
            >
              <FiTrendingUp size={20} />
            </span>

            <div>
              <strong
                className="
                                    block
                                    text-sm
                                    text-emerald-500
                                "
              >
                {comparison !== null
                  ? `${comparison > 0 ? "+" : ""}${numberFormatter.format(
                      comparison,
                    )}%`
                  : "Aktiv"}
              </strong>

              <span
                className="
                                    text-[9px]
                                    text-slate-400
                                "
              >
                əvvəlki dövrə görə
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================
   THUMBNAIL
===================================================== */

const LATEST_PANELS_STYLES =
  "/* Styles affect only the three latest-material panels. */\n.lpv-panel {\n  box-sizing:border-box; min-width:0; width:100%; padding:14px; position:relative;\n  isolation:isolate; container:latest-panel / inline-size;\n  border:1px solid rgba(255,255,255,.96); border-radius:23px;\n  background:radial-gradient(ellipse at 80% -10%,#b6efd76b,transparent 53%),linear-gradient(125deg,#f5fffb 0%,#e8fbf3 55%,#dcf7ed 100%);\n  box-shadow:0 6px 22px #0865450a,inset 0 1px 0 #fff;\n  color:#112a32; font-family:MagistrNunitoSans,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;\n  font-size:13px; line-height:1.5;\n}\n.lpv-panel *, .lpv-panel *::before, .lpv-panel *::after { box-sizing:border-box; }\n.lpv-panel :is(h2,p) { margin:0; }\n.lpv-panel a { text-decoration:none; -webkit-tap-highlight-color:transparent; }\n.lpv-panel :is(a,button):focus-visible { outline:3px solid #07885f; outline-offset:3px; }\n.lpv-panel .lpv-heading { position:relative; display:grid; grid-template-columns:44px minmax(0,1fr) auto; grid-template-rows:auto auto; align-items:center; column-gap:11px; min-width:0; padding:3px 4px 14px; }\n.lpv-panel .lpv-heading-icon { position:relative; z-index:1; grid-column:1; grid-row:1 / 3; display:grid; place-items:center; width:44px; height:48px; border-radius:15px; color:#fff; background:linear-gradient(135deg,#78dcb0,#129269 66%,#078157); box-shadow:inset 0 1px 1px #ecfff8bf,0 5px 12px #12926916; }\n.lpv-panel .lpv-heading-icon::before { position:absolute; content:''; inset:8px; border-radius:10px; background:linear-gradient(140deg,#008e5d,#046946); transform:rotate(-4deg); box-shadow:inset 0 1px 3px #3cd79666; }\n.lpv-panel .lpv-heading-icon svg { position:relative; z-index:1; width:24px; height:24px; stroke-width:1.7; }\n.lpv-panel .lpv-heading h2 { position:relative; z-index:1; grid-column:2; grid-row:1; color:#102731; font-size:19px; font-weight:750; line-height:1.25; letter-spacing:-.035em; overflow-wrap:anywhere; }\n.lpv-panel .lpv-description { position:relative; z-index:1; grid-column:2 / 4; grid-row:2; align-self:start; margin-top:3px; color:#668b80; font-size:10px; line-height:1.5; padding-right:5px; }\n.lpv-panel .lpv-all { position:relative; z-index:2; grid-column:3; grid-row:1; display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:35px; padding:7px 10px; border:1px solid #ffffffa6; border-radius:999px; background:linear-gradient(120deg,#009e70,#006c4d); box-shadow:0 4px 12px #0b996018,inset 0 1px 0 #3ee2ae55; color:#fff !important; font-size:10px; font-weight:600; line-height:1.4; white-space:nowrap; transition:transform .18s,box-shadow .18s; }\n.lpv-panel .lpv-all:hover { transform:translateY(-1px); box-shadow:0 6px 16px #0b996026; }\n.lpv-panel .lpv-all svg { flex:0 0 auto; }\n.lpv-panel .lpv-art { position:absolute; z-index:0; pointer-events:none; right:75px; top:-12px; width:116px; height:86px; opacity:.58; }\n.lpv-panel .lpv-art-halo { position:absolute; width:158px; height:82px; left:-19px; top:-4px; border-radius:50%; background:radial-gradient(ellipse,#70dfb488,#acf2d847 53%,transparent 72%); }\n.lpv-panel .lpv-art-back { position:absolute; width:49px; height:61px; top:0; right:15px; border-radius:10px; background:linear-gradient(135deg,#f4fff3,#a3edcb); transform:rotate(23deg); box-shadow:inset 1px 1px 2px #fff; }\n.lpv-panel .lpv-art-front { position:absolute; width:52px; height:63px; right:35px; top:15px; display:grid; place-items:center; border-radius:10px; background:linear-gradient(130deg,#b4f6d9,#35b988); transform:rotate(14deg); box-shadow:inset 1px 1px 2px #ffffffc4,3px 4px 0 #2fbb8c1c,0 12px 14px #21a87714; color:#f6fffa; }\n.lpv-panel .lpv-art-front > svg { width:34px; height:34px; stroke-width:1.6; }\n.lpv-panel .lpv-art-front > b { font-size:14px; padding:3px 8px; border-radius:5px; background:linear-gradient(120deg,#58d4a2,#0b9b6e); box-shadow:0 4px 7px #008d6726; color:#fff; line-height:1.5; }\n.lpv-panel .lpv-art-pdf .lpv-art-front { background:linear-gradient(135deg,#f7fff9,#c1f1d8); border-radius:7px 17px 7px 7px; }\n.lpv-panel .lpv-art-video .lpv-art-front { width:67px; height:46px; top:22px; right:24px; transform:rotate(-13deg); }\n.lpv-panel .lpv-art-video .lpv-art-front svg { width:23px; height:23px; fill:currentColor; }\n.lpv-panel .lpv-art-video .lpv-art-back { width:61px; height:43px; top:10px; right:21px; transform:rotate(-4deg); }\n.lpv-panel .lpv-art-spark { position:absolute; width:14px; height:20px; background:#4cce9c; clip-path:polygon(50% 0,65% 35%,100% 50%,65% 65%,50% 100%,35% 65%,0 50%,35% 35%); }\n.lpv-panel .lpv-art-spark-one { left:5px; top:33px; }\n.lpv-panel .lpv-art-spark-two { right:6px; top:65px; width:8px; height:11px; }\n.lpv-panel .lpv-art-dot { position:absolute; right:6px; top:12px; width:12px; height:17px; border-radius:50%; background:linear-gradient(100deg,#aef4c6,#38b481); transform:rotate(-30deg); }\n.lpv-panel .lpv-list { position:relative; z-index:1; display:grid; gap:9px; min-width:0; }\n.lpv-panel .lpv-row { display:flex; align-items:center; gap:10px; min-width:0; width:100%; min-height:79px; padding:9px; border:1px solid #ffffffd1; border-radius:17px; background:#ffffffeb; color:#172c35; box-shadow:0 2px 4px #176c4502; transition:background .18s,box-shadow .18s,transform .18s; }\n.lpv-panel .lpv-row:hover { color:#152f2a; background:#fff; box-shadow:0 5px 16px #1674530a; transform:translateY(-1px); }\n.lpv-panel .lpv-thumbnail { position:relative; display:grid; place-items:center; width:74px; height:55px; flex:0 0 auto; overflow:hidden; border-radius:12px; background:linear-gradient(135deg,#ddf9e9,#96ddb9); color:#12865f; }\n.lpv-panel .lpv-thumbnail-pdf { background:linear-gradient(135deg,#e0f8f5,#bcdfed); color:#2c8b8a; }\n.lpv-panel .lpv-thumbnail-video { background:linear-gradient(135deg,#8cdcab,#17895d); color:#fff; }\n.lpv-panel .lpv-thumbnail img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }\n.lpv-panel .lpv-play-overlay { position:relative; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; background:#fff; color:#09885d; box-shadow:0 2px 8px #00553d1f; }\n.lpv-panel .lpv-play-overlay svg { margin-left:2px; fill:currentColor; }\n.lpv-panel .lpv-copy { min-width:0; flex:1; }\n.lpv-panel .lpv-title { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; overflow-wrap:anywhere; color:#172b37; font-size:13px; font-weight:650; line-height:1.4; letter-spacing:-.01em; }\n.lpv-panel .lpv-meta { display:flex; flex-wrap:wrap; align-items:center; gap:3px 8px; margin-top:5px; color:#8a9aa8; font-size:10px; line-height:1.45; min-width:0; overflow-wrap:anywhere; }\n.lpv-panel .lpv-subject { display:-webkit-box; -webkit-line-clamp:1; -webkit-box-orient:vertical; overflow:hidden; max-width:100%; padding:1px 6px; border-radius:5px; color:#25735b; background:#eafaf2; }\n.lpv-panel .lpv-date { display:inline-flex; align-items:center; gap:5px; min-width:0; white-space:nowrap; }\n.lpv-panel .lpv-date svg { flex:0 0 auto; }\n.lpv-panel .lpv-row-end { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; flex:0 0 auto; }\n.lpv-panel .lpv-arrow { display:grid; place-items:center; width:31px; height:31px; border-radius:50%; color:#157155; background:#e7faf1; }\n.lpv-panel .lpv-download { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:36px; padding:8px 10px; border-radius:12px; color:#126d50; background:linear-gradient(120deg,#e9fff3,#c7f6df); font-size:11px; font-weight:650; white-space:nowrap; }\n.lpv-panel .lpv-score { color:#0d815c; background:#e0f7ea; padding:1px 5px; border-radius:5px; font-size:10px; font-weight:600; }\n.lpv-panel .lpv-empty { min-height:175px; display:grid; place-items:center; padding:20px; color:#78998c; font-size:12px; background:#ffffff9c; border-radius:16px; }\n@container latest-panel (max-width:350px) {\n  .lpv-panel .lpv-heading { grid-template-columns:38px minmax(0,1fr) auto; column-gap:8px; padding-inline:1px; }\n  .lpv-panel .lpv-heading-icon { width:38px; height:43px; border-radius:13px; }\n  .lpv-panel .lpv-heading-icon::before { inset:7px; border-radius:8px; }\n  .lpv-panel .lpv-heading-icon svg { width:22px; height:22px; }\n  .lpv-panel .lpv-heading h2 { font-size:17px; }\n  .lpv-panel .lpv-description { font-size:9px; }\n  .lpv-panel .lpv-all { padding:7px 8px; font-size:9px; gap:4px; }\n  .lpv-panel .lpv-all svg { width:12px; }\n  .lpv-panel .lpv-thumbnail { width:58px; height:48px; border-radius:10px; }\n  .lpv-panel .lpv-row { gap:8px; padding:8px; }\n  .lpv-panel .lpv-title { font-size:12px; }\n  .lpv-panel .lpv-meta { font-size:9px; gap:3px 6px; }\n  .lpv-panel .lpv-download { padding:8px; gap:4px; font-size:10px; }\n  .lpv-panel .lpv-download svg { width:15px; }\n  .lpv-panel .lpv-arrow { width:27px; height:27px; }\n}\n@container latest-panel (max-width:275px) {\n  .lpv-panel .lpv-heading { grid-template-columns:35px minmax(0,1fr); }\n  .lpv-panel .lpv-heading-icon { grid-row:1 / 3; width:35px; height:40px; }\n  .lpv-panel .lpv-heading h2 { grid-column:2; }\n  .lpv-panel .lpv-description { grid-column:2; }\n  .lpv-panel .lpv-all { grid-column:1 / 3; grid-row:3; justify-self:end; margin-top:8px; min-height:32px; }\n  .lpv-panel .lpv-art { right:0; }\n  .lpv-panel .lpv-thumbnail { width:49px; height:43px; }\n  .lpv-panel .lpv-download { width:32px; height:34px; padding:7px; }\n  .lpv-panel .lpv-download > span { display:none; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .lpv-panel :is(.lpv-row,.lpv-all) { transition:none; }\n}\n\n.lpv-panel button.lpv-row { font:inherit; text-align:left; cursor:pointer; }\n.lpv-panel button.lpv-row:disabled { cursor:wait; opacity:.65; }\n.lpv-panel .lpv-action-error { margin:10px 0 0; padding:10px 12px; border:1px solid #f1d2cd; border-radius:12px; background:#fff4f1; color:#a44037; font-size:12px; line-height:1.6; overflow-wrap:anywhere; }\n@keyframes lpv-spin { to { transform:rotate(360deg); } }\n.lpv-panel .lpv-loading { animation:lpv-spin 1s linear infinite; }\n@media (prefers-reduced-motion:reduce) { .lpv-panel .lpv-loading { animation:none; } }\n";

function LatestPanelCalendarIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  );
}

function LatestPanelArtwork({ type, Icon }) {
  return (
    <div className={`lpv-art lpv-art-${type}`} aria-hidden="true">
      <span className="lpv-art-halo" />
      <span className="lpv-art-spark lpv-art-spark-one" />
      <span className="lpv-art-spark lpv-art-spark-two" />
      <span className="lpv-art-dot" />
      <span className="lpv-art-back" />
      <span className="lpv-art-front">
        {type === "pdf" ? <b>PDF</b> : type === "video" ? <FiPlay /> : <Icon />}
      </span>
    </div>
  );
}

function Thumbnail({ url, Icon, type }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`lpv-thumbnail lpv-thumbnail-${type}`} aria-hidden="true">
      {url && !failed ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon size={26} />
      )}
      {type === "video" && url && !failed && (
        <span className="lpv-play-overlay">
          <FiPlay size={17} />
        </span>
      )}
    </div>
  );
}

/* =====================================================
   LATEST PANEL
===================================================== */

function LatestPanel({ title, type, items = [], Icon, to }) {
  const navigate = useNavigate();
  const authToken = useSelector((state) => state.auth.token);
  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const requestRef = useRef(null);

  useEffect(() => {
    return () => {
      const request = requestRef.current;
      requestRef.current = null;
      try {
        request?.pdfWindow?.close();
      } catch {
        // The user may already have closed the reserved PDF tab.
      }
    };
  }, [authToken]);

  const handleItemClick = async (item) => {
    if (requestRef.current) return;

    const id = item?._id || item?.id;
    if (!id) {
      setActionError("Materialın ID-si tapılmadı.");
      return;
    }

    if (!authToken && (type === "exam" || item.access === "private")) {
      navigate("/login");
      return;
    }

    const request = { id, pdfWindow: null };
    requestRef.current = request;
    setPendingId(id);
    setActionError("");

    // Reserve the tab inside the click event, before the signed-URL request.
    if (type === "pdf") {
      try {
        request.pdfWindow = window.open("about:blank", "_blank");
        if (request.pdfWindow) {
          request.pdfWindow.opener = null;
          request.pdfWindow.document.title = "PDF hazırlanır...";
        }
      } catch {
        try {
          request.pdfWindow?.close();
        } catch {
          /* Already closed. */
        }
        request.pdfWindow = null;
      }
    }

    try {
      if (type === "exam") {
        const response = await startExamSession(id, authToken);
        if (requestRef.current !== request) return;

        const sessionToken = response?.session?.token;
        if (
          response?.success === false ||
          typeof sessionToken !== "string" ||
          !sessionToken.trim()
        ) {
          throw new Error(
            response?.message || "Sınaq sessiyası yaradıla bilmədi.",
          );
        }

        // A cache failure must not prevent opening an already-created session.
        try {
          localStorage.setItem(`examSessionToken_${id}`, sessionToken);
        } catch {
          // The session token is also passed through the route.
        }
        navigate(`/exam-answers/${encodeURIComponent(sessionToken)}`);
        return;
      }

      let response;
      if (item.access === "private") {
        response = await getPrivatePDFUrl(id, authToken);
      } else {
        try {
          response = await getPublicPDFUrl(id);
        } catch (pdfError) {
          const status = pdfError?.response?.status;
          // Some dashboard summaries omit access; the authenticated endpoint
          // still performs its normal server-side access checks.
          if (!item.access && authToken && (status === 403 || status === 404)) {
            if (requestRef.current !== request) return;
            response = await getPrivatePDFUrl(id, authToken);
          } else {
            throw pdfError;
          }
        }
      }
      if (requestRef.current !== request) return;

      const rawUrl = response?.url || response?.signedUrl || response;
      if (
        response?.success === false ||
        typeof rawUrl !== "string" ||
        !rawUrl.trim()
      ) {
        throw new Error(response?.message || "PDF yükləmə linki alınmadı.");
      }
      const pdfUrl = new URL(rawUrl, window.location.href);
      if (pdfUrl.protocol !== "https:" && pdfUrl.protocol !== "http:") {
        throw new Error("PDF yükləmə linki düzgün deyil.");
      }

      if (request.pdfWindow && !request.pdfWindow.closed) {
        request.pdfWindow.location.replace(pdfUrl.href);
        request.pdfWindow = null;
      } else {
        window.location.assign(pdfUrl.href);
      }
    } catch (requestError) {
      try {
        request.pdfWindow?.close();
      } catch {
        /* Already closed. */
      }
      request.pdfWindow = null;
      if (requestRef.current !== request) return;

      const status = requestError?.response?.status;
      const code = requestError?.response?.data?.code || requestError?.code;
      if (status === 401) {
        try {
          localStorage.removeItem("token");
        } catch {
          /* Storage unavailable. */
        }
        navigate("/login", { replace: true });
        return;
      }

      const examMessages = {
        EXAM_ALREADY_COMPLETED: "Bu sınağı artıq tamamlamısınız.",
        EXAM_SESSION_EXPIRED: "Bu sınağın müddəti başa çatıb.",
        EXAM_REACTIVATION_REQUIRED:
          "Bu sınağa yenidən giriş üçün administratorun aktivləşdirməsi lazımdır.",
        VERIFICATION_REQUIRED:
          "Bu sınaqda yalnız təsdiqlənmiş tələbələr iştirak edə bilər.",
        ACCOUNT_INACTIVE: "Hesabınız aktiv deyil.",
      };
      if (
        type === "exam" &&
        [
          "EXAM_ALREADY_COMPLETED",
          "EXAM_SESSION_EXPIRED",
          "EXAM_REACTIVATION_REQUIRED",
        ].includes(code)
      ) {
        try {
          localStorage.removeItem(`examSessionToken_${id}`);
        } catch {
          /* Storage unavailable. */
        }
      }
      setActionError(
        requestError?.response?.data?.message ||
          (type === "exam" && examMessages[code]) ||
          requestError?.message ||
          (type === "exam"
            ? "Sınağı açmaq mümkün olmadı."
            : "PDF-i açmaq mümkün olmadı."),
      );
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setPendingId(null);
      }
    }
  };

  return (
    <section className={`lpv-panel lpv-panel-${type}`}>
      <style>{LATEST_PANELS_STYLES}</style>
      <div className="lpv-heading">
        <LatestPanelArtwork type={type} Icon={Icon} />
        <span className="lpv-heading-icon" aria-hidden="true">
          <Icon size={25} />
        </span>
        <h2>{title}</h2>
        <p className="lpv-description">
          {type === "exam"
            ? "Yeni əlavə olunmuş sınaqlara nəzər salın"
            : type === "pdf"
              ? "Ən son əlavə olunmuş faylları endirin"
              : "Ən yeni videoları izləyin və öyrənin"}
        </p>
        <Link className="lpv-all" to={to}>
          Hamısına bax <FiArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <div className="lpv-list">
        {!items.length ? (
          <div className="lpv-empty">Məlumat yoxdur.</div>
        ) : (
          items.slice(0, 3).map((item) => {
            const subjects = Array.isArray(item?.subjects)
              ? item.subjects
                  .map((subject) =>
                    typeof subject === "string"
                      ? subject
                      : subject?.name || subject?.title,
                  )
                  .filter(Boolean)
                  .join(" · ")
              : item?.subject;
            const questions = item?.questionCount ?? item?.totalQuestions;
            const itemScore =
              item?.score ?? item?.lastScore ?? item?.percentage;
            const sizeText =
              item?.fileSizeText || item?.sizeText || item?.fileSize;
            const duration =
              item?.durationText ||
              (item?.duration ? `${item.duration} dəq` : "");
            const id = item?._id || item?.id;
            const isPending = pendingId === id;
            const Row = type === "video" ? Link : "button";
            const rowProps =
              type === "video"
                ? { to: id ? `/videos/${encodeURIComponent(id)}` : to }
                : {
                    type: "button",
                    onClick: () => handleItemClick(item),
                    disabled: pendingId !== null,
                    "aria-busy": isPending,
                  };
            return (
              <Row className="lpv-row" key={item._id || item.id} {...rowProps}>
                <Thumbnail url={item.thumbnailUrl} Icon={Icon} type={type} />
                <div className="lpv-copy">
                  <p className="lpv-title" title={item.title}>
                    {item.title || "Adsız material"}
                  </p>
                  <div className="lpv-meta">
                    {type === "exam" && (
                      <span className="lpv-subject">
                        {subjects || "Ümumi sınaq"}
                      </span>
                    )}
                    {type === "exam" && !!questions && (
                      <span>{questions} sual</span>
                    )}
                    {type === "pdf" && !!sizeText && <span>{sizeText}</span>}
                    <span className="lpv-date">
                      <LatestPanelCalendarIcon />
                      {formatDate(item.createdAt)}
                    </span>
                    {type === "video" && !!duration && <span>{duration}</span>}
                  </div>
                </div>
                <span className="lpv-row-end">
                  {type === "exam" &&
                    itemScore !== undefined &&
                    itemScore !== null && (
                      <span className="lpv-score">{percent(itemScore)}</span>
                    )}
                  {type === "pdf" ? (
                    <span className="lpv-download">
                      {isPending ? (
                        <FiLoader
                          className="lpv-loading"
                          size={18}
                          aria-hidden="true"
                        />
                      ) : (
                        <FiDownload size={18} aria-hidden="true" />
                      )}
                      <span>{isPending ? "Açılır..." : "Endir"}</span>
                    </span>
                  ) : (
                    <span className="lpv-arrow" aria-hidden="true">
                      {isPending ? (
                        <FiLoader className="lpv-loading" size={19} />
                      ) : (
                        <FiChevronRight size={19} />
                      )}
                    </span>
                  )}
                </span>
              </Row>
            );
          })
        )}
      </div>
      {actionError && (
        <p className="lpv-action-error" role="alert">
          {actionError}
        </p>
      )}
    </section>
  );
}

/* =====================================================
   MAIN
===================================================== */

export default function StudentMain() {
  const user = useSelector((state) => state.auth.user);

  const token = useSelector((state) => state.auth.token);

  const navigate = useNavigate();

  const [snapshot, setSnapshot] = useState(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  const data = snapshot?.token === token ? snapshot.data : null;

  useEffect(() => {
    if (!token) {
      setSnapshot(null);
      setError("");
      setLoading(false);

      navigate("/login", {
        replace: true,
      });

      return;
    }

    const controller = new AbortController();

    let requestRunning = false;

    const load = async (initial = false) => {
      if (requestRunning || controller.signal.aborted) {
        return;
      }

      requestRunning = true;

      if (initial) {
        setLoading(true);
      }

      try {
        const response = await getStudentDashboard(token, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        if (!response?.success || !response?.dashboard) {
          throw new Error(
            response?.message || "Dashboard məlumatları düzgün deyil.",
          );
        }

        setSnapshot({
          token,
          data: response.dashboard,
        });

        setError("");
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        if (requestError?.response?.status === 401) {
          localStorage.removeItem("token");

          setSnapshot(null);

          navigate("/login", {
            replace: true,
          });

          return;
        }

        if (requestError?.response?.status === 403) {
          setSnapshot(null);
        }

        setError(
          requestError?.response?.data?.message ||
            requestError.message ||
            "Dashboard yüklənmədi.",
        );
      } finally {
        requestRunning = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        load(false);
      }
    };

    load(true);

    const interval = window.setInterval(refreshWhenVisible, 60000);

    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      controller.abort();

      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [token, navigate]);

  const latestResults = useMemo(
    () => getLatestExamResults(data?.performance),
    [data?.performance],
  );

  const performanceSummary = useMemo(
    () => calculatePerformanceSummary(latestResults, data?.performance?.all),
    [latestResults, data?.performance?.all],
  );

  const difference = data?.performance?.differencePoints;

  const firstName = String(data?.user?.name || user?.name || "")
    .trim()
    .split(/\s+/)[0];

  const verification =
    data?.user?.verificationStatus || user?.verificationStatus;

  return (
    <main
      lang="az"
      className="student-dashboard
                relative
                min-h-screen
                min-w-0
                overflow-hidden
                bg-[#f6fbf9]
                px-3
                py-4
                sm:px-5
                lg:px-6
            "
    >
      <style>{DASHBOARD_STYLES}</style>
      <div
        className="
                    relative
                    z-10
                    mx-auto
                    min-w-0
                    w-full
                    max-w-[1160px]
                "
      >
        {/* GREETING */}
        <header className="dashboard-welcome">
          <div className="dashboard-welcome-copy">
            <h1 className="dashboard-welcome-title">
              Salam
              {firstName ? `, ${firstName}!` : "!"}
              <span className="dashboard-welcome-wave" aria-hidden="true">👋</span>
            </h1>
            <p className="dashboard-welcome-description">
              Hazırlığın, nəticələrin və yeni imkanlar bir arada.
            </p>
          </div>
          <svg
            className="dashboard-welcome-art"
            viewBox="0 0 640 220"
            preserveAspectRatio="xMaxYMid slice"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M356 244C396 106 440 6 575-24L684-16C530 37 465 112 447 244Z" fill="#18b08a" opacity=".12" />
            <path d="M401 243C442 109 489 33 650 3L681 67C538 66 478 121 461 242Z" fill="#26c799" opacity=".1" />
            <path d="M343-26C445 1 469 59 501 121C529 175 576 200 668 201L674 241C554 236 501 210 465 144C432 81 413 24 321 7Z" fill="#009978" opacity=".09" />
            <g fill="none" stroke="#68e0ba" strokeWidth="1" opacity=".14">
              <path d="M263 249C285 96 457 9 667 27" />
              <path d="M277 254C299 104 460 22 668 39" />
              <path d="M291 259C314 114 464 35 669 51" />
              <path d="M305 264C329 124 467 48 670 63" />
              <path d="M319 269C344 134 471 61 671 75" />
            </g>
          </svg>
        </header>

        {verification === "pending" && (
          <div
            className="
                                mb-3
                                rounded-xl
                                bg-amber-50
                                px-3
                                py-2
                                text-[10px]
                                text-amber-700
                            "
          >
            Hesabın administrator tərəfindən yoxlanılır.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="
                            mb-3
                            rounded-xl
                            bg-red-50
                            px-3
                            py-2.5
                            text-[11px]
                            text-red-700
                        "
          >
            {error}
            {data && " Son uğurlu məlumatlar göstərilir."}
          </div>
        )}

        {loading && !data && !error && <DashboardSkeleton />}

        {data && (
          <>
            <div
              className="
                                mb-3
                                grid
                                auto-rows-fr
                                grid-cols-2
                                gap-2.5
                                lg:grid-cols-4
                            "
            >
              <ExamStatCard
                title="Toplam sınaq sayı"
                value={data.exams.total}
                added={data.exams.addedThisWeek}
                Icon={FiBookOpen}
                to="/exams/all"
              />

              <ExamStatCard
                title="Mövzu sınaqları"
                value={data.exams.topic.count}
                added={data.exams.topic.addedThisWeek}
                Icon={FiGrid}
                to="/exams/topic"
              />

              <ExamStatCard
                title="Ümumi sınaqlar"
                value={data.exams.general.count}
                added={data.exams.general.addedThisWeek}
                Icon={FiFileText}
                to="/exams/general"
              />

              <CorrectAnswerCard
                summary={performanceSummary}
                difference={difference}
              />
            </div>

            <div
              className="
                                mb-3
                                grid
                                min-w-0
                                gap-3
                                md:grid-cols-2
                                xl:grid-cols-[1.45fr_.95fr_.42fr]
                            "
            >
              <ResultsChart results={latestResults} />

              <AnswerDistribution performance={data.performance.all} />

              <MotivationCard />
            </div>

            <ActivityTrend activity={data.activity} />

            <div
              className="
                                mb-4
                                min-w-0
                            "
            >
              <ActivityLeaderboard />
            </div>

            <div
              className="
                                grid
                                min-w-0
                                gap-3
                                md:grid-cols-2
                                xl:grid-cols-3
                            "
            >
              <LatestPanel
                title="Son sınaqlar"
                type="exam"
                items={data.latest?.exams || []}
                Icon={FiFileText}
                to="/exams"
              />

              <LatestPanel
                title="Son Vəsaitlər"
                type="pdf"
                items={data.latest?.pdfs || []}
                Icon={FiFileText}
                to="/show"
              />

              <div
                className="
                                    md:col-span-2
                                    xl:col-span-1
                                "
              >
                <LatestPanel
                  title="Son videolar"
                  type="video"
                  items={data.latest?.videos || []}
                  Icon={FiPlayCircle}
                  to="/videos"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
