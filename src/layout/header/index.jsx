import React, { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../toolkit/slices/authSlice";
import {
  FiLogOut,
  FiLogIn,
  FiUserPlus,
  FiMenu,
  FiX,
  FiHome,
  FiFileText,
  FiBookOpen,
  FiAward,
  FiPlayCircle,
  FiPlusCircle,
  FiEdit3,
  FiUsers,
  FiShield,
  FiChevronDown,
  FiChevronRight,
  FiPlay,
  FiUser,
  FiTrendingUp,
  FiInfo,
  FiEdit,
} from "react-icons/fi";
const studentMenu = [
  {
    title: "Ana səhifə",
    icon: FiHome,
    to: "/student",
    subtitle: "",
    tone: "home",
  },
  {
    title: "Vəsaitlər",
    icon: FiFileText,
    to: "/show",
    subtitle: "Oxu materialları və fayllar",
    tone: "material",
  },
  {
    title: "Videolar",
    icon: FiPlayCircle,
    to: "/videos",
    subtitle: "Dərs videoları və izahlar",
    tone: "video",
  },
  {
    title: "Sınaqlar",
    icon: FiBookOpen,
    to: "/exams",
    subtitle: "Testlər və sınaq imtahanları",
    tone: "exam",
  },
  {
    title: "Nəticələr",
    icon: FiAward,
    to: "/exam-results",
    subtitle: "Sınaq nəticələrin",
    tone: "result",
  },
  {
    title: "Reytinq",
    icon: FiTrendingUp,
    to: "/leaderboard?period=all",
    subtitle: "Ümumi sıralama",
    tone: "ranking",
  },
  {
    title: "Profil",
    icon: FiUser,
    to: "/profile",
    subtitle: "Şəxsi məlumatlar",
    tone: "profile",
  },
  {
    title: "Haqqında",
    icon: FiInfo,
    to: "/about",
    subtitle: "Əli Ələkbərzadə haqqında",
    tone: "info",
  },
];
const adminMenuGroups = [
  {
    id: "materials",
    title: "PDF materialları",
    icon: FiFileText,
    items: [
      {
        title: "Materialları göstər",
        icon: FiHome,
        to: "/admin/show",
      },
      {
        title: "PDF əlavə et",
        icon: FiPlusCircle,
        to: "/admin/new",
      },
      {
        title: "Vəsaitlərə düzəliş et",
        icon: FiEdit3,
        to: "/admin/edit",
      },
      {
        title: "PDF sıralaması",
        icon: FiFileText,
        to: "/admin/pdf-order",
      },
    ],
  },
  {
    id: "videos",
    title: "Videolar",
    icon: FiPlayCircle,
    items: [
      {
        title: "Video əlavə et",
        icon: FiPlusCircle,
        to: "/admin/video/new",
      },
      {
        title: "Videolara düzəliş et",
        icon: FiEdit3,
        to: "/admin/video/edit",
      },
      {
        title: "Video sıralaması",
        icon: FiPlay,
        to: "/admin/video/order",
      },
    ],
  },
  {
    id: "users",
    title: "İstifadəçilər",
    icon: FiUsers,
    items: [
      {
        title: "İstifadəçi siyahısı",
        icon: FiUsers,
        to: "/admin/editUsers",
      },
      {
        title: "İstifadəçi statusları",
        icon: FiShield,
        to: "/admin/user-status",
      },
    ],
  },
  {
    id: "exams",
    title: "Sınaq sistemi",
    icon: FiBookOpen,
    items: [
      {
        title: "Sınaq yarat",
        icon: FiPlusCircle,
        to: "/admin/create-exam",
      },
      {
        title: "Sınaqlar",
        icon: FiBookOpen,
        to: "/admin/exams",
      },
      {
        title: "Sırala",
        icon: FiEdit,
        to: "/admin/examOrder",
      },
    ],
  },
];
const MAIN_URL = (import.meta.env.VITE_MAIN_URL || "/").trim() || "/";
const PUBLIC_BASE = import.meta.env.BASE_URL || "/";
const guestMenu = [
  { title: "Giriş", to: "/login", icon: FiLogIn },
  { title: "Qeydiyyat", to: "/register", icon: FiUserPlus },
];
const GUEST_HEADER_STYLES = `
  @font-face {
    font-family: "Edu Inter";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/inter-400.woff") format("woff");
  }
  @font-face {
    font-family: "Edu Inter";
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/inter-500.woff") format("woff");
  }
  @font-face {
    font-family: "Edu Inter";
    font-style: normal;
    font-weight: 600;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/inter-600.woff") format("woff");
  }
  @font-face {
    font-family: "Edu Inter";
    font-style: normal;
    font-weight: 700;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/inter-700.woff") format("woff");
  }
  @font-face {
    font-family: "Edu Inter";
    font-style: normal;
    font-weight: 800;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/inter-800.woff") format("woff");
  }
  @font-face {
    font-family: "Edu Cormorant";
    font-style: italic;
    font-weight: 500;
    font-display: swap;
    src: url("${PUBLIC_BASE}fonts/cormorant-garamond-italic-500.woff") format("woff");
  }
  .edu-public-header, .edu-public-header * { box-sizing: border-box; }
  .edu-public-header {
    position: relative;
    z-index: 30;
    width: 100%;
    background: #f8faf6;
    color: #163b2c;
    font-family: "Edu Inter", Inter, system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .edu-public-header__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    width: 100%;
    max-width: 1216px;
    min-height: 80px;
    margin: 0 auto;
    padding: 14px 28px;
  }
  .edu-public-header .edu-public-header__home {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    min-height: 44px;
    flex: 0 0 auto;
    border-radius: 9px;
    color: #143d2c;
    font-size: 17px;
    font-weight: 800;
    line-height: 1.4;
    letter-spacing: -.04em;
    text-decoration: none;
    transition: color .18s ease;
  }
  .edu-public-header__home svg { width: 25px; height: 25px; stroke-width: 1.6; }
  .edu-public-header .edu-public-header__home:hover { color: #16854e; }
  .edu-public-header__nav { display: flex; align-items: center; gap: 3px; padding: 5px; border: 1px solid #dbe7db; border-radius: 18px; background: rgba(255,255,255,.53); }
  .edu-public-header .edu-public-header__link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 41px;
    padding: 9px 21px;
    border-radius: 13px;
    color: #315c44;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.4;
    white-space: nowrap;
    text-decoration: none;
    transition: color .18s ease, background .18s ease, box-shadow .18s ease;
  }
  .edu-public-header__link svg { width: 16px; height: 16px; flex: 0 0 auto; }
  .edu-public-header .edu-public-header__link:hover { background: #e8f3e8; color: #15552f; }
  .edu-public-header .edu-public-header__link--active,
  .edu-public-header .edu-public-header__link--active:hover {
    background: linear-gradient(135deg, #148554, #086643);
    color: #fff;
    box-shadow: inset 0 1px 1px rgba(255,255,255,.15), 0 3px 8px rgba(20,97,59,.13);
  }
  .edu-public-header a:focus-visible { outline: 3px solid #258857; outline-offset: 4px; }
  @media (max-width: 760px) {
    .edu-public-header__inner { gap: 12px; max-width: 516px; min-height: 72px; padding: 12px 18px; }
    .edu-public-header .edu-public-header__home { gap: 7px; font-size: 14px; }
    .edu-public-header__home svg { width: 22px; height: 22px; }
    .edu-public-header__nav { gap: 2px; padding: 4px; border-radius: 15px; }
    .edu-public-header .edu-public-header__link { min-height: 36px; padding: 8px 12px; border-radius: 11px; font-size: 12px; }
    .edu-public-header__link svg { display: none; }
  }
  @media (max-width: 360px) {
    .edu-public-header__inner { gap: 8px; padding-inline: 12px; }
    .edu-public-header .edu-public-header__home { font-size: 13px; gap: 5px; }
    .edu-public-header__home svg { width: 20px; height: 20px; }
    .edu-public-header .edu-public-header__link { padding-inline: 9px; }
  }
  @media (prefers-reduced-motion: reduce) { .edu-public-header a { transition: none; } }
`;
function GuestHeader() {
  return (
    <header className="edu-public-header">
      <style>{GUEST_HEADER_STYLES}</style>
      <div className="edu-public-header__inner">
        {/* Tam səhifə keçidi: ayrıca domen də VITE_MAIN_URL ilə verilə bilər. */}
        <a href={MAIN_URL} className="edu-public-header__home">
          <FiHome aria-hidden="true" />
          <span>Əsas səhifə</span>
        </a>
        <nav aria-label="Giriş və qeydiyyat" className="edu-public-header__nav">
          {guestMenu.map(({ title, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `edu-public-header__link${isActive ? " edu-public-header__link--active text-white!" : ""}`
              }
            >
              <Icon aria-hidden="true" />
              <span>{title}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
/* =========================
   DRAWER
========================= */
function Drawer({
  id,
  open,
  onClose,
  title,
  side = "left",
  className = "",
  children,
}) {
  const panelRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const getFocusableElements = () => {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => {
        const style = window.getComputedStyle(element);
        return (
          element.tabIndex >= 0 &&
          element.getClientRects().length > 0 &&
          style.visibility !== "hidden" &&
          !element.closest('[aria-hidden="true"]')
        );
      });
    };
    const frameId = window.requestAnimationFrame(() => {
      const elements = getFocusableElements();
      (elements[0] || panel)?.focus({
        preventScroll: true,
      });
    });
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const elements = getFocusableElements();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      const activeElement = document.activeElement;
      const isOutside = !panel?.contains(activeElement);
      if (
        event.shiftKey &&
        (activeElement === first || activeElement === panel || isOutside)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === last || activeElement === panel || isOutside)
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({
          preventScroll: true,
        });
      }
    };
  }, [open, onClose]);
  return (
    <div
      aria-hidden={!open}
      className={`
                fixed inset-0 z-50
                transition-[visibility]
                duration-300
                motion-reduce:transition-none
                ${open ? "visible" : "invisible pointer-events-none"}
            `}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`
                    absolute inset-0
                    bg-black/40
                    backdrop-blur-[2px]
                    transition-opacity
                    duration-300
                    ease-in-out
                    motion-reduce:transition-none
                    ${open ? "opacity-100" : "opacity-0"}
                `}
      />
      <aside
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal={open ? true : undefined}
        aria-label={title}
        tabIndex={-1}
        className={`
                    absolute top-0
                    flex h-dvh
                    max-w-[85vw]
                    flex-col
                    shadow-2xl
                    outline-none
                    transition-transform
                    duration-300
                    ease-[cubic-bezier(0.22,1,0.36,1)]
                    motion-reduce:transition-none
                    ${side === "right" ? "right-0" : "left-0"}
                    ${open
            ? "translate-x-0"
            : side === "right"
              ? "translate-x-full"
              : "-translate-x-full"
          }
                    ${className}
                `}
      >
        {children}
      </aside>
    </div>
  );
}
/* =========================
   PROFILE AVATAR
========================= */
function ProfileAvatar({ user, size = "md" }) {
  const initials =
    [user?.name?.trim()?.[0], user?.surname?.trim()?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || "U";
  const sizeClasses = {
    sm: "h-9 w-9 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-20 w-20 text-xl",
  };
  const currentSize = sizeClasses[size] || sizeClasses.md;
  if (user?.profileImage) {
    return (
      <img
        src={user.profileImage}
        alt={
          `${user?.name || ""} ${user?.surname || ""}`.trim() || "Profil şəkli"
        }
        className={`
                    ${currentSize}
                    shrink-0
                    rounded-full
                    object-cover
                    ring-2
                    ring-white
                    shadow-sm
                `}
      />
    );
  }
  return (
    <div
      className={`
                ${currentSize}
                flex
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-[#16a34a]
                font-bold
                uppercase
                text-white
                ring-2
                ring-white
                shadow-sm
            `}
    >
      {initials}
    </div>
  );
}
/* =========================
   STUDENT SIDEBAR
========================= */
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
const STUDENT_SIDEBAR_STYLES = `@font-face {font-family:'MagistrNunitoSans';font-style:normal;font-weight:200 1000;font-display:swap;src:url(/fonts/nunito-sans-variable.woff) format('woff');}
.ms-student-sidebar-panel {
  background: #f1faf7;
  border-right: 1px solid #dceee7;
  box-shadow: 5px 0 24px #0d493c06;
}
#student-mobile-menu.ms-student-drawer {
  width: 340px;
  max-width: calc(100vw - 28px);
  overflow: hidden;
  border: 1px solid #e4f2ec;
  border-left: 0;
  border-radius: 0 26px 26px 0;
  background: #f1faf7;
  box-shadow: 16px 0 56px #082b2426;
}
.ms-student-sidebar {
  --ms-ink: #062c29;
  --ms-muted: #637989;
  --ms-row-height: 60px;
  --ms-icon-size: 38px;
  --ms-group-gap: 18px;
  position: relative;
  isolation: isolate;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #f3fbf8;
  color: var(--ms-ink);
  font-family: 'MagistrNunitoSans', system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.ms-student-sidebar *,
.ms-student-sidebar *::before,
.ms-student-sidebar *::after { box-sizing: border-box; }
.ms-student-sidebar :is(button, a, span, p, h2) { font-family: inherit !important; }
.ms-student-sidebar .ms-sidebar-scenery {
  position: absolute;
  z-index: -1;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.ms-student-sidebar .ms-sidebar-top {
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 91px;
  margin: 0 18px;
  padding: 20px 0;
  border-bottom: 1px solid #d6ece3;
}
.ms-student-sidebar .ms-sidebar-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.ms-student-sidebar .ms-sidebar-mark { flex: 0 0 34px; width: 34px; height: 38px; color: #004e42; }
.ms-student-sidebar .ms-brand-copy { display: flex; flex-direction: column; min-width: 0; gap: 3px; }
.ms-student-sidebar .ms-brand-name { color: #082b28; font-size: 15px; font-weight: 900; line-height: 1.2; letter-spacing: -.5px; white-space: nowrap; }
.ms-student-sidebar .ms-brand-subtitle { color: var(--ms-muted); font-size: 11px; font-weight: 600; line-height: 1.4; letter-spacing: .35px; white-space: nowrap; }
.ms-student-sidebar .ms-sidebar-toggle {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: #deefe8;
  color: #0b3933;
  cursor: pointer;
  transition: background-color .2s ease, border-color .2s ease, transform .2s ease;
}
.ms-student-sidebar .ms-sidebar-toggle > svg { width: 20px; height: 20px; stroke-width: 1.8; }
.ms-student-sidebar .ms-sidebar-toggle:hover { background: #cfe9df; border-color: #b9dcd0; }
.ms-student-sidebar .ms-sidebar-toggle:active { transform: scale(.94); }
.ms-student-sidebar :is(button, a):focus-visible { outline: 2px solid #078667; outline-offset: 2px; }
.ms-student-sidebar .ms-sidebar-nav {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 20px 12px 12px;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #bfdcd0 transparent;
}
.ms-student-sidebar .ms-nav-groups { display: flex; flex-direction: column; gap: var(--ms-group-gap); }
.ms-student-sidebar .ms-nav-group { min-width: 0; margin: 0; }
.ms-student-sidebar .ms-group-title {
  margin: 0 6px 8px;
  padding: 0;
  color: #4d6674;
  font-size: 10.5px;
  font-weight: 850;
  line-height: 16px;
  letter-spacing: 1.8px;
  text-transform: uppercase;
}
.ms-student-sidebar .ms-group-items { display: flex; flex-direction: column; gap: 3px; }
.ms-student-sidebar .ms-nav-link {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: var(--ms-row-height);
  margin: 0;
  padding: 9px 10px;
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--ms-ink) !important;
  text-decoration: none !important;
  transition: background-color .22s ease, border-color .22s ease, color .22s ease, box-shadow .22s ease;
}
.ms-student-sidebar .ms-nav-link:hover { background: #e5f4ed; }
.ms-student-sidebar .ms-nav-icon {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 0 0 var(--ms-icon-size);
  align-items: center;
  justify-content: center;
  width: var(--ms-icon-size);
  height: var(--ms-icon-size);
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: #034c40;
  transition: background-color .22s ease, color .22s ease;
}
.ms-student-sidebar .ms-nav-icon > svg { width: 25px; height: 25px; stroke-width: 1.9; }
.ms-student-sidebar .ms-nav-copy { position: relative; z-index: 1; flex: 1; min-width: 0; }
.ms-student-sidebar .ms-nav-label {
  display: block;
  color: inherit;
  font-size: 16px;
  font-weight: 850;
  line-height: 1.2;
  letter-spacing: -.45px;
  white-space: nowrap;
}
.ms-student-sidebar .ms-nav-subtitle {
  display: block;
  margin-top: 4px;
  color: var(--ms-muted);
  font-size: 11.5px;
  font-weight: 550;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.ms-student-sidebar .ms-nav-arrow {
  position: relative;
  z-index: 1;
  flex: 0 0 14px;
  width: 14px;
  height: 14px;
  margin-left: auto;
  color: #526b79;
  stroke-width: 2;
  transition: transform .22s ease;
}
.ms-student-sidebar .ms-nav-link:hover .ms-nav-arrow { transform: translateX(2px); }
.ms-student-sidebar .ms-nav-link--active,
.ms-student-sidebar .ms-nav-link--active:hover {
  border-color: #00bc98;
  background: linear-gradient(135deg, #00a88b 0%, #008272 22%, #00594f 63%, #008d77 100%);
  color: #ffffff !important;
  box-shadow: inset 0 1px 0 #79ffdc45, inset 0 0 0 1px #00c7a735, 0 3px 8px #06685014;
}
.ms-student-sidebar .ms-nav-wave {
  position: absolute;
  z-index: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0;
  transition: opacity .22s ease;
}
.ms-student-sidebar .ms-nav-link--active .ms-nav-wave { opacity: 1; }
.ms-student-sidebar .ms-nav-link--active .ms-nav-icon {
  border-color: #b9ffeb38;
  background: linear-gradient(145deg, #85e6cf66 0%, #23b69855 50%, #caffef0d 100%);
  color: #ffffff;
  box-shadow: inset 0 1px 3px #c9ffef40, 0 3px 8px #003e3314;
}
.ms-student-sidebar .ms-nav-link--active .ms-nav-arrow { color: #effff8; stroke-width: 3; }
.ms-student-sidebar .ms-nav-link--active .ms-nav-subtitle { color: #d1efe7; }
.ms-student-sidebar .ms-sidebar-footer {
  position: relative;
  flex-shrink: 0;
  margin: 0 18px;
  padding: 16px 0 max(18px, env(safe-area-inset-bottom, 0px));
  border-top: 1px solid #d6ece3;
  color: #7b919d;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
}
.ms-student-sidebar[data-mobile='true'] { --ms-icon-size: 43px; --ms-row-height: 60px; --ms-group-gap: 16px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-top { min-height: 92px; margin-inline: 22px; gap: 10px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-brand { gap: 12px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-mark { flex-basis: 41px; width: 41px; height: 44px; }
.ms-student-sidebar[data-mobile='true'] .ms-brand-name { font-size: 17px; letter-spacing: -.5px; }
.ms-student-sidebar[data-mobile='true'] .ms-brand-subtitle { font-size: 11.5px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-toggle { width: 36px; height: 36px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-toggle > svg { width: 22px; height: 22px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-nav { padding: 21px 15px 15px; }
.ms-student-sidebar[data-mobile='true'] .ms-group-title { margin-left: 7px; font-size: 11px; }
.ms-student-sidebar[data-mobile='true'] .ms-nav-link { gap: 12px; padding-inline: 10px; }
.ms-student-sidebar[data-mobile='true'] .ms-nav-label { font-size: 17px; }
.ms-student-sidebar[data-mobile='true'] .ms-nav-subtitle { font-size: 12px; }
.ms-student-sidebar[data-mobile='true'] .ms-nav-icon > svg { width: 27px; height: 27px; }
.ms-student-sidebar[data-mobile='true'] .ms-nav-arrow { flex-basis: 16px; width: 16px; height: 16px; }
.ms-student-sidebar[data-mobile='true'] .ms-sidebar-footer { margin-inline: 22px; font-size: 12px; padding-block: 16px max(20px, env(safe-area-inset-bottom, 0px)); }
.ms-student-sidebar[data-compact='true'] .ms-sidebar-top { justify-content: center; min-height: 78px; margin-inline: 12px; }
.ms-student-sidebar[data-compact='true'] .ms-sidebar-toggle { width: 40px; height: 40px; }
.ms-student-sidebar[data-compact='true'] .ms-sidebar-brand,
.ms-student-sidebar[data-compact='true'] .ms-sidebar-footer,
.ms-student-sidebar[data-compact='true'] .ms-group-title,
.ms-student-sidebar[data-compact='true'] .ms-nav-copy,
.ms-student-sidebar[data-compact='true'] .ms-nav-arrow { display: none; }
.ms-student-sidebar[data-compact='true'] .ms-sidebar-nav { padding: 16px 10px max(18px, env(safe-area-inset-bottom, 0px)); }
.ms-student-sidebar[data-compact='true'] .ms-nav-groups { gap: 12px; }
.ms-student-sidebar[data-compact='true'] .ms-nav-group + .ms-nav-group { padding-top: 12px; border-top: 1px solid #cee5da; }
.ms-student-sidebar[data-compact='true'] .ms-group-items { gap: 5px; }
.ms-student-sidebar[data-compact='true'] .ms-nav-link { justify-content: center; gap: 0; width: 54px; min-height: 50px; padding: 4px; }
.ms-student-sidebar[data-compact='true'] .ms-nav-icon { flex-basis: 42px; width: 42px; height: 40px; }
.ms-student-sidebar[data-compact='true'] .ms-nav-link--active .ms-nav-icon { border-color: transparent; background: transparent; box-shadow: none; }
@media (max-width: 359px) {
  .ms-student-sidebar[data-mobile='true'] { --ms-icon-size: 37px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-top { margin-inline: 16px; gap: 7px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-brand { gap: 8px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-mark { flex-basis: 33px; width: 33px; height: 38px; }
  .ms-student-sidebar[data-mobile='true'] .ms-brand-name { font-size: 15px; }
  .ms-student-sidebar[data-mobile='true'] .ms-brand-subtitle { font-size: 10.5px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-toggle { width: 34px; height: 34px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-nav { padding-inline: 10px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-link { gap: 9px; padding-inline: 7px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-label { font-size: 16px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-subtitle { font-size: 11.5px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-arrow { flex-basis: 14px; width: 14px; height: 14px; }
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-footer { margin-inline: 16px; }
}
@media (max-height: 800px) {
  .ms-student-sidebar,
  .ms-student-sidebar[data-mobile='true'] { --ms-row-height: 50px; --ms-group-gap: 8px; --ms-icon-size: 36px; }
  .ms-student-sidebar .ms-sidebar-top,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-top { min-height: 76px; padding-block: 15px; }
  .ms-student-sidebar .ms-sidebar-nav,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-nav { padding-top: 9px; padding-bottom: 9px; }
  .ms-student-sidebar .ms-group-title { margin-bottom: 4px; line-height: 14px; }
  .ms-student-sidebar .ms-group-items { gap: 1px; }
  .ms-student-sidebar .ms-nav-link { padding-block: 4px; }
  .ms-student-sidebar .ms-nav-subtitle { margin-top: 3px; }
  .ms-student-sidebar .ms-sidebar-footer,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-footer { padding-block: 11px max(13px, env(safe-area-inset-bottom, 0px)); }
  .ms-student-sidebar[data-compact='true'] .ms-nav-groups { gap: 9px; }
  .ms-student-sidebar[data-compact='true'] .ms-nav-group + .ms-nav-group { padding-top: 9px; }
}
@media (max-height: 620px) {
  .ms-student-sidebar,
  .ms-student-sidebar[data-mobile='true'] { --ms-row-height: 44px; --ms-group-gap: 5px; --ms-icon-size: 32px; }
  .ms-student-sidebar .ms-sidebar-top,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-top { min-height: 65px; padding-block: 10px; }
  .ms-student-sidebar .ms-sidebar-nav,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-nav { padding-top: 9px; padding-bottom: 8px; }
  .ms-student-sidebar .ms-group-title { margin-bottom: 3px; font-size: 10px; line-height: 13px; }
  .ms-student-sidebar .ms-nav-link { padding-block: 2px; }
  .ms-student-sidebar .ms-nav-subtitle { margin-top: 2px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-label { font-size: 16px; }
  .ms-student-sidebar[data-mobile='true'] .ms-nav-subtitle { font-size: 11.5px; line-height: 1.3; }
  .ms-student-sidebar .ms-nav-icon > svg,
  .ms-student-sidebar[data-mobile='true'] .ms-nav-icon > svg { width: 24px; height: 24px; }
  .ms-student-sidebar .ms-sidebar-footer,
  .ms-student-sidebar[data-mobile='true'] .ms-sidebar-footer { padding-block: 9px max(10px, env(safe-area-inset-bottom, 0px)); }
  .ms-student-sidebar[data-compact='true'] .ms-nav-groups { gap: 6px; }
  .ms-student-sidebar[data-compact='true'] .ms-nav-group + .ms-nav-group { padding-top: 6px; }
  .ms-student-sidebar[data-compact='true'] .ms-group-items { gap: 3px; }
  .ms-student-sidebar[data-compact='true'] .ms-nav-link { min-height: 44px; }
  .ms-student-sidebar[data-compact='true'] .ms-nav-icon { height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .ms-student-sidebar :is(button, a, span, svg) { transition: none !important; }
}
`;

function StudentSidebarContent({
  collapsed = false,
  mobile = false,
  onClose,
  onToggle,
}) {
  const compact = !mobile && collapsed;
  const menuGroups = [
    { id: "main", title: "ƏSAS", items: [studentMenu[0], studentMenu[7]] },
    { id: "learning", title: "TƏDRİS", items: studentMenu.slice(1, 4) },
    { id: "results", title: "STATİSTİKA", items: studentMenu.slice(4, 6) },
    { id: "account", title: "PROFİL", items: [studentMenu[6]] },
  ];

  return (
    <div
      className="ms-student-sidebar"
      data-compact={compact}
      data-mobile={mobile}
    >
      <svg className="ms-sidebar-scenery" viewBox="0 0 340 760" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M154 0h186v137C256 118 201 62 154 0Z" fill="#ccefe2" fillOpacity=".19" />
        <path d="M221 0h119v93C286 80 246 42 221 0Z" fill="#c8eddf" fillOpacity=".16" />
        <path d="M140 760c52-58 118-104 200-144v144Z" fill="#caeee0" fillOpacity=".23" />
        <path d="M214 760c41-42 83-66 126-78v78Z" fill="#c0e8d8" fillOpacity=".17" />
      </svg>
      <div
        className="ms-sidebar-top flex items-center"
        style={{ justifyContent: "flex-end" }}
      >
        <button
          type="button"
          onClick={mobile ? onClose : onToggle}
          aria-label={
            mobile
              ? "Menyunu bağla"
              : compact
                ? "Menyunu genişləndir"
                : "Menyunu daralt"
          }
          aria-expanded={mobile ? undefined : !compact}
          className="ms-sidebar-toggle"
        >
          {compact ? <FiMenu size={23} /> : <FiX size={23} />}
        </button>
      </div>

      <nav aria-label="Tələbə menyusu" className="ms-sidebar-nav">
        <div className="ms-nav-groups">
          {menuGroups.map((group) => (
            <section key={group.id} aria-label={group.title} className="ms-nav-group">
              <h2 className="ms-group-title" aria-hidden={compact}>{group.title}</h2>
              <div className="ms-group-items">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/student"}
                      onClick={mobile ? onClose : undefined}
                      title={compact ? item.title : undefined}
                      aria-label={item.title}
                      data-tone={item.tone}
                      className={({ isActive }) =>
                        `ms-nav-link${isActive ? " ms-nav-link--active" : ""}`
                      }
                    >
                      <svg className="ms-nav-wave" viewBox="0 0 320 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                        <path d="M100 80C184 86 212 24 285 15C300 13 311 12 320 14V80Z" fill="#93f5d7" fillOpacity=".14" />
                        <path d="M100 80C184 86 212 24 285 15C300 13 311 12 320 14" fill="none" stroke="#b8ffe5" strokeOpacity=".18" />
                        <path d="M180 80C238 64 271 34 320 41V80Z" fill="#12c59a" fillOpacity=".08" />
                      </svg>
                      <span className="ms-nav-icon">
                        {item.to === "/exam-results" ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                            <path d="M8 3h8v6a4 4 0 0 1-8 0V3Z" />
                            <path d="M8 5H5v3a4 4 0 0 0 4 4m7-7h3v3a4 4 0 0 1-4 4m-3 1v4m-3 4h6m-7 0 2-4h4l2 4" />
                          </svg>
                        ) : item.to === "/leaderboard?period=all" ? (
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                            <rect x="3" y="14" width="4" height="7" rx="1.8" />
                            <rect x="10" y="8" width="4" height="13" rx="1.8" />
                            <rect x="17" y="2" width="4" height="19" rx="1.8" />
                          </svg>
                        ) : <Icon size={23} aria-hidden="true" />}
                      </span>
                      <span className="ms-nav-copy" aria-hidden={compact}>
                        <span className="ms-nav-label">{item.title}</span>
                        {item.subtitle && <span className="ms-nav-subtitle">{item.subtitle}</span>}
                      </span>
                      <FiChevronRight className="ms-nav-arrow" aria-hidden="true" />
                    </NavLink>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </nav>
    </div>
  );
}


/* =========================
   ADMIN MENU
========================= */
function AdminMenuContent({ open, onClose }) {
  const { pathname } = useLocation();
  const activeGroupId =
    adminMenuGroups.find((group) =>
      group.items.some(
        (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
      ),
    )?.id || null;
  const [expandedGroup, setExpandedGroup] = useState(activeGroupId);
  useEffect(() => {
    if (open) {
      setExpandedGroup(activeGroupId);
    }
  }, [activeGroupId, open]);
  const toggleGroup = (groupId) => {
    setExpandedGroup((previous) => (previous === groupId ? null : groupId));
  };
  return (
    <>
      <div
        className="
                    flex h-20
                    shrink-0
                    items-center
                    justify-between
                    border-b
                    border-gray-100
                    px-5
                "
      >
        <NavLink
          to="/admin/show"
          onClick={onClose}
          className="
                        flex
                        items-center
                        gap-3
                    "
        >
          <div>
            <p
              className="
                                m-0
                                text-base
                                font-bold
                                text-gray-900
                            "
            ></p>
            <p
              className="
                                m-0
                                text-xs
                                text-gray-400
                            "
            >
              Admin panel
            </p>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onClose}
          aria-label="Menyunu bağla"
          className="
                        flex h-10 w-10
                        items-center
                        justify-center
                        rounded-xl
                        text-gray-500
                        transition-colors
                        hover:bg-gray-100
                        hover:text-gray-900
                    "
        >
          <FiX size={22} />
        </button>
      </div>
      <nav
        aria-label="Admin menyusu"
        className="
                    min-h-0
                    flex-1
                    overflow-y-auto
                    overscroll-contain
                    px-4
                    py-5
                "
      >
        <p
          className="
                        mb-3
                        px-3
                        text-[11px]
                        font-bold
                        uppercase
                        tracking-wider
                        text-gray-400
                    "
        >
          İdarəetmə
        </p>
        <div className="space-y-2">
          {adminMenuGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = expandedGroup === group.id;
            const isActiveGroup = activeGroupId === group.id;
            const panelId = `admin-group-${group.id}`;
            const buttonId = `${panelId}-toggle`;
            return (
              <div key={group.id}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.id)}
                  className={`
                                            flex w-full
                                            items-center
                                            justify-between
                                            gap-3
                                            rounded-xl
                                            px-3
                                            py-3
                                            text-sm
                                            font-semibold
                                            transition-colors
                                            duration-200
                                            ${isActiveGroup || isExpanded
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                    }
                                        `}
                >
                  <span
                    className="
                                                flex
                                                min-w-0
                                                items-center
                                                gap-3
                                            "
                  >
                    <GroupIcon
                      size={19}
                      className="
                                                    shrink-0
                                                "
                    />
                    <span>{group.title}</span>
                  </span>
                  <FiChevronDown
                    size={17}
                    className={`
                                                shrink-0
                                                transition-transform
                                                duration-300
                                                ${isExpanded
                        ? "rotate-180"
                        : "rotate-0"
                      }
                                            `}
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isExpanded}
                  className={`
                                            grid
                                            transition-[grid-template-rows,opacity]
                                            duration-300
                                            ease-in-out
                                            ${isExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "pointer-events-none grid-rows-[0fr] opacity-0"
                    }
                                        `}
                >
                  <div
                    className="
                                                min-h-0
                                                overflow-hidden
                                            "
                  >
                    <div
                      className="
                                                    ml-5
                                                    mt-2
                                                    space-y-1
                                                    border-l
                                                    border-blue-100
                                                    pb-1
                                                    pl-3
                                                "
                    >
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={onClose}
                            tabIndex={isExpanded ? undefined : -1}
                            className={({ isActive }) => `
                                                                    flex
                                                                    items-center
                                                                    gap-2.5
                                                                    rounded-lg
                                                                    px-3
                                                                    py-2.5
                                                                    text-sm
                                                                    font-medium
                                                                    transition-colors
                                                                    duration-200
                                                                    ${isActive
                                ? "bg-blue-600 text-white! shadow-sm"
                                : "text-gray-600! hover:bg-blue-50 hover:text-blue-600!"
                              }
                                                                `}
                          >
                            <Icon
                              size={16}
                              className="
                                                                        shrink-0
                                                                    "
                            />
                            <span>{item.title}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </nav>
    </>
  );
}
/* =========================
   PROFILE DROPDOWN
========================= */
function ProfileDropdown({ user, role, onLogout }) {
  const { pathname } = useLocation();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelId = React.useId();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname, user?._id, role]);
  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const fullName =
    [user?.name, user?.surname].filter(Boolean).join(" ").trim() || "Hesabım";
  const roleLabel = role === "admin" ? "Administrator" : "Tələbə";
  return (
    <div
      ref={rootRef}
      className="relative ml-auto shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Profil menyusu"
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex min-h-11 items-center gap-2 rounded-2xl border-0 p-1.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-200 sm:gap-3 sm:pr-3 ${open ? "border-gray-200 bg-gray-50" : "border-transparent bg-transparent hover:border-slate-200 hover:bg-white"}`}
      >
        <ProfileAvatar user={user} size="sm" />
        <span className="hidden max-w-37.5 sm:block">
          <span className="block truncate text-xs font-semibold text-slate-800">
            {fullName}
          </span>
        </span>
        <FiChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={panelId}
        aria-hidden={!open}
        className={`absolute right-0 top-[calc(100%+12px)] z-50 w-70 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-2xl shadow-gray-900/10 transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${open ? "visible translate-y-0 scale-100 opacity-100" : "invisible pointer-events-none -translate-y-2 scale-[0.98] opacity-0"}`}
      >
        <div className="relative overflow-hidden border-b border-gray-100 bg-white p-4">
          <div className="relative flex items-center gap-3">
            <ProfileAvatar user={user} />
            <div className="min-w-0 flex-1">
              <p className="m-0 wrap-break-word text-sm font-semibold text-gray-900">
                {fullName}
              </p>
              <span className="mt-1 inline-flex rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-medium text-[#16a34a]">
                {roleLabel}
              </span>
            </div>
          </div>
          {user?.email && (
            <p className="relative mb-0 mt-3 break-all text-xs text-slate-500">
              {user.email}
            </p>
          )}
        </div>
        <div className="p-2">
          <NavLink
            to={role === "admin" ? "/admin/profile" : "/profile"}
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
            className="group flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2.5 text-slate-700! transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-200"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors group-hover:bg-green-50 group-hover:text-[#16a34a]">
              <FiUser size={17} />
            </span>
            <span>
              <span className="block text-xs font-semibold">Profilim</span>
              <span className="mt-0.5 block text-[11px] text-slate-400">
                Şəxsi məlumatlarım
              </span>
            </span>
            <FiChevronDown
              size={15}
              className="ml-auto -rotate-90 text-slate-300"
            />
          </NavLink>
          <div className="mx-3 my-1 border-t border-slate-100" />
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="group flex min-h-12 w-full items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 group-hover:bg-red-100">
              <FiLogOut size={17} />
            </span>
            Çıxış
          </button>
        </div>
      </div>
    </div>
  );
}
function Header({ isCollapsed = false, setIsCollapsed }) {
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);
  const openMenu = () => {
    setIsOpen(true);
  };
  const toggleSidebar = () => {
    setIsCollapsed?.((previous) => !previous);
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    dispatch(logout());
    closeMenu();
    navigate("/login");
  };
  useEffect(() => {
    closeMenu();
  }, [role, closeMenu]);
  useEffect(() => {
    if (role === "admin") {
      return;
    }
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleResize = () => {
      if (mediaQuery.matches) {
        closeMenu();
      }
    };
    handleResize();
    mediaQuery.addEventListener("change", handleResize);
    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [role, closeMenu]);
  /* =========================
       STUDENT
    ========================= */
  if (role === "student") {
    return (
      <>
        <style>{STUDENT_SIDEBAR_STYLES}</style>
        <aside
          className={`
                        ms-student-sidebar-panel
                        fixed
                        left-0
                        top-0
                        z-40
                        hidden
                        h-dvh
                        flex-col
                        overflow-hidden
                        bg-[#86efac]
                        shadow-xl
                        transition-[width]
                        duration-300
                        ease-[cubic-bezier(0.22,1,0.36,1)]
                        motion-reduce:transition-none
                        md:flex
                        ${isCollapsed ? "md:w-[76px]" : "md:w-[280px]"}
                    `}
        >
          <StudentSidebarContent
            collapsed={isCollapsed}
            onClose={closeMenu}
            onToggle={toggleSidebar}
          />
        </aside>
        <header
          className={`
                        fixed
                        right-0
                        top-0
                        z-30
                        flex
                        h-16
                        items-center
                        justify-between
                        border-b
                        border-gray-100
                        bg-white/95
                        px-4
                        shadow-sm
                        backdrop-blur-md
                        transition-[left]
                        duration-300
                        left-0
                        ${isCollapsed ? "md:left-[76px]" : "md:left-[280px]"}
                    `}
        >
          <div
            className="
                            flex
                            items-center
                            gap-3
                        "
          >
            <button
              type="button"
              onClick={openMenu}
              aria-label="Menyunu aç"
              aria-expanded={isOpen}
              aria-controls="student-mobile-menu"
              className="
                                flex h-11 w-11
                                items-center
                                justify-center
                                rounded-xl
                                text-gray-700
                                transition-colors
                                hover:bg-gray-100
                                md:hidden
                            "
            >
              <FiMenu size={24} />
            </button>
            <div
              className="
                                hidden
                                md:block
                            "
            >
              <p
                className="
                                    m-0
                                    text-sm
                                    font-semibold
                                    text-gray-700
                                "
              ></p>
              <p
                className="
                                    m-0
                                    text-[11px]
                                    text-gray-400
                                "
              ></p>
            </div>
          </div>
          <ProfileDropdown user={user} role={role} onLogout={handleLogout} />
        </header>
        <Drawer
          id="student-mobile-menu"
          open={isOpen}
          onClose={closeMenu}
          title="Tələbə menyusu"
          className="
                        ms-student-drawer
                        w-[280px]
                        bg-[#86efac]
                    "
        >
          <StudentSidebarContent
            mobile
            onClose={closeMenu}
            onToggle={toggleSidebar}
          />
        </Drawer>
      </>
    );
  }
  if (!role) {
    return <GuestHeader />;
  }
  /* =========================
       ADMIN / GUEST
    ========================= */
  return (
    <>
      <nav
        className="
                    relative
                    z-30
                    border-b
                    border-gray-100
                    bg-white
                    shadow-sm
                "
      >
        <div
          className="
                        container
                        mx-auto
                        px-3
                    "
        >
          <div
            className="
                            flex h-20
                            items-center
                            justify-between
                        "
          >
            {role === "admin" && (
              <>
                <div
                  className="
                                        flex
                                        items-center
                                        gap-3
                                    "
                >
                  <button
                    type="button"
                    onClick={openMenu}
                    aria-label="Menyunu aç"
                    aria-expanded={isOpen}
                    aria-controls="admin-menu"
                    className="
                                            flex h-11 w-11
                                            items-center
                                            justify-center
                                            rounded-xl
                                            border
                                            border-gray-200
                                            bg-white
                                            text-gray-700
                                            shadow-sm
                                            transition-colors
                                            hover:border-blue-200
                                            hover:bg-blue-50
                                            hover:text-blue-600
                                        "
                  >
                    <FiMenu size={21} />
                  </button>
                  <div
                    className="
                                            hidden
                                            md:block
                                        "
                  >
                    <p
                      className="
                                                m-0
                                                text-sm
                                                font-semibold
                                                text-gray-700
                                            "
                    ></p>
                    <p
                      className="
                                                m-0
                                                text-[11px]
                                                text-gray-400
                                            "
                    >
                      Admin panel
                    </p>
                  </div>
                </div>
                <ProfileDropdown
                  user={user}
                  role={role}
                  onLogout={handleLogout}
                />
              </>
            )}
          </div>
        </div>
      </nav>
      {role === "admin" && (
        <Drawer
          id="admin-menu"
          open={isOpen}
          onClose={closeMenu}
          title="Admin menyusu"
          className="
                        w-[300px]
                        bg-white
                    "
        >
          <AdminMenuContent open={isOpen} onClose={closeMenu} />
        </Drawer>
      )}
    </>
  );
}
export default Header;
