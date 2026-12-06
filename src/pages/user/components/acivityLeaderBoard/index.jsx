import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import { FiArrowRight, FiClock, FiRefreshCw, FiUsers } from "react-icons/fi";
import { FaCrown } from "react-icons/fa";
import { getActivityLeaderboard } from "../../../../services/base.js";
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
const LEADERBOARD_TYPOGRAPHY_CSS = `
@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.magistr-leaderboard,
.magistr-leaderboard :where(h1, h2, h3, h4, h5, h6, p, a, button, input, select, textarea, table, th, td, span, div, strong, b, small, label) {
  font-family: 'MagistrNunitoSans', system-ui, sans-serif !important;
}
.magistr-leaderboard :is(h1, h2, h3) {
  font-weight: 800 !important;
  letter-spacing: -.025em;
}
.magistr-leaderboard .ml-period {
  font-family: 'MagistrNunitoSans', system-ui, sans-serif !important;
  font-weight: 650;
}
.magistr-leaderboard .ml-period[aria-pressed="true"] {
  background: #10b981 !important;
  color: #fff !important;
}
.magistr-leaderboard .ml-period[aria-pressed="false"] {
  background: transparent !important;
  color: #64748b !important;
}
.magistr-leaderboard .ml-period:focus-visible {
  outline: 2px solid #10b981;
  outline-offset: 2px;
}
`;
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
const ActivityLeaderboard = () => {
  const token = useSelector((state) => state.auth.token);
  const [period, setPeriod] = useState("all");
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let requestRunning = false;
    if (!token) {
      setUsers([]);
      setCurrentUser(null);
      setError("");
      setLoading(false);
      return;
    }
    setUsers([]);
    setCurrentUser(null);
    setLoading(true);
    setError("");
    const fetchLeaderboard = async () => {
      if (cancelled || requestRunning) {
        return;
      }
      requestRunning = true;
      try {
        const response = await getActivityLeaderboard(token, period, 10);
        if (cancelled) return;
        setUsers(
          Array.isArray(response.users) ? response.users.slice(0, 10) : [],
        );
        setCurrentUser(response.currentUser || null);
        setError("");
      } catch (requestError) {
        if (cancelled) return;
        console.error("Leaderboard alınmadı:", requestError);
        setError(
          requestError?.response?.data?.message ||
            "Aktivlik məlumatlarını yükləmək olmadı.",
        );
      } finally {
        requestRunning = false;
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchLeaderboard();
    const interval = window.setInterval(fetchLeaderboard, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [token, period, reloadKey]);
  const currentRank = Number(currentUser?.rank);
  return (
    <section
      lang="az"
      className="magistr-leaderboard mt-8 min-w-0 sm:mt-10"
      aria-label="Aktivlik reytinqi"
    >
      <style>{LEADERBOARD_TYPOGRAPHY_CSS}</style>
      <div
        className="
                    min-w-0 overflow-hidden
                    rounded-2xl bg-white
                    shadow-sm ring-1 ring-inset ring-gray-200
                "
      >
        {/* Başlıq */}
        <div className="px-3 py-3 sm:px-5 sm:py-4">
          <div
            className="
                            flex flex-col gap-3
                            lg:flex-row lg:items-center
                            lg:justify-between
                        "
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FiUsers size={19} className="shrink-0 text-gray-700" />
                <h2
                  className="
                                        m-0 text-lg font-semibold
                                        leading-6 text-gray-900
                                    "
                >
                  Aktivlik reytinqi
                </h2>
              </div>
              <p
                className="
                                    mb-0 mt-1 text-sm
                                    leading-5 text-gray-500
                                "
              >
                Saytda ən aktiv istifadəçilər.
              </p>
            </div>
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
                  onClick={() => setPeriod(item.key)}
                  className={`
                                        ml-period min-h-9 rounded-lg! border-0
                                        px-3 py-1.5
                                        text-sm font-medium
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
        </div>
        {/* Cari istifadəçi */}
        {currentUser && (
          <div
            className="
                            flex items-center justify-between
                            gap-3 bg-gray-50
                            px-3 py-2.5
                            shadow-[inset_0_1px_0_0_#e5e7eb]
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
                                    rounded-lg bg-white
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
        )}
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
              onClick={() => setReloadKey((value) => value + 1)}
              aria-label="Yenidən yoxla"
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
        {/* Desktop başlıqları */}
        <div
          className="
                        hidden bg-gray-50/70
                        shadow-[inset_0_1px_0_0_#e5e7eb]
                        md:block
                    "
        >
          <div
            className="
                            grid grid-cols-[48px_minmax(0,1fr)_90px_140px]
                            items-center gap-3
                            px-5 py-2.5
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
          aria-label="İlk 10 istifadəçinin aktivliyi"
          aria-busy={loading}
          className="
                        divide-y divide-solid divide-gray-200
                        shadow-[inset_0_1px_0_0_#e5e7eb]
                    "
        >
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} role="listitem" className="px-3 py-2.5 md:px-5">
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
                                px-4 py-7 text-center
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
                        {/* Ad-soyad və aktivlik yan-yana */}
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
                        {/* Status ad-soyadın altında */}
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
        {/* Alt hissə */}
        <div
          className="
                        flex flex-wrap items-center
                        justify-between gap-2
                        px-3 py-3
                        shadow-[inset_0_1px_0_0_#e5e7eb]
                        sm:px-5
                    "
        >
          <div
            className="
                            flex items-center gap-1.5
                            text-xs text-gray-500
                        "
          >
            <FiUsers size={14} />
            <span>İlk 10 istifadəçi</span>
          </div>
          <NavLink
            to={`/leaderboard?period=${period}`}
            className="
                            inline-flex min-h-9
                            items-center justify-center gap-2
                            rounded-xl bg-[linear-gradient(120deg,#009e70,#006c4d)]
                            px-3 py-2 text-xs font-medium
                            text-white! no-underline
                            transition-colors hover:bg-gray-800
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-gray-400
                            focus-visible:ring-offset-2
                        "
          >
            Daha çox
            <FiArrowRight size={14} />
          </NavLink>
        </div>
      </div>
    </section>
  );
};
export default ActivityLeaderboard;
