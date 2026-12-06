import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { Helmet } from "react-helmet-async";
import {
    FiAlertCircle,
    FiArrowLeft,
    FiArrowRight,
    FiBookOpen,
    FiCamera,
    FiCheckCircle,
    FiChevronDown,
    FiFileText,
    FiHome,
    FiLoader,
    FiLock,
    FiMail,
    FiPhone,
    FiTrash2,
    FiUploadCloud,
    FiUser,
} from "react-icons/fi";
import {
    registerStudent,
    requestRegistrationOtp,
    verifyRegistrationOtp,
} from "../../../services/base.js";

// Bu komponent mövcud Header-in altındakı Register səhifəsini əvəz edir.
// Hero şəkli və şriftlər bu fayla daxildir; ayrıca public faylı tələb etmir.

const universities = [
    "Azərbaycan Dövlət İqtisad Universiteti",

    "Bakı Dövlət Universiteti",

    "Azərbaycan Texniki Universiteti",

    "Azərbaycan Dövlət Neft və Sənaye Universiteti",

    "Azərbaycan Memarlıq və İnşaat Universiteti",

    "Azərbaycan Dillər Universiteti",

    "Azərbaycan Tibb Universiteti",

    "Azərbaycan Dövlət Mədəniyyət və İncəsənət Universiteti",

    "Azərbaycan Dövlət Aqrar Universiteti",

    "Azərbaycan Dövlət Bədən Tərbiyəsi və İdman Akademiyası",

    "Azərbaycan Dövlət Pedaqoji Universiteti",

    "Azərbaycan Universiteti",

    "Bakı Ali Neft Məktəbi",

    "Bakı Biznes Universiteti",

    "Bakı Mühəndislik Universiteti",

    "Bakı Slavyan Universiteti",

    "Qərbi Kaspi Universiteti",

    "Xəzər Universiteti",

    "ADA Universiteti",

    "Azərbaycan Texnologiya Universiteti",

    "Naxçıvan Dövlət Universiteti",

    "Sumqayıt Dövlət Universiteti",

    "Gəncə Dövlət Universiteti",

    "Lənkəran Dövlət Universiteti",

    "Mingəçevir Dövlət Universiteti",

    "Milli Aviasiya Akademiyası",

    "Azərbaycan Dövlət Dəniz Akademiyası",
];

const COURSE_OPTIONS = [
    { label: "Kurs / Təhsil vəziyyəti seçin", value: "" },

    { label: "1-ci kurs", value: "1" },

    { label: "2-ci kurs", value: "2" },

    { label: "3-cü kurs", value: "3" },

    { label: "4-cü kurs", value: "4" },

    { label: "5-ci kurs", value: "5" },

    { label: "6-cı kurs", value: "6" },

    { label: "Məzunam", value: "graduated" },
];

const PHONE_PREFIX = "+994";

const PHONE_PATTERN = /^\+994[0-9]{9}$/;

const EMPTY_FORM = {
    name: "",

    surname: "",

    email: "",

    password: "",

    phone: PHONE_PREFIX,

    university: "",

    specialization: "",

    course: "",
};

