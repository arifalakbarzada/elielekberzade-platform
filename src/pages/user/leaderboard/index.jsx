import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiActivity,
  FiTrendingUp,
  FiArrowRight,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";
import { FaCrown } from "react-icons/fa";
import {
  getActivityLeaderboard,
  getStudentDashboard,
} from "../../../services/base.js";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);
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
const LEADERBOARD_PAGE_TYPOGRAPHY_CSS = `
@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.magistr-leaderboard-page,
.magistr-leaderboard-page :where(h1, h2, h3, h4, h5, h6, p, a, button, input, select, textarea, table, th, td, span, div, strong, b, small, label) {
  font-family: 'MagistrNunitoSans', system-ui, sans-serif !important;
}
.magistr-leaderboard-page :is(h1, h2, h3) {
  font-weight: 800 !important;
  letter-spacing: -.025em;
}
.magistr-leaderboard-page .ml-period {
  font-family: 'MagistrNunitoSans', system-ui, sans-serif !important;
  font-weight: 650;
}
.magistr-leaderboard-page .ml-period[aria-pressed="true"] {
  background: #10b981 !important;
  color: #fff !important;
}
.magistr-leaderboard-page .ml-period[aria-pressed="false"] {
  background: transparent !important;
  color: #64748b !important;
}
.magistr-leaderboard-page .ml-period:focus-visible {
  outline: 2px solid #10b981;
  outline-offset: 2px;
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
function ActivitySectionHeading({
  icon: Icon,
  title,
  description,
  to,
  children,
}) {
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
            className="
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
          titleFont: {
            family: "'MagistrNunitoSans', system-ui, sans-serif",
            weight: "700",
          },
          bodyFont: { family: "'MagistrNunitoSans', system-ui, sans-serif" },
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
              family: "'MagistrNunitoSans', system-ui, sans-serif",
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
              family: "'MagistrNunitoSans', system-ui, sans-serif",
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
      <ActivitySectionHeading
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
                                    ml-period min-h-7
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
      </ActivitySectionHeading>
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
                  ? `${
                      comparison > 0 ? "+" : ""
                    }${numberFormatter.format(comparison)}%`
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
const PERIODS = [
  { key: "day", label: "Gün" },
  { key: "week", label: "Həftə" },
  { key: "month", label: "Ay" },
  { key: "all", label: "Ümumi" },
];
const formatDuration = (seconds = 0) => {
  const value = Number(seconds);
  const totalSeconds = Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} saat ${minutes} dəq`;
  }
  if (minutes > 0) {
    return `${minutes} dəq`;
  }
  return `${totalSeconds} san`;
};
const getInitials = (name = "", surname = "") => {
  const first = String(name || "")
    .trim()
    .charAt(0)
    .toLocaleUpperCase("az-AZ");
  const last = String(surname || "")
    .trim()
    .charAt(0)
    .toLocaleUpperCase("az-AZ");
  return `${first}${last}` || "?";
};
const getRankStyles = (rank) => {
  switch (Number(rank)) {
    case 1:
      return {
        row: "bg-amber-50/60",
        badge: "bg-amber-100 text-amber-700 ring-amber-300",
      };
    case 2:
      return {
        row: "bg-slate-50",
        badge: "bg-slate-200 text-slate-700 ring-slate-300",
      };
    case 3:
      return {
        row: "bg-orange-50/50",
        badge: "bg-orange-100 text-orange-700 ring-orange-300",
      };
    default:
      return {
        row: "bg-white",
        badge: "bg-gray-100 text-gray-600 ring-gray-200",
      };
  }
};
const RankBadge = ({ rank }) => {
  const numericRank = Number(rank);
  const validRank = Number.isInteger(numericRank) && numericRank > 0;
  const styles = getRankStyles(rank);
  return (
    <span className="relative inline-flex shrink-0">
      {numericRank === 1 && (
        <FaCrown
          aria-hidden="true"
          className="
                        absolute -top-3 left-1/2
                        -translate-x-1/2
                        text-[13px] text-amber-500
                    "
        />
      )}
      <span
        className={`
                    inline-flex h-7 min-w-7
                    items-center justify-center
                    rounded-full px-1.5
                    text-xs font-bold tabular-nums
                    ring-1 ring-inset
                    ${styles.badge}
                `}
      >
        {validRank ? numericRank : "—"}
      </span>
    </span>
  );
};
const UserAvatar = ({ user }) => {
  const [failedImage, setFailedImage] = useState(null);
  const image = user?.profileImage;
  const fullName = [user?.name, user?.surname].filter(Boolean).join(" ");
  const classes = `
        h-8 w-8 shrink-0 rounded-full
        ring-1 ring-inset ring-gray-200
    `;
  if (image && failedImage !== image) {
    return (
      <div
        onContextMenu={(event) => event.preventDefault()}
        className={`${classes} shrink-0 select-none overflow-hidden rounded-full border border-gray-200`}
        style={{
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
          userSelect: "none",
        }}
      >
        <img
          src={user.profileImage}
          alt={`${user.name || ""} ${user.surname || ""}`}
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover"
        />
      </div>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`
                ${classes}
                flex items-center justify-center
                bg-gray-100 text-[10px]
                font-bold text-gray-600
            `}
    >
      {getInitials(user?.name, user?.surname)}
    </span>
  );
};
const OnlineStatus = ({ isOnline }) => (
  <span className="inline-flex shrink-0 items-center gap-1.5">
    <span
      aria-hidden="true"
      className={`
                h-1.5 w-1.5 shrink-0 rounded-full
                ${isOnline ? "bg-emerald-500" : "bg-red-500"}
            `}
    />
    <span
      className={`
                text-[10px] font-medium leading-4
                md:text-xs
                ${isOnline ? "text-emerald-600" : "text-gray-500"}
            `}
    >
      {isOnline ? "Online" : "Offline"}
    </span>
  </span>
);
const Leaderboard = () => {
  const token = useSelector((state) => state.auth.token);
  const [activityState, setActivityState] = useState(null);
  const [activityReload, setActivityReload] = useState(0);
  const activityForUser = activityState?.token === token ? activityState : null;
  useEffect(() => {
    if (!token) {
      setActivityState(null);
      return;
    }
    const controller = new AbortController();
    let running = false;
    const load = async () => {
      if (running || controller.signal.aborted) return;
      running = true;
      try {
        const response = await getStudentDashboard(token, controller.signal);
        if (controller.signal.aborted) return;
        const activity = response?.dashboard?.activity;
        if (!response?.success || !Array.isArray(activity?.days)) {
          throw new Error("Aktivlik qrafikinin məlumatları alınmadı.");
        }
        setActivityState({ token, data: activity, error: "" });
      } catch (error) {
        if (controller.signal.aborted) return;
        setActivityState({
          token,
          data: null,
          error:
            error.response?.data?.message ||
            error.message ||
            "Aktivlik yüklənmədi.",
        });
      } finally {
        running = false;
      }
    };
    const refresh = () => {
      if (document.visibilityState === "visible") load();
    };
    load();
    const interval = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [token, activityReload]);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPeriod = searchParams.get("period");
  const period = PERIODS.some((item) => item.key === requestedPeriod)
    ? requestedPeriod
    : "all";
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setUsers([]);
      setCurrentUser(null);
      setError("");
      setLoading(false);
      return;
    }
    const loadLeaderboard = async () => {
      setLoading(true);
      setError("");
      setUsers([]);
      setCurrentUser(null);
      try {
        const data = await getActivityLeaderboard(token, period, 0);
        if (cancelled) return;
        setUsers(Array.isArray(data.users) ? data.users : []);
        setCurrentUser(data.currentUser || null);
      } catch (requestError) {
        if (cancelled) return;
        console.error("Leaderboard error:", requestError);
        setError(
          requestError?.response?.data?.message ||
            "Aktivlik məlumatlarını yükləmək olmadı.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    loadLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [token, period, reloadKey]);
  const changePeriod = (value) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("period", value);
      return next;
    });
  };
  const currentRank = Number(currentUser?.rank);
  return (
    <main
      lang="az"
      className="
                magistr-leaderboard-page min-h-screen min-w-0
                bg-gray-50 px-4 py-8
                sm:px-6 lg:px-8
            "
    >
      <style>{LEADERBOARD_PAGE_TYPOGRAPHY_CSS}</style>
      <div className="mx-auto min-w-0 max-w-6xl">
        {/* Geri qayıt */}
        <button
          type="button"
          onClick={() => navigate("/student")}
          className="
                        mb-5 inline-flex items-center gap-2
                        rounded-lg border-0 bg-transparent p-0
                        text-sm font-medium text-gray-600
                        transition-colors hover:text-blue-600
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-blue-300
                        focus-visible:ring-offset-2
                    "
        >
          <FiArrowLeft size={18} />
          Geri qayıt
        </button>
        {/* Səhifə başlığı */}
        <div className="mb-6">
          <h1
            className="
                            m-0 text-2xl font-bold
                            leading-tight text-gray-900
                            sm:text-3xl
                        "
          >
            Aktivlik reytinqi
          </h1>
          <p className="mb-0 mt-2 text-sm leading-5 text-gray-500">
            İstifadəçilərin aktivlik sıralaması.
          </p>
        </div>
        {token &&
          (activityForUser?.error ? (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              {activityForUser.error}
              <button
                type="button"
                onClick={() => {
                  setActivityState(null);
                  setActivityReload((value) => value + 1);
                }}
                className="ml-3 border-0 bg-transparent font-semibold underline"
              >
                Yenidən yoxla
              </button>
            </div>
          ) : activityForUser?.data ? (
            <ActivityTrend activity={activityForUser.data} />
          ) : (
            <div
              role="status"
              aria-label="Aktivlik qrafiki yüklənir"
              className="mb-4 rounded-2xl border border-gray-100 bg-white p-4"
            >
              <span className="sr-only">Aktivlik qrafiki yüklənir...</span>
              <div
                aria-hidden="true"
                className="mb-4 h-5 w-44 animate-pulse rounded bg-gray-100 motion-reduce:animate-none"
              />
              <div
                aria-hidden="true"
                className="h-[170px] animate-pulse rounded-xl bg-gray-100 motion-reduce:animate-none sm:h-[185px]"
              />
            </div>
          ))}
        {/* Cari istifadəçi */}
        {currentUser && (
          <div
            className="
                            mb-4 overflow-hidden rounded-xl
                            bg-white shadow-sm
                            ring-1 ring-inset ring-gray-200
                        "
          >
            <div
              className="
                                flex min-h-[58px]
                                items-center justify-between
                                gap-3 px-3 py-2.5
                                sm:px-5 sm:py-3
                            "
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <RankBadge rank={currentUser.rank} />
                <div className="min-w-0">
                  <p
                    className="
                                            m-0 text-[10px] font-semibold
                                            leading-4 tracking-wide
                                            text-gray-400
                                        "
                  >
                    SİZİN REYTİNQİNİZ
                  </p>
                  <p
                    className="
                                            m-0 text-sm font-semibold
                                            leading-5 text-gray-900
                                        "
                  >
                    {currentRank > 0
                      ? `#${currentRank} yer`
                      : "Hələ sıralamada deyilsiniz"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className="
                                        hidden h-8 w-8
                                        items-center justify-center
                                        rounded-lg bg-gray-50
                                        ring-1 ring-inset ring-gray-200
                                        sm:flex
                                    "
                >
                  <FiClock size={15} className="text-gray-600" />
                </span>
                <div className="text-right">
                  <p
                    className="
                                            m-0 hidden text-[10px]
                                            leading-4 tracking-wide
                                            text-gray-400 md:block
                                        "
                  >
                    AKTİVLİK
                  </p>
                  <p
                    aria-label={`Aktivlik müddəti: ${formatDuration(
                      currentUser.totalSeconds,
                    )}`}
                    className="
                                            m-0 whitespace-nowrap
                                            text-xs font-bold
                                            leading-5 tabular-nums
                                            text-gray-900 sm:text-sm
                                        "
                  >
                    {formatDuration(currentUser.totalSeconds)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Reytinq */}
        <section
          aria-label="Bütün istifadəçilərin aktivliyi"
          className="
                        min-w-0 overflow-hidden
                        rounded-2xl bg-white
                        shadow-sm ring-1 ring-inset ring-gray-200
                    "
        >
          {/* Başlıq və dövr seçimi */}
          <div
            className="
                            flex flex-col gap-4 p-4
                            sm:flex-row sm:items-center
                            sm:justify-between sm:p-6
                        "
          >
            <h2 className="m-0 text-base font-semibold text-gray-900">
              Bütün istifadəçilər
            </h2>
            <div
              role="group"
              aria-label="Aktivlik dövrü"
              className="
                                grid w-full grid-cols-4
                                gap-1 rounded-xl bg-gray-100 p-1
                                sm:w-auto
                            "
            >
              {PERIODS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={period === item.key}
                  onClick={() => changePeriod(item.key)}
                  className={`
                                        ml-period min-h-9 rounded-lg! border-0
                                        px-3 py-2 text-sm font-medium
                                        transition-colors duration-200
                                        focus-visible:outline-none
                                        focus-visible:ring-2
                                        focus-visible:ring-gray-400
                                        ${
                                          period === item.key
                                            ? "bg-emerald-500 text-white shadow-sm"
                                            : "bg-transparent text-gray-500 hover:text-gray-800"
                                        }
                                    `}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          {/* Xəta */}
          {error && (
            <div
              role="alert"
              className="
                                flex items-center justify-between
                                gap-3 bg-red-50 px-3 py-2
                                text-xs text-red-600 sm:px-5
                            "
            >
              <p className="m-0 min-w-0 leading-5">{error}</p>
              <button
                type="button"
                aria-label="Yenidən yoxla"
                onClick={() => setReloadKey((value) => value + 1)}
                className="
                                    inline-flex h-8 w-8 shrink-0
                                    items-center justify-center
                                    rounded-lg border-0 bg-transparent
                                    text-red-600 hover:bg-red-100
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-red-300
                                "
              >
                <FiRefreshCw size={15} />
              </button>
            </div>
          )}
          {/* Desktop sütun başlıqları */}
          <div
            className="
                            hidden bg-gray-50/70
                            shadow-[inset_0_1px_0_0_#e5e7eb]
                            md:block
                        "
          >
            <div
              className="
                                grid
                                grid-cols-[48px_minmax(0,1fr)_90px_140px]
                                items-center gap-3 px-5 py-2.5
                                text-[10px] font-semibold
                                tracking-wide text-gray-400
                            "
            >
              <div>YER</div>
              <div>AD SOYAD</div>
              <div className="col-start-4 text-right">AKTİVLİK</div>
            </div>
          </div>
          {/* İstifadəçi siyahısı */}
          <div
            role="list"
            aria-label="İstifadəçilərin reytinq sıralaması"
            aria-busy={loading}
            className="
                            divide-y divide-solid divide-gray-200
                            shadow-[inset_0_1px_0_0_#e5e7eb]
                        "
          >
            {loading ? (
              Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  role="listitem"
                  className="px-3 py-2.5 md:px-5"
                >
                  <div
                    className="
                                            h-8 animate-pulse
                                            rounded-lg bg-gray-100
                                            motion-reduce:animate-none
                                        "
                  />
                </div>
              ))
            ) : users.length === 0 ? (
              <div
                role="listitem"
                className="
                                    px-4 py-8 text-center
                                    text-sm leading-5 text-gray-500
                                "
              >
                {!token
                  ? "Reytinqi görmək üçün hesabınıza daxil olun."
                  : error
                    ? "Məlumatları yükləmək mümkün olmadı."
                    : "Aktivlik məlumatı yoxdur."}
              </div>
            ) : (
              users.map((user) => {
                const styles = getRankStyles(user.rank);
                const fullName =
                  [user.name, user.surname].filter(Boolean).join(" ") ||
                  "İstifadəçi";
                const duration = formatDuration(user.totalSeconds);
                return (
                  <div
                    key={user.userId || user._id}
                    role="listitem"
                    className={`
                                            px-3 py-2.5 md:px-5
                                            ${styles.row}
                                        `}
                  >
                    {/* Desktop */}
                    <div
                      className="
                                                hidden
                                                grid-cols-[48px_minmax(0,1fr)_90px_140px]
                                                items-center gap-3
                                                md:grid
                                            "
                    >
                      <div className="flex items-center">
                        <RankBadge rank={user.rank} />
                      </div>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <UserAvatar user={user} />
                        <p
                          title={fullName}
                          className="
                                                        m-0 min-w-0 truncate
                                                        text-sm font-semibold
                                                        leading-5 text-gray-900
                                                    "
                        >
                          {fullName}
                        </p>
                      </div>
                      <OnlineStatus isOnline={user.isOnline} />
                      <div
                        className="
                                                    whitespace-nowrap text-right
                                                    text-sm font-semibold
                                                    leading-5 tabular-nums
                                                    text-gray-900
                                                "
                      >
                        {duration}
                      </div>
                    </div>
                    {/* Mobil */}
                    <div
                      className="
                                                grid
                                                grid-cols-[28px_minmax(0,1fr)]
                                                items-center gap-2.5
                                                md:hidden
                                            "
                    >
                      <div className="flex items-center">
                        <RankBadge rank={user.rank} />
                      </div>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <UserAvatar user={user} />
                        <div className="min-w-0 flex-1">
                          {/* Ad-soyad və aktivlik */}
                          <div
                            className="
                                                            flex min-w-0
                                                            items-center
                                                            justify-between gap-2
                                                        "
                          >
                            <p
                              title={fullName}
                              className="
                                                                m-0 min-w-0 truncate
                                                                text-sm font-semibold
                                                                leading-5 text-gray-900
                                                            "
                            >
                              {fullName}
                            </p>
                            <span
                              aria-label={`Aktivlik müddəti: ${duration}`}
                              className="
                                                                shrink-0 whitespace-nowrap
                                                                text-[11px] font-bold
                                                                leading-5 tabular-nums
                                                                text-gray-900
                                                            "
                            >
                              {duration}
                            </span>
                          </div>
                          {/* Status */}
                          <div className="flex items-center leading-4">
                            <OnlineStatus isOnline={user.isOnline} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
export default Leaderboard;