const PERSONAL_FIELDS = [
    {
        name: "name",

        label: "Ad",

        type: "text",

        autoComplete: "given-name",
    },

    {
        name: "surname",

        label: "Soyad",

        type: "text",

        autoComplete: "family-name",
    },

    {
        name: "email",

        label: "E-mail",

        type: "email",

        autoComplete: "email",
    },

    {
        name: "password",

        label: "Şifrə",

        type: "password",

        autoComplete: "new-password",
    },

    {
        name: "phone",

        label: "Əlaqə nömrəsi",

        type: "tel",

        autoComplete: "tel",
    },
];

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const HEIC_TYPES = [
    "image/heic",

    "image/heif",

    "image/heic-sequence",

    "image/heif-sequence",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const IMAGE_ACCEPT = [...IMAGE_TYPES, ".heic", ".heif", ...HEIC_TYPES].join(
    ",",
);

const isHeicFile = (file) => {
    if (!file) return false;

    const mimeType = (file.type || "").toLowerCase();

    return (
        /\.(heic|heif)$/i.test(file.name) &&
        (HEIC_TYPES.includes(mimeType) ||
            mimeType === "application/octet-stream" ||
            mimeType === "")
    );
};

// Yapışdırılan və ya avtomatik doldurulan nömrəni normallaşdırır.

const normalizePhone = (value) => {
    const text = String(value ?? "").trim();

    let digits = text.replace(/[^0-9]/g, "");

    if (text.startsWith(PHONE_PREFIX)) {
        digits = text

            .slice(PHONE_PREFIX.length)

            .replace(/[^0-9]/g, "");
    } else if (digits.startsWith("00994")) {
        digits = digits.slice(5);
    } else if (digits.startsWith("994") && digits.length === 12) {
        digits = digits.slice(3);
    } else if (digits.startsWith("0") && digits.length === 10) {
        digits = digits.slice(1);
    }

    return `${PHONE_PREFIX}${digits.slice(0, 9)}`;
};

const secondsLeft = (deadline, now) =>
    Math.max(0, Math.ceil((deadline - now) / 1000));

const formatCountdown = (seconds) =>
    `${Math.floor(seconds / 60)

        .toString()

        .padStart(2, "0")}:${(seconds % 60)

            .toString()

            .padStart(2, "0")}`;

const FIELD_PRESENTATION = {
    name: { Icon: FiUser, placeholder: "Adınızı daxil edin" },
    surname: { Icon: FiUser, placeholder: "Soyadınızı daxil edin" },
    email: { Icon: FiMail, placeholder: "example@mail.com" },
    password: { Icon: FiLock, placeholder: "Minimum 6 simvol" },
    phone: { Icon: FiPhone, placeholder: "+994501234567" },
};

const REGISTER_STYLES = `
  @font-face {
    font-family: "Register Inter";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("/fonts/inter-400.woff") format("woff");
  }
  @font-face {
    font-family: "Register Inter";
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    src: url("/fonts/inter-500.woff") format("woff");
  }
  @font-face {
    font-family: "Register Inter";
    font-style: normal;
    font-weight: 600;
    font-display: swap;
    src: url("/fonts/inter-600.woff") format("woff");
  }
  @font-face {
    font-family: "Register Inter";
    font-style: normal;
    font-weight: 700;
    font-display: swap;
    src: url("/fonts/inter-700.woff") format("woff");
  }
  @font-face {
    font-family: "Register Inter";
    font-style: normal;
    font-weight: 800;
    font-display: swap;
    src: url("/fonts/inter-800.woff") format("woff");
  }
  @font-face {
    font-family: "Register Cormorant";
    font-style: italic;
    font-weight: 500;
    font-display: swap;
    src: url("/fonts/cormorant-garamond-italic-500.woff") format("woff");
  }

  .edu-register, .edu-register *, .edu-register *::before, .edu-register *::after {
    box-sizing: border-box;
  }
  .edu-register {
    --reg-ink: #183a2e;
    --reg-green: #087f50;
    --reg-line: #dbe6df;
    width: 100%;
    min-width: 0;
    min-height: calc(100vh - 80px);
    min-height: calc(100svh - 80px);
    padding: 28px 28px 56px;
    background:
      radial-gradient(ellipse at 96% 0%, #dff3e8 0%, transparent 48%),
      radial-gradient(ellipse at 0% 100%, #e6f1e5 0%, transparent 46%),
      #f8faf6;
    color: var(--reg-ink);
    font-family: "Register Inter", Inter, system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .edu-register :where(button, input, select) {
    font-family: inherit;
    -webkit-tap-highlight-color: transparent;
  }
  .edu-register button { cursor: pointer; }
  .edu-register button:disabled { cursor: not-allowed; }
  .edu-register button:focus-visible {
    outline: 3px solid #43a87b;
    outline-offset: 4px;
  }
  .edu-register__shell {
    display: grid;
    grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
    width: 100%;
    max-width: 1220px;
    margin: 0 auto;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,.76);
    border-radius: 30px;
    background: #fff;
    box-shadow: 0 24px 60px -32px rgba(27,73,49,.24);
  }
  .edu-register__hero {
    position: relative;
    isolation: isolate;
    min-width: 0;
    overflow: hidden;
    background: #053e2e;
  }
  .edu-register__art {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 52% 60%;
  }
  .edu-register__hero::after {
    position: absolute;
    inset: 0;
    z-index: 1;
    content: "";
    pointer-events: none;
    background: linear-gradient(180deg, rgba(0,35,24,.18), transparent 55%);
  }
  .edu-register__hero-copy {
    position: relative;
    z-index: 2;
    padding: 62px 38px 320px;
    color: #fff9e8;
  }
  .edu-register__eyebrow {
    margin: 0 0 27px;
    color: #dcecdf;
    font-size: 10px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: .22em;
  }
  .edu-register__hero-title {
    margin: 0;
    color: #fff9e8;
    font-family: "Register Cormorant", Georgia, serif;
    font-size: clamp(49px, 5.3vw, 73px);
    font-style: italic;
    font-weight: 500;
    line-height: 1.06;
    letter-spacing: -.045em;
  }
  .edu-register__hero-caption {
    margin: 11px 0 0;
    color: #fff9e8;
    font-size: clamp(26px, 2.6vw, 36px);
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -.055em;
  }
  .edu-register__panel {
    position: relative;
    z-index: 2;
    min-width: 0;
    padding: 34px 42px 36px;
    background: linear-gradient(155deg, #fff 75%, #fbfdf9);
  }
  .edu-register__intro { margin-bottom: 23px; }
  .edu-register__book {
    display: block;
    width: 28px;
    height: 28px;
    margin: 0 0 17px;
    color: #168853;
    stroke-width: 1.45;
  }
  .edu-register__title {
    margin: 0;
    color: #111;
    font-size: clamp(31px, 2.85vw, 39px);
    font-weight: 800;
    line-height: 1.18;
    letter-spacing: -.052em;
    overflow-wrap: anywhere;
  }
  .edu-register__title-green { display: inline-block; color: #087e50; }
  .edu-register__description {
    margin: 9px 0 0;
    color: #7a8786;
    font-size: 13px;
    line-height: 1.7;
  }
  .edu-register__form { margin: 0; }
  .edu-register__fieldset {
    display: block;
    min-width: 0;
    width: 100%;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .edu-register__photo {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px 15px;
    min-width: 0;
    margin-bottom: 25px;
    padding: 18px;
    border: 1px solid #eff5f0;
    border-radius: 16px;
    background: linear-gradient(130deg, #f4f8f3, #f1f7f4);
  }
  .edu-register__avatar-wrap {
    position: relative;
    grid-column: 1;
    grid-row: 1 / 3;
    width: 72px;
    height: 72px;
  }
  .edu-register__avatar {
    display: grid;
    width: 72px;
    height: 72px;
    margin: 0;
    place-items: center;
    border: 2px solid rgba(255,255,255,.9);
    border-radius: 50%;
    background: linear-gradient(145deg, #086c4c, #064832);
    object-fit: cover;
    color: #fff;
    font-size: 26px;
    font-weight: 500;
  }
  .edu-register__camera {
    position: absolute;
    right: -9px;
    bottom: -9px;
    display: grid;
    width: 44px;
    height: 44px;
    padding: 7px;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #076140;
  }
  .edu-register__camera svg {
    width: 30px;
    height: 30px;
    padding: 6px;
    border: 1px solid #e3eee5;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 3px 9px rgba(18,69,43,.09);
  }
  .edu-register__photo-copy { grid-column: 2; grid-row: 1; min-width: 0; }
  .edu-register__photo-title { margin: 0; color: #153b2e; font-size: 13px; font-weight: 700; line-height: 1.5; }
  .edu-register__photo-description { margin: 4px 0 0; color: #7b8888; font-size: 11px; line-height: 1.7; }
  .edu-register__photo-actions {
    grid-column: 3;
    grid-row: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .edu-register__upload, .edu-register__remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 44px;
    max-width: 100%;
    padding: 9px 12px;
    border: 1px solid #8bb49f;
    border-radius: 10px;
    background: rgba(255,255,255,.82);
    color: #096342;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.5;
    transition: background .16s ease, border-color .16s ease;
  }
  .edu-register__upload svg, .edu-register__remove svg { flex-shrink: 0; }
  .edu-register__upload:hover:not(:disabled) { border-color: #168553; background: #e6f3e9; }
  .edu-register__remove { border-color: #eccccc; background: #fff7f5; color: #ab3b32; }
  .edu-register__remove:hover:not(:disabled) { background: #fbe9e5; }
  .edu-register__file-notes { grid-column: 2 / -1; grid-row: 2; min-width: 0; }
  .edu-register__file-hint { margin: 0; color: #83928f; font-size: 10px; line-height: 1.65; overflow-wrap: anywhere; }
  .edu-register__file-status { margin: 5px 0 0; color: #286442; font-size: 11px; line-height: 1.7; overflow-wrap: anywhere; }
  .edu-register__file-status--warning { color: #946518; }
  .edu-register__section { margin: 0; padding: 0; }
  .edu-register__section + .edu-register__section { margin-top: 24px; }
  .edu-register__section-title {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 16px;
    color: #173d31;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: -.025em;
  }
  .edu-register__section-title::after { flex: 1; height: 1px; content: ""; background: #e6ece6; }
  .edu-register__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 18px; }
  .edu-register__field { min-width: 0; }
  .edu-register__field--wide { grid-column: 1 / -1; }
  .edu-register__label { display: block; margin: 0 0 7px; color: #203d32; font-size: 12px; font-weight: 600; line-height: 1.5; }
  .edu-register__control { position: relative; min-width: 0; }
  .edu-register .edu-register__input {
    display: block;
    width: 100%;
    min-width: 0;
    height: 50px;
    margin: 0;
    padding: 0 12px 0 50px;
    border: 1px solid var(--reg-line);
    border-radius: 11px;
    outline: none;
    background: linear-gradient(135deg, #fff, #fafcfb);
    color: #264537;
    font-family: inherit;
    font-size: 14px;
    font-weight: 400;
    line-height: normal;
    box-shadow: 0 1px 2px rgba(25,66,41,.02);
    transition: border-color .16s ease, box-shadow .16s ease, background .16s ease;
  }
  .edu-register .edu-register__input::placeholder { color: #909dab; opacity: 1; }
  .edu-register .edu-register__input:hover:not(:disabled) { border-color: #a1c5ae; }
  .edu-register .edu-register__input:focus { border-color: #22895b; background: #fff; box-shadow: 0 0 0 4px rgba(30,134,86,.09); }
  .edu-register .edu-register__input:disabled { background: #f3f7f3; color: #88978f; cursor: not-allowed; }
  .edu-register__field-icon {
    position: absolute;
    top: 50%;
    left: 7px;
    display: grid;
    width: 34px;
    height: 34px;
    transform: translateY(-50%);
    place-items: center;
    border-radius: 8px;
    background: #eff6ee;
    color: #0b7650;
    pointer-events: none;
  }
  .edu-register__phone-hint { position: absolute; top: 50%; left: 103px; transform: translateY(-50%); color: #98a4af; font-size: 14px; pointer-events: none; }
  .edu-register .edu-register__select { appearance: none; -webkit-appearance: none; padding-right: 35px; cursor: pointer; text-overflow: ellipsis; }
  .edu-register .edu-register__select:invalid { color: #909dab; }
  .edu-register .edu-register__select option { color: #264537; background: #fff; }
  .edu-register__chevron { position: absolute; top: 50%; right: 13px; transform: translateY(-50%); color: #315647; pointer-events: none; }
  .edu-register__notice, .edu-register__alert, .edu-register__verified {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    min-width: 0;
    margin: 22px 0 0;
    padding: 13px 14px;
    border: 1px solid #edf4ec;
    border-radius: 12px;
    background: #f0f7f0;
    color: #667e73;
    font-size: 11px;
    line-height: 1.75;
    overflow-wrap: anywhere;
  }
  .edu-register__notice-icon { display: grid; flex: 0 0 30px; width: 30px; height: 30px; place-items: center; border-radius: 8px; background: #e6f2e7; color: #138054; }
  .edu-register__notice p { margin: 0; }
  .edu-register__alert { margin-top: 16px; border-color: #f1d4ce; background: #fff5f2; color: #a33b30; font-size: 12px; }
  .edu-register__alert svg, .edu-register__verified svg { flex-shrink: 0; margin-top: 2px; }
  .edu-register .edu-register__submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 13px;
    width: 100%;
    min-height: 54px;
    margin: 17px 0 0;
    padding: 11px 17px;
    border: 1px solid rgba(255,255,255,.16);
    border-radius: 13px;
    background: linear-gradient(120deg, #099766, #087e51 62%, #076742);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.5;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 8px 16px -9px rgba(0,116,70,.6);
    transition: filter .16s ease, transform .16s ease;
  }
  .edu-register .edu-register__submit:hover:not(:disabled) { filter: brightness(1.06); transform: translateY(-1px); }
  .edu-register .edu-register__submit:active:not(:disabled) { transform: translateY(0); }
  .edu-register .edu-register__submit:disabled { opacity: .55; box-shadow: none; }
  .edu-register__submit-icon { display: grid; flex: 0 0 30px; width: 30px; height: 30px; place-items: center; border-radius: 50%; background: rgba(255,255,255,.11); }
  .edu-register__spinner { animation: edu-register-spin 1s linear infinite; }
  @keyframes edu-register-spin { to { transform: rotate(360deg); } }
  .edu-register__shell--otp { min-height: 730px; }
  .edu-register__panel--otp { display: flex; align-items: center; }
  .edu-register__otp { width: 100%; max-width: 430px; margin: 0 auto; padding: 12px 0; }
  .edu-register__back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin: 0 0 21px; padding: 8px 0; border: 0; border-radius: 7px; background: transparent; color: #5a7969; font-size: 12px; font-weight: 600; }
  .edu-register__back:hover:not(:disabled) { color: #087f50; }
  .edu-register__otp-intro { margin-bottom: 26px; }
  .edu-register__mail-mark { display: grid; width: 58px; height: 58px; margin: 0 0 19px; place-items: center; border: 1px solid #d9eadd; border-radius: 17px; background: linear-gradient(135deg, #f4f9ef, #e7f3e9); color: #148153; }
  .edu-register__otp .edu-register__description { font-size: 14px; overflow-wrap: anywhere; }
  .edu-register__email { display: block; margin: 0 0 5px; color: #305e48; font-weight: 600; overflow-wrap: anywhere; }
  .edu-register .edu-register__code { height: 67px; padding: 0 12px; text-align: center; font-size: 29px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: .28em; text-indent: .28em; }
  .edu-register__timer { margin: 13px 0 0; color: #7e8f85; text-align: center; font-size: 12px; font-variant-numeric: tabular-nums; line-height: 1.7; }
  .edu-register__verified { margin: 0; color: #277b4a; font-size: 13px; }
  .edu-register__resend { margin-top: 17px; text-align: center; }
  .edu-register__resend-button { min-height: 44px; max-width: 100%; padding: 8px 10px; border: 0; border-radius: 9px; background: transparent; color: #0d8153; font-size: 13px; font-weight: 600; line-height: 1.6; }
  .edu-register__resend-button:hover:not(:disabled) { background: #f1f8ef; }
  .edu-register__resend-button:disabled, .edu-register__back:disabled { color: #98a89e; }
  .edu-register__spam { margin: 12px 0 0; padding-top: 17px; border-top: 1px solid #e6eee7; color: #89988f; font-size: 11px; line-height: 1.9; }
  .edu-register__spam strong { color: #567562; font-weight: 600; }
  .edu-register__fieldset:disabled .edu-register__upload,
  .edu-register__fieldset:disabled .edu-register__camera,
  .edu-register__fieldset:disabled .edu-register__remove { opacity: .55; }

  @media (min-width: 1024px) and (max-width: 1199px) {
    .edu-register__shell { grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); }
    .edu-register__hero-copy { padding-left: 28px; padding-right: 28px; }
    .edu-register__hero-title { font-size: 53px; }
    .edu-register__hero-caption { font-size: 27px; }
    .edu-register__eyebrow { font-size: 9px; letter-spacing: .16em; }
    .edu-register__panel { padding-left: 30px; padding-right: 30px; }
    .edu-register__photo { grid-template-columns: 64px minmax(0, 1fr); }
    .edu-register__avatar-wrap { grid-row: 1 / 3; }
    .edu-register__photo-actions { grid-column: 2; grid-row: 2; }
    .edu-register__file-notes { grid-column: 1 / -1; grid-row: 3; }
  }
  @media (max-width: 1023px) {
    .edu-register { padding: 18px 24px 40px; }
    .edu-register__shell { display: block; max-width: 740px; }
    .edu-register__hero { height: 250px; }
    .edu-register__art { inset: -126px 0 auto auto; width: 54%; height: 440px; object-position: 50% 70%; -webkit-mask-image: linear-gradient(90deg, transparent, #000 24%); mask-image: linear-gradient(90deg, transparent, #000 24%); }
    .edu-register__hero::after { background: linear-gradient(90deg, #063d2e 23%, rgba(6,61,46,.84) 40%, rgba(6,61,46,0) 75%); }
    .edu-register__hero-copy { padding: 42px 36px; }
    .edu-register__eyebrow { margin-bottom: 16px; font-size: 9px; }
    .edu-register__hero-title { font-size: 57px; }
    .edu-register__hero-caption { font-size: 28px; }
    .edu-register__panel { margin-top: -20px; padding: 32px 36px; border-radius: 24px 24px 0 0; }
    .edu-register__title { font-size: 36px; }
    .edu-register .edu-register__input { font-size: 16px; }
    .edu-register__phone-hint { left: 110px; font-size: 16px; }
    .edu-register__shell--otp { min-height: 0; }
    .edu-register__panel--otp { min-height: 525px; }
  }
  @media (max-width: 599px) {
    .edu-register { padding: 12px 18px 34px; min-height: calc(100svh - 72px); }
    .edu-register__shell { border: 0; border-radius: 24px; }
    .edu-register__hero { height: 206px; }
    .edu-register__art { inset: -83px 0 auto auto; width: 66%; height: 350px; object-position: 50% 70%; }
    .edu-register__hero::after { background: linear-gradient(90deg, #063d2e 14%, rgba(6,61,46,.88) 33%, rgba(6,61,46,0) 82%); }
    .edu-register__hero-copy { padding: 47px 24px 30px; }
    .edu-register__eyebrow { display: none; }
    .edu-register__hero-title { font-size: 43px; letter-spacing: -.045em; }
    .edu-register__hero-caption { margin-top: 6px; font-size: 24px; }
    .edu-register__panel { padding: 26px 23px 27px; border-radius: 24px 24px 0 0; }
    .edu-register__intro { margin-bottom: 21px; }
    .edu-register__book { width: 26px; height: 26px; margin-bottom: 15px; }
    .edu-register__title { font-size: 32px; }
    .edu-register__description { font-size: 12px; line-height: 1.75; }
    .edu-register__photo { grid-template-columns: 62px minmax(0, 1fr); gap: 12px; margin-bottom: 24px; padding: 15px; }
    .edu-register__avatar-wrap { grid-column: 1; grid-row: 1; width: 62px; height: 62px; }
    .edu-register__avatar { width: 62px; height: 62px; font-size: 24px; }
    .edu-register__photo-title { font-size: 13px; }
    .edu-register__photo-description { font-size: 11px; }
    .edu-register__photo-actions { grid-column: 1 / -1; grid-row: 2; }
    .edu-register__upload { flex: 1; font-size: 12px; }
    .edu-register__remove { font-size: 12px; }
    .edu-register__file-notes { grid-column: 1 / -1; grid-row: 3; }
    .edu-register__file-hint { font-size: 10px; text-align: center; }
    .edu-register__grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
    .edu-register__section-title { margin-bottom: 15px; font-size: 13px; }
    .edu-register__section + .edu-register__section { margin-top: 25px; }
    .edu-register__label { margin-bottom: 7px; font-size: 12px; }
    .edu-register .edu-register__input { height: 52px; padding-left: 49px; }
    .edu-register__phone-hint { left: 109px; }
    .edu-register__notice { gap: 9px; padding: 12px; font-size: 11px; }
    .edu-register .edu-register__submit { min-height: 54px; font-size: 13px; }
    .edu-register__panel--otp { min-height: 0; }
    .edu-register__otp { padding: 0; }
    .edu-register .edu-register__code { height: 65px; padding: 0 10px; font-size: 28px; }
    .edu-register__otp .edu-register__description { font-size: 13px; }
  }
  @media (max-width: 359px) {
    .edu-register { padding-right: 12px; padding-left: 12px; }
    .edu-register__panel { padding-right: 18px; padding-left: 18px; }
    .edu-register__hero-copy { padding-left: 20px; }
    .edu-register__hero-title { font-size: 38px; }
    .edu-register__hero-caption { font-size: 21px; }
    .edu-register__title { font-size: 29px; }
    .edu-register__photo { padding: 12px; gap: 10px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .edu-register *, .edu-register *::before, .edu-register *::after { animation: none !important; transition: none !important; }
  }
`;

export default function Register() {
    const [form, setForm] = useState({ ...EMPTY_FORM });

    const [profileImage, setProfileImage] = useState(null);

    const [preview, setPreview] = useState("");

    const [previewFailed, setPreviewFailed] = useState(false);

    const [step, setStep] = useState("form");

    const [code, setCode] = useState("");

    const [challengeId, setChallengeId] = useState("");

    const [expiresAt, setExpiresAt] = useState(0);

    const [resendAt, setResendAt] = useState(0);

    const [now, setNow] = useState(Date.now());

    const [registrationToken, setRegistrationToken] = useState("");

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const imageInputRef = useRef(null);

    const otpInputRef = useRef(null);

    const busyRef = useRef(false);

    const normalizedEmail = form.email.trim().toLowerCase();

    const remaining = secondsLeft(expiresAt, now);

    const resendRemaining = secondsLeft(resendAt, now);

    const selectedImageIsHeic = isHeicFile(profileImage);

    const initials =
        [form.name.trim()[0], form.surname.trim()[0]]

            .filter(Boolean)

            .join("")

            .toLocaleUpperCase("az-AZ") || "İ";

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    useEffect(() => {
        if (step !== "otp") return;

        setNow(Date.now());

        otpInputRef.current?.focus();

        const interval = window.setInterval(
            () => setNow(Date.now()),

            1000,
        );

        return () => window.clearInterval(interval);
    }, [step]);

    const updateField = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,

            [name]: name === "phone" ? normalizePhone(value) : value,
        }));
    };

    const handlePhoneKeyDown = (event) => {
        const input = event.currentTarget;

        const start = input.selectionStart;

        const end = input.selectionEnd;

        if (start === null || end === null) return;

        const prefixLength = PHONE_PREFIX.length;

        if (event.key === "Backspace" || event.key === "Delete") {
            // Seçim prefiksi əhatə edirsə, yalnız nömrə hissəsini sil.

            if (start !== end && start < prefixLength) {
                event.preventDefault();

                const remainingDigits = input.value.slice(Math.max(prefixLength, end));

                setForm((previous) => ({
                    ...previous,

                    phone: `${PHONE_PREFIX}${remainingDigits}`,
                }));

                window.requestAnimationFrame(() => {
                    input.setSelectionRange(prefixLength, prefixLength);
                });

                return;
            }

            if (
                start === end &&
                ((event.key === "Backspace" && start <= prefixLength) ||
                    (event.key === "Delete" && start < prefixLength))
            ) {
                event.preventDefault();
            }

            return;
        }

        // Rəqəm yazılarkən kursoru prefiksdən sonraya keçir.

        if (
            /^[0-9]$/.test(event.key) &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey &&
            start < prefixLength
        ) {
            input.setSelectionRange(
                prefixLength,

                Math.max(prefixLength, end),
            );
        }
    };

    const handlePhonePaste = (event) => {
        event.preventDefault();

        const input = event.currentTarget;

        const pastedText = event.clipboardData.getData("text").trim();

        const pastedDigits = pastedText.replace(/[^0-9]/g, "");

        if (!pastedDigits) return;

        const isFullNumber =
            pastedText.startsWith("+") ||
            pastedDigits.startsWith("00994") ||
            /^994[0-9]{9}$/.test(pastedDigits) ||
            /^0[0-9]{9}$/.test(pastedDigits) ||
            pastedDigits.length === 9;

        let nextPhone;

        let cursorPosition;

        if (isFullNumber) {
            nextPhone = normalizePhone(pastedText);

            cursorPosition = nextPhone.length;
        } else {
            const start = Math.max(
                PHONE_PREFIX.length,

                input.selectionStart ?? input.value.length,
            );

            const end = Math.max(
                start,

                input.selectionEnd ?? start,
            );

            nextPhone = normalizePhone(
                input.value.slice(0, start) + pastedDigits + input.value.slice(end),
            );

            cursorPosition = Math.min(
                start + pastedDigits.length,

                nextPhone.length,
            );
        }

        setForm((previous) => ({
            ...previous,

            phone: nextPhone,
        }));

        window.requestAnimationFrame(() => {
            input.setSelectionRange(cursorPosition, cursorPosition);
        });
    };

    const handlePhoneCut = (event) => {
        const input = event.currentTarget;

        const start = input.selectionStart ?? 0;

        const end = input.selectionEnd ?? start;

        if (start === end || start >= PHONE_PREFIX.length) return;

        event.preventDefault();

        const digitsStart = PHONE_PREFIX.length;

        const digitsEnd = Math.max(digitsStart, end);

        event.clipboardData.setData(
            "text/plain",

            input.value.slice(digitsStart, digitsEnd),
        );

        setForm((previous) => ({
            ...previous,

            phone: `${PHONE_PREFIX}${input.value.slice(digitsEnd)}`,
        }));

        window.requestAnimationFrame(() => {
            input.setSelectionRange(digitsStart, digitsStart);
        });
    };

    const removeImage = () => {
        setProfileImage(null);

        setPreview("");

        setPreviewFailed(false);

        if (imageInputRef.current) {
            imageInputRef.current.value = "";
        }
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const mimeType = (file.type || "").toLowerCase();

        const heic = isHeicFile(file);

        if (!IMAGE_TYPES.includes(mimeType) && !heic) {
            setError(
                "Profil şəkli JPG, PNG, WEBP, HEIC və ya HEIF formatında olmalıdır.",
            );

            event.target.value = "";

            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError("Profil şəkli maksimum 5 MB ola bilər.");

            event.target.value = "";

            return;
        }

        setError("");

        setProfileImage(file);

        setPreviewFailed(false);

        // HEIC/HEIF serverdə JPG formatına çevrilir.

        setPreview(heic ? "" : URL.createObjectURL(file));

        event.target.value = "";
    };

    const handleRequestError = (requestError) => {
        const retryAfter = Number(requestError.response?.data?.retryAfter);

        if (Number.isFinite(retryAfter) && retryAfter > 0) {
            setResendAt(Date.now() + retryAfter * 1000);

            setNow(Date.now());
        }

        setError(
            requestError.response?.data?.message ||
            requestError.message ||
            "Əməliyyat yerinə yetirilmədi.",
        );
    };

    const sendCode = async () => {
        const data = await requestRegistrationOtp(normalizedEmail);

        setChallengeId(data.challengeId);

        setExpiresAt(new Date(data.expiresAt).getTime());

        setResendAt(new Date(data.resendAt).getTime());

        setCode("");

        setRegistrationToken("");

        setNow(Date.now());

        setStep("otp");
    };

    const handleStart = async (event) => {
        event.preventDefault();

        if (busyRef.current) return;

        setError("");

        if (
            !form.name.trim() ||
            !form.surname.trim() ||
            !normalizedEmail ||
            !form.university ||
            !form.specialization.trim()
        ) {
            setError("Bütün məlumatları doldurun.");

            return;
        }

        if (!PHONE_PATTERN.test(form.phone)) {
            setError(
                "Əlaqə nömrəsi +994 ilə başlamalı və ardından 9 rəqəm gəlməlidir.",
            );

            return;
        }

        if (form.password.length < 6) {
            setError("Şifrə minimum 6 simvol olmalıdır.");

            return;
        }

        if (
            !COURSE_OPTIONS.some((item) => item.value && item.value === form.course)
        ) {
            setError("Kurs və ya Məzunam seçimini edin.");

            return;
        }

        busyRef.current = true;

        setBusy(true);

        try {
            await sendCode();
        } catch (requestError) {
            handleRequestError(requestError);
        } finally {
            busyRef.current = false;

            setBusy(false);
        }
    };

    const handleResend = async () => {
        if (busyRef.current || Date.now() < resendAt || registrationToken) {
            return;
        }

        busyRef.current = true;

        setBusy(true);

        setError("");

        try {
            await sendCode();
        } catch (requestError) {
            handleRequestError(requestError);
        } finally {
            busyRef.current = false;

            setBusy(false);
        }
    };

    const handleVerifyAndRegister = async (event) => {
        event.preventDefault();

        if (busyRef.current) return;

        if (!PHONE_PATTERN.test(form.phone)) {
            setError(
                "Əlaqə nömrəsi düzgün deyil. Məlumatları dəyişərək nömrəni yoxlayın.",
            );

            return;
        }

        if (!registrationToken && !/^\d{6}$/.test(code)) {
            setError("6 rəqəmli kodu daxil edin.");

            return;
        }

        if (!registrationToken && Date.now() >= expiresAt) {
            setError("Kodun vaxtı bitib. Yeni kod alın.");

            return;
        }

        busyRef.current = true;

        setBusy(true);

        setError("");

        try {
            let proof = registrationToken;

            if (!proof) {
                const verified = await verifyRegistrationOtp({
                    email: normalizedEmail,

                    challengeId,

                    code,
                });

                proof = verified.registrationToken;

                setRegistrationToken(proof);
            }

            const data = await registerStudent({
                ...form,

                name: form.name.trim(),

                surname: form.surname.trim(),

                email: normalizedEmail,

                phone: form.phone,

                specialization: form.specialization.trim(),

                profileImage,

                registrationToken: proof,
            });

            setForm({ ...EMPTY_FORM });

            removeImage();

            setStep("form");

            setCode("");

            setChallengeId("");

            setRegistrationToken("");

            setExpiresAt(0);

            setResendAt(0);

            await Swal.fire({
                icon: "success",

                title: "Qeydiyyat uğurludur",

                text: data.message,

                confirmButtonText: "Bağla",

                confirmButtonColor: "#16a34a",
            });
        } catch (requestError) {
            if (requestError.response?.status === 403) {
                setRegistrationToken("");

                setCode("");

                setExpiresAt(0);
            }

            handleRequestError(requestError);
        } finally {
            busyRef.current = false;

            setBusy(false);
        }
    };

    const returnToForm = () => {
        if (busyRef.current) return;

        setStep("form");

        setRegistrationToken("");

        setCode("");

        setError("");
    };

    return (
        <main className="edu-register">
            <Helmet>
                <title>Qeydiyyat</title>
            </Helmet>
            <style>{REGISTER_STYLES}</style>

            <div
                className={`edu-register__shell${step === "otp" ? " edu-register__shell--otp" : ""}`}
            >
                <aside
                    className="edu-register__hero"
                    aria-label="Uğur hekayən buradan başlayır"
                >
                    <img
                        src={REGISTER_HERO_IMAGE}
                        alt=""
                        className="edu-register__art"
                        width="1051"
                        height="1497"
                        decoding="async"
                    />
                    <div className="edu-register__hero-copy">
                        <p className="edu-register__eyebrow">
                            YENİ BAŞLANĞIC, YENİ İMKANLAR
                        </p>
                        <p className="edu-register__hero-title">Uğur hekayən</p>
                        <p className="edu-register__hero-caption">buradan başlayır.</p>
                    </div>
                </aside>

                <section
                    className={`edu-register__panel${step === "otp" ? " edu-register__panel--otp" : ""}`}
                    aria-labelledby={
                        step === "form" ? "register-title" : "register-otp-title"
                    }
                >
                    {step === "form" ? (
                        <>
                            <div className="edu-register__intro">
                                <FiBookOpen className="edu-register__book" aria-hidden="true" />
                                <h1 id="register-title" className="edu-register__title">
                                    Hesabınızı{" "}
                                    <span className="edu-register__title-green">yaradın</span>
                                </h1>
                                <p className="edu-register__description">
                                    Hesab yaratmaq üçün məlumatlarınızı daxil edin.
                                </p>
                            </div>

                            <form
                                className="edu-register__form"
                                onSubmit={handleStart}
                                aria-busy={busy}
                            >
                                <fieldset disabled={busy} className="edu-register__fieldset">
                                    <div className="edu-register__photo">
                                        <div className="edu-register__avatar-wrap">
                                            {preview && !previewFailed ? (
                                                <img
                                                    src={preview}
                                                    alt="Profil şəkli"
                                                    onError={() => setPreviewFailed(true)}
                                                    className="edu-register__avatar"
                                                    width="72"
                                                    height="72"
                                                />
                                            ) : (
                                                <div
                                                    className="edu-register__avatar"
                                                    aria-label="Profil şəkli əvəzinə baş hərflər"
                                                >
                                                    {initials}
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                aria-label="Profil şəkli seç"
                                                onClick={() => imageInputRef.current?.click()}
                                                className="edu-register__camera"
                                            >
                                                <FiCamera aria-hidden="true" />
                                            </button>
                                        </div>

                                        <div className="edu-register__photo-copy">
                                            <h2 className="edu-register__photo-title">
                                                Profil şəkli
                                            </h2>
                                            <p
                                                className="edu-register__photo-description"
                                                title="Şəkil seçilmədikdə ad və soyadınızın baş hərfləri göstəriləcək."
                                            >
                                                Şəkil əlavə etmək məcburi deyil.
                                            </p>
                                        </div>

                                        <input
                                            ref={imageInputRef}
                                            type="file"
                                            accept={IMAGE_ACCEPT}
                                            onChange={handleImageChange}
                                            aria-label="Profil şəklini yüklə"
                                            hidden
                                        />
                                        <div className="edu-register__photo-actions">
                                            <button
                                                type="button"
                                                onClick={() => imageInputRef.current?.click()}
                                                className="edu-register__upload"
                                            >
                                                <FiUploadCloud size={18} aria-hidden="true" />
                                                {profileImage ? "Şəkli dəyiş" : "Şəkil seç"}
                                            </button>
                                            {profileImage && (
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="edu-register__remove"
                                                >
                                                    <FiTrash2 size={16} aria-hidden="true" />
                                                    Sil
                                                </button>
                                            )}
                                        </div>
                                        <div className="edu-register__file-notes">
                                            <p className="edu-register__file-hint">
                                                JPG, PNG, WEBP, HEIC və HEIF · maksimum 5 MB
                                            </p>
                                            {profileImage && selectedImageIsHeic && (
                                                <p role="status" className="edu-register__file-status">
                                                    <strong>{profileImage.name}</strong> seçildi. Şəkil
                                                    qeydiyyat zamanı JPG formatına çevriləcək. Önizləmə
                                                    əvəzinə baş hərfləriniz göstərilir.
                                                </p>
                                            )}
                                            {previewFailed && !selectedImageIsHeic && (
                                                <p
                                                    role="status"
                                                    className="edu-register__file-status edu-register__file-status--warning"
                                                >
                                                    Şəklin önizləməsi açıla bilmədi. Başqa şəkil seçə
                                                    bilərsiniz.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <section
                                        className="edu-register__section"
                                        aria-labelledby="register-personal-title"
                                    >
                                        <h2
                                            id="register-personal-title"
                                            className="edu-register__section-title"
                                        >
                                            Şəxsi məlumatlar
                                        </h2>
                                        <div className="edu-register__grid">
                                            {PERSONAL_FIELDS.map((field) => {
                                                const isPhone = field.name === "phone";
                                                const { Icon, placeholder } =
                                                    FIELD_PRESENTATION[field.name];
                                                return (
                                                    <div
                                                        key={field.name}
                                                        className={`edu-register__field${isPhone ? " edu-register__field--wide" : ""}`}
                                                    >
                                                        <label
                                                            htmlFor={`register-${field.name}`}
                                                            className="edu-register__label"
                                                        >
                                                            {field.label}
                                                        </label>
                                                        <div className="edu-register__control">
                                                            <input
                                                                id={`register-${field.name}`}
                                                                name={field.name}
                                                                type={field.type}
                                                                autoComplete={field.autoComplete}
                                                                value={form[field.name]}
                                                                onChange={updateField}
                                                                placeholder={placeholder}
                                                                minLength={
                                                                    field.name === "password" ? 6 : undefined
                                                                }
                                                                inputMode={isPhone ? "tel" : undefined}
                                                                pattern={isPhone ? "[+]994[0-9]{9}" : undefined}
                                                                title={
                                                                    isPhone
                                                                        ? "Nömrəni +994501234567 formatında daxil edin."
                                                                        : undefined
                                                                }
                                                                onKeyDown={
                                                                    isPhone ? handlePhoneKeyDown : undefined
                                                                }
                                                                onPaste={isPhone ? handlePhonePaste : undefined}
                                                                onCut={isPhone ? handlePhoneCut : undefined}
                                                                required
                                                                className="edu-register__input"
                                                            />
                                                            <span
                                                                className="edu-register__field-icon"
                                                                aria-hidden="true"
                                                            >
                                                                <Icon size={18} />
                                                            </span>
                                                            {isPhone && form.phone === PHONE_PREFIX && (
                                                                <span
                                                                    className="edu-register__phone-hint"
                                                                    aria-hidden="true"
                                                                >
                                                                    50 123 45 67
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>

                                    <section
                                        className="edu-register__section"
                                        aria-labelledby="register-education-title"
                                    >
                                        <h2
                                            id="register-education-title"
                                            className="edu-register__section-title"
                                        >
                                            Təhsil məlumatları
                                        </h2>
                                        <div className="edu-register__grid">
                                            <div className="edu-register__field edu-register__field--wide">
                                                <label
                                                    htmlFor="register-university"
                                                    className="edu-register__label"
                                                >
                                                    Universitet
                                                </label>
                                                <div className="edu-register__control">
                                                    <select
                                                        id="register-university"
                                                        name="university"
                                                        value={form.university}
                                                        onChange={updateField}
                                                        required
                                                        className="edu-register__input edu-register__select"
                                                    >
                                                        <option value="">Universitet seçin</option>
                                                        {universities.map((item) => (
                                                            <option key={item} value={item}>
                                                                {item}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <span
                                                        className="edu-register__field-icon"
                                                        aria-hidden="true"
                                                    >
                                                        <FiHome size={18} />
                                                    </span>
                                                    <FiChevronDown
                                                        className="edu-register__chevron"
                                                        size={16}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            </div>
                                            <div className="edu-register__field">
                                                <label
                                                    htmlFor="register-specialization"
                                                    className="edu-register__label"
                                                >
                                                    İxtisas
                                                </label>
                                                <div className="edu-register__control">
                                                    <input
                                                        id="register-specialization"
                                                        name="specialization"
                                                        value={form.specialization}
                                                        onChange={updateField}
                                                        placeholder="İxtisasınızı daxil edin"
                                                        required
                                                        className="edu-register__input"
                                                    />
                                                    <span
                                                        className="edu-register__field-icon"
                                                        aria-hidden="true"
                                                    >
                                                        <FiBookOpen size={18} />
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="edu-register__field">
                                                <label
                                                    htmlFor="register-course"
                                                    className="edu-register__label"
                                                >
                                                    Kurs / Təhsil vəziyyəti
                                                </label>
                                                <div className="edu-register__control">
                                                    <select
                                                        id="register-course"
                                                        name="course"
                                                        value={form.course}
                                                        onChange={updateField}
                                                        required
                                                        className="edu-register__input edu-register__select"
                                                    >
                                                        {COURSE_OPTIONS.map((item) => (
                                                            <option key={item.value} value={item.value}>
                                                                {item.value ? item.label : "Seçin"}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <span
                                                        className="edu-register__field-icon"
                                                        aria-hidden="true"
                                                    >
                                                        <FiFileText size={18} />
                                                    </span>
                                                    <FiChevronDown
                                                        className="edu-register__chevron"
                                                        size={16}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    <div className="edu-register__notice">
                                        <span
                                            className="edu-register__notice-icon"
                                            aria-hidden="true"
                                        >
                                            <FiMail size={17} />
                                        </span>
                                        <p>
                                            Email ünvanınıza təsdiq kodu göndəriləcək. Qeydiyyat
                                            tamamlandıqdan sonra hesabınıza giriş edə biləcəksiniz. 
                                        </p>
                                    </div>
                                    {error && (
                                        <p role="alert" className="edu-register__alert">
                                            <FiAlertCircle size={17} aria-hidden="true" />
                                            <span>{error}</span>
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={busy}
                                        className="edu-register__submit"
                                    >
                                        <span>
                                            {busy ? "Kod göndərilir..." : "Təsdiq kodu göndər"}
                                        </span>
                                        <span
                                            className="edu-register__submit-icon"
                                            aria-hidden="true"
                                        >
                                            {busy ? (
                                                <FiLoader className="edu-register__spinner" size={18} />
                                            ) : (
                                                <FiArrowRight size={18} />
                                            )}
                                        </span>
                                    </button>
                                </fieldset>
                            </form>
                        </>
                    ) : (
                        <div className="edu-register__otp">
                            <button
                                type="button"
                                disabled={busy}
                                onClick={returnToForm}
                                className="edu-register__back"
                            >
                                <FiArrowLeft size={17} aria-hidden="true" />
                                Məlumatları dəyiş
                            </button>
                            <div className="edu-register__otp-intro">
                                <div className="edu-register__mail-mark" aria-hidden="true">
                                    <FiMail size={27} />
                                </div>
                                <h1 id="register-otp-title" className="edu-register__title">
                                    Email{" "}
                                    <span className="edu-register__title-green">təsdiqi</span>
                                </h1>
                                <p className="edu-register__description">
                                    <strong className="edu-register__email">
                                        {normalizedEmail}
                                    </strong>
                                    ünvanına göndərilən 6 rəqəmli kodu daxil edin.
                                </p>
                            </div>
                            <form
                                onSubmit={handleVerifyAndRegister}
                                className="edu-register__form"
                                aria-busy={busy}
                            >
                                {!registrationToken ? (
                                    <>
                                        <label
                                            htmlFor="registration-otp"
                                            className="edu-register__label"
                                        >
                                            Təsdiq kodu
                                        </label>
                                        <input
                                            ref={otpInputRef}
                                            id="registration-otp"
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            pattern="[0-9]{6}"
                                            maxLength={6}
                                            value={code}
                                            disabled={busy}
                                            onChange={(event) =>
                                                setCode(
                                                    event.target.value.replace(/[^0-9]/g, "").slice(0, 6),
                                                )
                                            }
                                            placeholder="000000"
                                            required
                                            aria-describedby="registration-countdown"
                                            className="edu-register__input edu-register__code"
                                        />
                                        <p
                                            id="registration-countdown"
                                            className="edu-register__timer"
                                        >
                                            {remaining > 0
                                                ? `Kodun bitməsinə: ${formatCountdown(remaining)}`
                                                : "Kodun vaxtı bitib. Yeni kod alın."}
                                        </p>
                                    </>
                                ) : (
                                    <p role="status" className="edu-register__verified">
                                        <FiCheckCircle size={18} aria-hidden="true" />
                                        <span>
                                            Email təsdiqlənib. Qeydiyyatı tamamlaya bilərsiniz.
                                        </span>
                                    </p>
                                )}
                                {error && (
                                    <p role="alert" className="edu-register__alert">
                                        <FiAlertCircle size={17} aria-hidden="true" />
                                        <span>{error}</span>
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={
                                        busy ||
                                        (!registrationToken &&
                                            (code.length !== 6 || remaining <= 0))
                                    }
                                    className="edu-register__submit"
                                >
                                    <span>
                                        {busy
                                            ? "Yoxlanılır..."
                                            : registrationToken
                                                ? "Qeydiyyatı tamamla"
                                                : "Təsdiqlə və qeydiyyatı tamamla"}
                                    </span>
                                    <span
                                        className="edu-register__submit-icon"
                                        aria-hidden="true"
                                    >
                                        {busy ? (
                                            <FiLoader className="edu-register__spinner" size={18} />
                                        ) : (
                                            <FiArrowRight size={18} />
                                        )}
                                    </span>
                                </button>
                            </form>
                            {!registrationToken && (
                                <div className="edu-register__resend">
                                    <button
                                        type="button"
                                        disabled={busy || resendRemaining > 0}
                                        onClick={handleResend}
                                        className="edu-register__resend-button"
                                    >
                                        {resendRemaining > 0
                                            ? `Yenidən göndər: ${resendRemaining} san`
                                            : "Kodu yenidən göndər"}
                                    </button>
                                    <p className="edu-register__spam">
                                        Məktub gəlməyibsə, <strong>Spam</strong> qovluğunu yoxlayın.
                                        Təsdiq məktubumuzu orada tapsanız,{" "}
                                        <strong>“Spam deyil”</strong> seçin.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

// Hero şəklinin daxili mənbəyi. Bu sətri bütöv saxlayın.
const REGISTER_HERO_IMAGE =
    "/images/pages/register.png";

/*
Embedded font licenses:
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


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

Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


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
