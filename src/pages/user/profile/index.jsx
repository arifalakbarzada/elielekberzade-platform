import React, { useEffect, useRef, useState } from "react";
import { CButton, CCard, CCardBody, CForm, CSpinner } from "@coreui/react";
import {
  FiBookOpen,
  FiChevronDown,
  FiFileText,
  FiHome,
  FiMail,
  FiPhone,
  FiCamera,
  FiLock,
  FiSave,
  FiTrash2,
  FiUploadCloud,
  FiUser,
} from "react-icons/fi";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Helmet } from "react-helmet-async";
import { updateMyProfile, changeMyPassword } from "../../../services/base.js";
const PROFILE_STYLES = `@font-face { font-family: 'Profile Inter'; font-style: normal; font-weight: 400; font-display: swap; src: url(/fonts/inter-400.woff) format('woff'); }
@font-face { font-family: 'Profile Inter'; font-style: normal; font-weight: 500; font-display: swap; src: url(/fonts/inter-500.woff) format('woff'); }
@font-face { font-family: 'Profile Inter'; font-style: normal; font-weight: 600; font-display: swap; src: url(/fonts/inter-600.woff) format('woff'); }
@font-face { font-family: 'Profile Inter'; font-style: normal; font-weight: 700; font-display: swap; src: url(/fonts/inter-700.woff) format('woff'); }
@font-face { font-family: 'Profile Inter'; font-style: normal; font-weight: 800; font-display: swap; src: url(/fonts/inter-800.woff) format('woff'); }
.magistr-profile {
  --pp-ink: #183a2e;
  --pp-green: #087f50;
  --pp-line: #dbe6df;
  min-width: 0;
  min-height: 100vh;
  padding: 28px 28px 48px;
  color: var(--pp-ink);
  font-family: 'Profile Inter', Inter, system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.magistr-profile *, .magistr-profile *::before, .magistr-profile *::after { box-sizing: border-box; }
.magistr-profile :is(button, input, select, h1, h2, h3, h4, p, span, label) { font-family: inherit !important; }
.magistr-profile button { cursor: pointer; -webkit-tap-highlight-color: transparent; }
.magistr-profile button:disabled { cursor: not-allowed; }
.magistr-profile button:focus-visible { outline: 3px solid #43a87b; outline-offset: 4px; }
.magistr-profile .pp-shell { width: 100%; min-width: 0; max-width: 980px; margin: 0 auto; padding: 36px 42px 38px; border: 1px solid #e6e9ed; border-radius: 28px; background: #fff; box-shadow: none; }
.magistr-profile .pp-intro { margin-bottom: 25px; }
.magistr-profile .pp-book { display: block; width: 29px; height: 29px; margin-bottom: 17px; color: #168853; stroke-width: 1.45; }
.magistr-profile .pp-title { margin: 0; color: #111; font-size: clamp(29px, 2.8vw, 38px); font-weight: 800; line-height: 1.2; letter-spacing: -.052em; overflow-wrap: anywhere; }
.magistr-profile .pp-title span { display: inline-block; margin-inline-start: .12em; color: #087e50; }
.magistr-profile .pp-description { margin: 10px 0 0; max-width: 630px; color: #73837d; font-size: 14px; line-height: 1.7; }
.magistr-profile .pp-photo { display: block; min-width: 0; margin: 0 0 29px; padding: 0; border: 1px solid #e9f2ec; border-radius: 16px; background: linear-gradient(130deg, #f4f9f4, #eef7f2); box-shadow: none; }
.magistr-profile .pp-photo-body { padding: 20px; }
.magistr-profile .pp-photo-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 18px; }
.magistr-profile .pp-person { display: flex; min-width: 0; align-items: center; gap: 17px; }
.magistr-profile .pp-avatar-wrap { position: relative; flex-shrink: 0; }
.magistr-profile .pp-avatar { display: grid; place-items: center; width: 76px; height: 76px; margin: 0; border: 2px solid #fff; border-radius: 50%; background: linear-gradient(145deg, #086c4c, #064832); object-fit: cover; color: #fff; font-size: 25px; font-weight: 500; box-shadow: 0 2px 8px #12452b08; }
.magistr-profile .pp-camera { position: absolute; bottom: -2px; right: -3px; display: flex; align-items: center; justify-content: center; width: 31px; height: 31px; padding: 0; border: 2px solid #fff; border-radius: 50%; background: #fff; color: #08744c; box-shadow: 0 3px 9px #12452b17; transition: background-color .18s ease, color .18s ease; }
.magistr-profile .pp-camera:hover:not(:disabled) { background: #e1f3e7; color: #065336; }
.magistr-profile .pp-camera:disabled { opacity: .5; }
.magistr-profile .pp-person-info { min-width: 0; }
.magistr-profile .pp-person-name { overflow: hidden; margin: 0; color: #183a2e; font-size: 18px; font-weight: 700; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; letter-spacing: -.025em; }
.magistr-profile .pp-person-email { overflow: hidden; margin: 4px 0 0; color: #73837c; font-size: 13px; line-height: 1.5; text-overflow: ellipsis; white-space: nowrap; }
.magistr-profile .pp-role { display: inline-flex; margin-top: 6px; padding: 3px 8px; border: 1px solid #dcece1; border-radius: 6px; background: #ffffffb3; color: #08744c; font-size: 11px; font-weight: 600; line-height: 1.5; }
.magistr-profile .pp-photo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.magistr-profile .pp-upload, .magistr-profile .pp-remove { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 9px 12px; border: 1px solid #8bb49f; border-radius: 10px !important; background: #ffffffd1; color: #096342; font-size: 12px; font-weight: 600; line-height: 1.5; transition: background-color .16s ease, border-color .16s ease; }
.magistr-profile :is(.pp-upload, .pp-remove) svg { flex-shrink: 0; }
.magistr-profile .pp-upload:hover:not(:disabled) { border-color: #168553; background: #e6f3e9; }
.magistr-profile .pp-remove { border-color: #eccccc; background: #fff7f5; color: #ab3b32; }
.magistr-profile .pp-remove:hover:not(:disabled) { background: #fbe9e5; }
.magistr-profile :is(.pp-upload, .pp-remove):disabled { opacity: .5; }
.magistr-profile .pp-file-note { margin: 13px 0 0; color: #5e7d6c; font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.magistr-profile .pp-section { display: block; min-width: 0; margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
.magistr-profile .pp-section-body { padding: 0; }
.magistr-profile .pp-section-header { display: flex; align-items: flex-start; gap: 11px; margin-bottom: 20px; }
.magistr-profile .pp-section-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 34px; height: 34px; border-radius: 9px; background: #edf7ef; color: #108358; }
.magistr-profile .pp-section-heading { flex: 1; min-width: 0; }
.magistr-profile .pp-section-title { display: flex; align-items: center; gap: 15px; margin: 0; color: #173d31; font-size: 15px; font-weight: 700; line-height: 1.5; letter-spacing: -.025em; }
.magistr-profile .pp-section-title::after { flex: 1; height: 1px; content: ''; background: #e2ebe4; }
.magistr-profile .pp-section-description { margin: 4px 0 0; color: #75877c; font-size: 12px; line-height: 1.65; }
.magistr-profile .pp-form { margin: 0; }
.magistr-profile .pp-fieldset { display: block; min-width: 0; width: 100%; margin: 0; padding: 0; border: 0; }
.magistr-profile .pp-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.magistr-profile .pp-field { min-width: 0; }
.magistr-profile .pp-field-wide { grid-column: 1 / -1; }
.magistr-profile .pp-label { display: block; margin: 0 0 7px; color: #203d32; font-size: 13px; font-weight: 600; line-height: 1.5; }
.magistr-profile .pp-control { position: relative; min-width: 0; }
.magistr-profile .pp-input { display: block; width: 100%; min-width: 0; height: 50px; margin: 0; padding: 0 13px 0 50px; border: 1px solid var(--pp-line); border-radius: 11px; outline: none; background: linear-gradient(135deg, #fff, #fafcfb); color: #264537; font-size: 14px; font-weight: 400; line-height: normal; box-shadow: 0 1px 2px #19422905; transition: border-color .16s ease, box-shadow .16s ease, background-color .16s ease; }
.magistr-profile .pp-input::placeholder { color: #909dab; opacity: 1; }
.magistr-profile .pp-input:hover:not(:disabled) { border-color: #a1c5ae; }
.magistr-profile .pp-input:focus { border-color: #22895b; background: #fff; box-shadow: 0 0 0 4px #1e865617; }
.magistr-profile .pp-input:disabled { background: #f3f7f3; color: #88978f; cursor: not-allowed; }
.magistr-profile .pp-input[aria-invalid='true'] { border-color: #d89191; }
.magistr-profile .pp-input[readonly] { background: #f3f5f7; border-color: #e2e6ea; color: #64717e; cursor: default; }
.magistr-profile .pp-input[readonly]:hover, .magistr-profile .pp-input[readonly]:focus { border-color: #cbd3da; box-shadow: none; }
.magistr-profile .pp-readonly-note { margin: 6px 0 0; color: #74818b; font-size: 12px; line-height: 1.5; }

.magistr-profile .pp-field-icon { position: absolute; top: 50%; left: 7px; display: grid; width: 34px; height: 34px; transform: translateY(-50%); place-items: center; border-radius: 8px; background: #eff6ee; color: #0b7650; pointer-events: none; }
.magistr-profile .pp-field-icon svg { width: 18px; height: 18px; stroke-width: 1.7; }
.magistr-profile .pp-phone-prefix { position: absolute; z-index: 1; inset-block: 0; left: 50px; display: flex; align-items: center; color: #264537; font-size: 14px; font-weight: 500; pointer-events: none; }
.magistr-profile .pp-phone .pp-input { padding-left: 103px; }
.magistr-profile select.pp-input { appearance: none; -webkit-appearance: none; padding-right: 38px; cursor: pointer; text-overflow: ellipsis; }
.magistr-profile select.pp-input option { color: #264537; background: #fff; }
.magistr-profile .pp-chevron { position: absolute; right: 13px; top: 50%; transform: translateY(-50%); color: #315647; pointer-events: none; }
.magistr-profile .pp-error { margin: 7px 0 0; color: #be3f46; font-size: 12px; line-height: 1.6; }
.magistr-profile .pp-education { margin-top: 27px; }
.magistr-profile .pp-education-heading { margin-bottom: 18px; }
.magistr-profile .pp-actions { display: flex; margin-top: 25px; }
.magistr-profile .pp-submit { display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; min-height: 52px; margin: 0; padding: 12px 17px; border: 1px solid #ffffff29; border-radius: 12px; background: linear-gradient(120deg, #099766, #087e51 62%, #076742); color: #fff !important; font-size: 14px; font-weight: 700; line-height: 1.5; box-shadow: inset 0 1px 0 #ffffff33, 0 8px 16px -9px #00744699; transition: filter .16s ease, transform .16s ease; }
.magistr-profile .pp-submit:hover:not(:disabled) { background: linear-gradient(120deg, #099766, #087e51 62%, #076742); filter: brightness(1.06); transform: translateY(-1px); color: #fff; }
.magistr-profile .pp-submit:active:not(:disabled) { transform: translateY(0); }
.magistr-profile .pp-submit:disabled { opacity: .55; box-shadow: none; }
.magistr-profile .pp-submit-content { display: flex; align-items: center; justify-content: center; gap: 9px; }
.magistr-profile .pp-security { margin-top: 31px; padding-top: 27px; border-top: 1px solid #e3eee6; }
.magistr-profile .pp-password-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
@media (max-width: 1150px) {
  .magistr-profile { padding: 24px 20px 36px; }
  .magistr-profile .pp-shell { padding: 30px; }
  .magistr-profile .pp-photo-row { grid-template-columns: minmax(0, 1fr); gap: 15px; }
  .magistr-profile .pp-photo-actions { padding-left: 93px; }
  .magistr-profile .pp-password-grid { grid-template-columns: minmax(0, 1fr); gap: 18px; }
}
@media (min-width: 768px) and (max-width: 950px) {
  .magistr-profile .pp-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 639px) {
  .magistr-profile { padding: 16px 12px 26px; }
  .magistr-profile .pp-shell { padding: 24px 19px; border-radius: 22px; }
  .magistr-profile .pp-book { margin-bottom: 14px; width: 27px; height: 27px; }
  .magistr-profile .pp-title { font-size: 29px; line-height: 1.22; }
  .magistr-profile .pp-description { margin-top: 9px; font-size: 13px; line-height: 1.65; }
  .magistr-profile .pp-intro { margin-bottom: 23px; }
  .magistr-profile .pp-photo-body { padding: 16px; }
  .magistr-profile .pp-photo { margin-bottom: 26px; }
  .magistr-profile .pp-avatar { width: 64px; height: 64px; font-size: 23px; }
  .magistr-profile .pp-person { gap: 13px; }
  .magistr-profile .pp-person-name { font-size: 16px; }
  .magistr-profile .pp-person-email { font-size: 12px; }
  .magistr-profile .pp-photo-actions { padding-left: 0; }
  .magistr-profile .pp-upload { flex: 1; }
  .magistr-profile .pp-grid { grid-template-columns: minmax(0, 1fr); gap: 17px; }
  .magistr-profile .pp-label { font-size: 13px; }
  .magistr-profile .pp-input { font-size: 16px; }
  .magistr-profile .pp-phone-prefix { font-size: 15px; }
  .magistr-profile .pp-section-header { gap: 9px; margin-bottom: 18px; }
  .magistr-profile .pp-section-description { font-size: 12px; }
  .magistr-profile .pp-section-title { font-size: 15px; gap: 10px; }
  .magistr-profile .pp-submit { min-height: 52px; }
  .magistr-profile .pp-security { margin-top: 28px; padding-top: 24px; }
}
@media (max-width: 359px) {
  .magistr-profile { padding-right: 9px; padding-left: 9px; }
  .magistr-profile .pp-shell { padding-right: 15px; padding-left: 15px; }
  .magistr-profile .pp-title { font-size: 27px; }
  .magistr-profile .pp-photo-body { padding: 13px; }
  .magistr-profile .pp-person-name { font-size: 15px; }
}
@media (prefers-reduced-motion: reduce) {
  .magistr-profile :is(button, input, select) { transition: none !important; }
  .magistr-profile .pp-submit:hover:not(:disabled) { transform: none; }
}
`;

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
  { value: "1", label: "1-ci kurs" },
  { value: "2", label: "2-ci kurs" },
  { value: "3", label: "3-cü kurs" },
  { value: "4", label: "4-cü kurs" },
  { value: "5", label: "5-ci kurs" },
  { value: "6", label: "6-cı kurs" },
  { value: "graduated", label: "Məzunam" },
];
const PHONE_PREFIX = "+994";
const PHONE_PATTERN = /^\+994[0-9]{9}$/;
const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;
const HEIC_TYPES = [
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
];
const ALLOWED_PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  ...HEIC_TYPES,
];
const inputClass = "pp-input";
const passwordInputClass = "pp-input";
const labelClass = "pp-label";
// Tam nömrədən ölkə kodunu ayırır.
// Naməlum xarici ölkə kodu qəbul edilmir.
const getNationalPhone = (value) => {
  const text = String(value ?? "").trim();
  const digits = text.replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (text.startsWith("+")) {
    return digits.startsWith("994") ? digits.slice(3) : null;
  }
  if (digits.startsWith("00")) {
    return digits.startsWith("00994") ? digits.slice(5) : null;
  }
  if (digits.startsWith("994") && digits.length === 12) {
    return digits.slice(3);
  }
  if (digits.startsWith("0") && digits.length === 10) {
    return digits.slice(1);
  }
  return digits;
};
// Formda yalnız +994-dən sonrakı hissə saxlanılır.
const toForm = (user) => ({
  name: user?.name || "",
  surname: user?.surname || "",
  email: user?.email || "",
  phone: getNationalPhone(user?.student?.phone) ?? "",
  university: user?.student?.university || "",
  specialization: user?.student?.specialization || "",
  course: user?.student?.isGraduated
    ? "graduated"
    : user?.student?.course != null
      ? String(user.student.course)
      : "",
});
export default function Profile() {
  const currentUser = useSelector((state) => state.auth.user);
  const role = currentUser?.role;
  const imageInputRef = useRef(null);
  const profileBusyRef = useRef(false);
  const passwordBusyRef = useRef(false);
  const [form, setForm] = useState(() => toForm(currentUser));
  const [phoneError, setPhoneError] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [savedImage, setSavedImage] = useState(
    currentUser?.profileImage || null,
  );
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  useEffect(() => {
    if (!currentUser) return;
    setForm(toForm(currentUser));
    setPhoneError("");
    setSavedImage(currentUser.profileImage || null);
    setProfileImage(null);
    setProfileImagePreview("");
    setRemoveProfileImage(false);
    setFailedImageUrl("");
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }, [currentUser]);
  useEffect(() => {
    return () => {
      if (profileImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(profileImagePreview);
      }
    };
  }, [profileImagePreview]);
  const updateField = (event) => {
    const { name, value } = event.target;
    if (name === "email") return;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  const updatePhone = (event) => {
    const value = getNationalPhone(event.target.value);
    if (value === null) {
      setPhoneError("Yalnız +994 ölkə kodu qəbul edilir.");
      return;
    }
    if (value.length > 9) {
      setPhoneError("+994-dən sonra yalnız 9 rəqəm daxil edin.");
      return;
    }
    setPhoneError("");
    setForm((previous) => ({
      ...previous,
      phone: value,
    }));
  };
  const handlePhonePaste = (event) => {
    event.preventDefault();
    const input = event.currentTarget;
    const text = event.clipboardData.getData("text").trim();
    if (!text) return;
    const digits = text.replace(/[^0-9]/g, "");
    const isFullNumber =
      text.startsWith("+") ||
      digits.startsWith("00") ||
      /^994[0-9]{9}$/.test(digits) ||
      /^0[0-9]{9}$/.test(digits) ||
      digits.length === 9;
    let nextValue;
    let cursorPosition;
    if (isFullNumber) {
      nextValue = getNationalPhone(text);
      cursorPosition = nextValue?.length ?? 0;
    } else {
      if (!digits) return;
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? start;
      nextValue = input.value.slice(0, start) + digits + input.value.slice(end);
      cursorPosition = start + digits.length;
    }
    if (nextValue === null) {
      setPhoneError("Yalnız +994 ölkə kodu qəbul edilir.");
      return;
    }
    if (nextValue.length > 9) {
      setPhoneError("+994-dən sonra yalnız 9 rəqəm daxil edin.");
      return;
    }
    setPhoneError("");
    setForm((previous) => ({
      ...previous,
      phone: nextValue,
    }));
    window.requestAnimationFrame(() => {
      if (document.activeElement === input) {
        input.setSelectionRange(cursorPosition, cursorPosition);
      }
    });
  };
  const initials =
    [form.name.trim()[0], form.surname.trim()[0]]
      .filter(Boolean)
      .join("")
      .toLocaleUpperCase("az-AZ") || "İ";
  const displayedProfileImage = removeProfileImage
    ? null
    : profileImage
      ? profileImagePreview
      : savedImage;
  const imageVisible =
    displayedProfileImage && failedImageUrl !== displayedProfileImage;
  const showError = (text) =>
    Swal.fire({
      icon: "error",
      title: "Xəta",
      text,
      confirmButtonText: "Bağla",
    });
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const mimeType = (file.type || "").toLowerCase();
    const isHeicExtension = /\.(heic|heif)$/i.test(file.name);
    const isHeic = isHeicExtension || HEIC_TYPES.includes(mimeType);
    const allowed =
      ALLOWED_PROFILE_IMAGE_TYPES.includes(mimeType) ||
      (isHeicExtension &&
        (mimeType === "" || mimeType === "application/octet-stream"));
    if (!allowed) {
      showError(
        "Profil şəkli JPG, PNG, WEBP, HEIC və ya HEIF formatında olmalıdır.",
      );
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      showError("Profil şəklinin ölçüsü maksimum 5 MB ola bilər.");
      event.target.value = "";
      return;
    }
    setProfileImage(file);
    setRemoveProfileImage(false);
    setFailedImageUrl("");
    setProfileImagePreview(isHeic ? "" : URL.createObjectURL(file));
    event.target.value = "";
  };
  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfileImagePreview("");
    setRemoveProfileImage(true);
    setFailedImageUrl("");
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };
  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (profileBusyRef.current || !currentUser) return;
    if (!form.name.trim() || !form.surname.trim() || !form.email.trim()) {
      showError("Ad, soyad və email boş ola bilməz.");
      return;
    }
    const fullPhone = `${PHONE_PREFIX}${form.phone}`;
    if (role === "student") {
      if (phoneError) {
        showError(phoneError);
        return;
      }
      if (!PHONE_PATTERN.test(fullPhone)) {
        const message =
          "Əlaqə nömrəsi +994 ilə başlamalı və ardından 9 rəqəm gəlməlidir.";
        setPhoneError(message);
        showError(message);
        return;
      }
      if (!form.university.trim() || !form.specialization.trim()) {
        showError("Tələbə məlumatlarını tam doldurun.");
        return;
      }
      if (!COURSE_OPTIONS.some((item) => item.value === form.course)) {
        showError("Kurs və ya Məzunam seçimini edin.");
        return;
      }
    }
    profileBusyRef.current = true;
    setSavingProfile(true);
    try {
      const payload = {
        name: form.name.trim(),
        surname: form.surname.trim(),
        email: (currentUser.email || "").trim(),
        profileImage,
        removeProfileImage,
      };
      if (role === "student") {
        Object.assign(payload, {
          phone: fullPhone,
          university: form.university.trim(),
          specialization: form.specialization.trim(),
          course: form.course,
        });
      }
      const data = await updateMyProfile(payload);
      if (data.user) {
        setForm(toForm(data.user));
        setSavedImage(data.user.profileImage || null);
      } else if (removeProfileImage) {
        setSavedImage(null);
      }
      setPhoneError("");
      setProfileImage(null);
      setProfileImagePreview("");
      setRemoveProfileImage(false);
      setFailedImageUrl("");
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
      await Swal.fire({
        icon: "success",
        title: "Profil yeniləndi",
        text: data.message || "Şəxsi məlumatlarınız uğurla yadda saxlanıldı.",
        confirmButtonText: "Bağla",
      });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          error.message ||
          "Profil yenilənərkən xəta baş verdi.",
      );
    } finally {
      profileBusyRef.current = false;
      setSavingProfile(false);
    }
  };
  const handleChangePassword = async (event) => {
    event.preventDefault();
    if (passwordBusyRef.current || !currentUser) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError("Bütün şifrə xanalarını doldurun.");
      return;
    }
    if (newPassword.length < 6) {
      showError("Yeni şifrə minimum 6 simvoldan ibarət olmalıdır.");
      return;
    }
    if (currentPassword === newPassword) {
      showError("Yeni şifrə cari şifrə ilə eyni ola bilməz.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showError("Yeni şifrələr uyğun gəlmir.");
      return;
    }
    passwordBusyRef.current = true;
    setChangingPassword(true);
    try {
      const data = await changeMyPassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      await Swal.fire({
        icon: "success",
        title: "Şifrə dəyişdirildi",
        text: data.message || "Şifrəniz uğurla yeniləndi.",
        confirmButtonText: "Bağla",
      });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          "Şifrə dəyişdirilərkən xəta baş verdi.",
      );
    } finally {
      passwordBusyRef.current = false;
      setChangingPassword(false);
    }
  };
  return (
    <div className="magistr-profile">
      <style>{PROFILE_STYLES}</style>
      <Helmet>
        <title>Profil</title>
      </Helmet>
      <div className="pp-shell">
        <div className="pp-intro">
          <FiBookOpen className="pp-book" aria-hidden="true" />
          <h1 className="pp-title">
            Profilinizi <span>yeniləyin</span>
          </h1>
          <p className="pp-description">
            Şəxsi məlumatlarınızı, profil şəklinizi və təhlükəsizlik
            məlumatlarınızı idarə edin.
          </p>
        </div>
        {/* Profil şəkli */}
        <CCard className="pp-photo">
          <CCardBody className="pp-photo-body">
            <div className="pp-photo-row">
              <div className="pp-person">
                <div className="pp-avatar-wrap">
                  {imageVisible ? (
                    <img
                      src={displayedProfileImage}
                      alt="Profil şəkli"
                      onError={() => setFailedImageUrl(displayedProfileImage)}
                      className="pp-avatar"
                    />
                  ) : (
                    <div className="pp-avatar">{initials}</div>
                  )}
                  <button
                    type="button"
                    disabled={savingProfile || !currentUser}
                    onClick={() => imageInputRef.current?.click()}
                    aria-label="Profil şəklini dəyiş"
                    className="pp-camera"
                  >
                    <FiCamera size={14} />
                  </button>
                </div>
                <div className="pp-person-info">
                  <h2 className="pp-person-name">
                    {form.name || "Ad"} {form.surname || "Soyad"}
                  </h2>
                  <p className="pp-person-email">{form.email}</p>
                  <span className="pp-role">
                    {role === "admin" ? "Administrator" : "Tələbə"}
                  </span>
                </div>
              </div>
              <div className="pp-photo-actions">
                <button
                  type="button"
                  disabled={savingProfile || !currentUser}
                  onClick={() => imageInputRef.current?.click()}
                  className="pp-upload"
                >
                  <FiUploadCloud size={17} />
                  {displayedProfileImage || profileImage
                    ? "Şəkli dəyiş"
                    : "Şəkil əlavə et"}
                </button>
                {(displayedProfileImage || profileImage) && (
                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={handleRemoveImage}
                    className="pp-remove"
                  >
                    <FiTrash2 size={16} />
                    Sil
                  </button>
                )}
              </div>
              <input
                ref={imageInputRef}
                type="file"
                disabled={savingProfile || !currentUser}
                accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif,image/heic-sequence,image/heif-sequence"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            {profileImage && (
              <p className="pp-file-note">
                Seçilmiş şəkil: {profileImage.name}. Dəyişikliyi tətbiq etmək
                üçün yadda saxlayın.
                {!profileImagePreview &&
                  " HEIC/HEIF şəkli saxlandıqdan sonra görünəcək."}
              </p>
            )}
          </CCardBody>
        </CCard>
        {/* Şəxsi məlumatlar */}
        <CCard className="pp-section">
          <CCardBody className="pp-section-body">
            <div className="pp-section-header">
              <div className="pp-section-icon">
                <FiUser size={19} />
              </div>
              <div className="pp-section-heading">
                <h3 className="pp-section-title">Şəxsi məlumatlar</h3>
                <p className="pp-section-description">
                  Hesab məlumatlarınızı burada yeniləyə bilərsiniz.
                </p>
              </div>
            </div>
            <CForm className="pp-form" onSubmit={handleSaveProfile}>
              <fieldset
                disabled={savingProfile || !currentUser}
                className="pp-fieldset"
              >
                <div className="pp-grid">
                  {[
                    {
                      key: "name",
                      label: "Ad",
                      type: "text",
                      autoComplete: "given-name",
                    },
                    {
                      key: "surname",
                      label: "Soyad",
                      type: "text",
                      autoComplete: "family-name",
                    },
                    {
                      key: "email",
                      label: "E-mail",
                      type: "email",
                      autoComplete: "email",
                    },
                  ].map((field) => (
                    <div key={field.key} className="pp-field">
                      <label
                        htmlFor={`profile-${field.key}`}
                        className={labelClass}
                      >
                        {field.label}
                      </label>
                      <div className="pp-control">
                        <input
                          id={`profile-${field.key}`}
                          name={field.key}
                          type={field.type}
                          autoComplete={field.autoComplete}
                          value={form[field.key]}
                          onChange={
                            field.key === "email" ? undefined : updateField
                          }
                          readOnly={field.key === "email"}
                          aria-describedby={
                            field.key === "email"
                              ? "profile-email-note"
                              : undefined
                          }
                          required
                          className={inputClass}
                        />
                        <span className="pp-field-icon" aria-hidden="true">
                          {field.key === "email" ? <FiMail /> : <FiUser />}
                        </span>
                      </div>
                      {field.key === "email" && (
                        <p id="profile-email-note" className="pp-readonly-note">
                          E-mail ünvanı dəyişdirilə bilməz.
                        </p>
                      )}
                    </div>
                  ))}
                  {role === "student" && (
                    <div className="pp-field">
                      <label htmlFor="profile-phone" className={labelClass}>
                        Əlaqə nömrəsi
                      </label>
                      <div className="pp-control pp-phone">
                        <span
                          id="profile-phone-prefix"
                          className="pp-phone-prefix"
                        >
                          {PHONE_PREFIX}
                        </span>
                        <input
                          id="profile-phone"
                          name="phoneNational"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          value={form.phone}
                          onChange={updatePhone}
                          onPaste={handlePhonePaste}
                          pattern="[0-9]{9}"
                          title="+994-dən sonra 9 rəqəm daxil edin."
                          aria-describedby={
                            phoneError
                              ? "profile-phone-prefix profile-phone-error"
                              : "profile-phone-prefix"
                          }
                          aria-invalid={phoneError ? true : undefined}
                          required
                          className={inputClass}
                        />
                        <span className="pp-field-icon" aria-hidden="true">
                          <FiPhone />
                        </span>
                      </div>
                      {phoneError && (
                        <p
                          id="profile-phone-error"
                          role="alert"
                          className="pp-error"
                        >
                          {phoneError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {role === "student" && (
                  <div className="pp-education">
                    <div className="pp-education-heading">
                      <h4 className="pp-section-title">Təhsil məlumatları</h4>
                      <p className="pp-section-description">
                        Universitet və təhsil məlumatlarınızı yeniləyin.
                      </p>
                    </div>
                    <div className="pp-grid">
                      <div className="pp-field pp-field-wide">
                        <label
                          htmlFor="profile-university"
                          className={labelClass}
                        >
                          Universitet
                        </label>
                        <div className="pp-control">
                          <select
                            id="profile-university"
                            name="university"
                            value={form.university}
                            onChange={updateField}
                            required
                            className={inputClass}
                          >
                            <option value="">Universitet seçin</option>
                            {form.university &&
                              !universities.includes(form.university) && (
                                <option value={form.university}>
                                  {form.university}
                                </option>
                              )}
                            {universities.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                          <span className="pp-field-icon" aria-hidden="true">
                            <FiHome />
                          </span>
                          <FiChevronDown
                            className="pp-chevron"
                            size={16}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div className="pp-field">
                        <label
                          htmlFor="profile-specialization"
                          className={labelClass}
                        >
                          İxtisas
                        </label>
                        <div className="pp-control">
                          <input
                            id="profile-specialization"
                            name="specialization"
                            type="text"
                            value={form.specialization}
                            onChange={updateField}
                            required
                            className={inputClass}
                          />
                          <span className="pp-field-icon" aria-hidden="true">
                            <FiBookOpen />
                          </span>
                        </div>
                      </div>
                      <div className="pp-field">
                        <label htmlFor="profile-course" className={labelClass}>
                          Kurs / Təhsil vəziyyəti
                        </label>
                        <div className="pp-control">
                          <select
                            id="profile-course"
                            name="course"
                            value={form.course}
                            onChange={updateField}
                            required
                            className={inputClass}
                          >
                            <option value="">Seçim edin</option>
                            {COURSE_OPTIONS.map((item) => (
                              <option key={item.value} value={item.value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                          <span className="pp-field-icon" aria-hidden="true">
                            <FiFileText />
                          </span>
                          <FiChevronDown
                            className="pp-chevron"
                            size={16}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="pp-actions">
                  <CButton
                    type="submit"
                    disabled={savingProfile || !currentUser}
                    className="pp-submit"
                  >
                    <span className="pp-submit-content">
                      {savingProfile ? (
                        <CSpinner size="sm" />
                      ) : (
                        <FiSave size={17} />
                      )}
                      {savingProfile ? "Yadda saxlanılır..." : "Yadda saxla"}
                    </span>
                  </CButton>
                </div>
              </fieldset>
            </CForm>
          </CCardBody>
        </CCard>
        {/* Təhlükəsizlik */}
        <CCard className="pp-section pp-security">
          <CCardBody className="pp-section-body">
            <div className="pp-section-header">
              <div className="pp-section-icon">
                <FiLock size={19} />
              </div>
              <div className="pp-section-heading">
                <h3 className="pp-section-title">Təhlükəsizlik</h3>
                <p className="pp-section-description">
                  Hesabınızın şifrəsini burada dəyişə bilərsiniz.
                </p>
              </div>
            </div>
            <CForm className="pp-form" onSubmit={handleChangePassword}>
              <fieldset
                disabled={changingPassword || !currentUser}
                className="pp-fieldset"
              >
                <div className="pp-password-grid">
                  {[
                    {
                      id: "current-password",
                      label: "Cari şifrə",
                      value: currentPassword,
                      setter: setCurrentPassword,
                      autoComplete: "current-password",
                    },
                    {
                      id: "new-password",
                      label: "Yeni şifrə",
                      value: newPassword,
                      setter: setNewPassword,
                      autoComplete: "new-password",
                    },
                    {
                      id: "confirm-password",
                      label: "Yeni şifrəni təkrarla",
                      value: confirmPassword,
                      setter: setConfirmPassword,
                      autoComplete: "new-password",
                    },
                  ].map((field) => (
                    <div key={field.id} className="pp-field">
                      <label htmlFor={field.id} className={labelClass}>
                        {field.label}
                      </label>
                      <div className="pp-control">
                        <input
                          id={field.id}
                          type="password"
                          autoComplete={field.autoComplete}
                          value={field.value}
                          onChange={(event) => field.setter(event.target.value)}
                          minLength={
                            field.id === "current-password" ? undefined : 6
                          }
                          required
                          className={passwordInputClass}
                        />
                        <span className="pp-field-icon" aria-hidden="true">
                          <FiLock />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pp-actions">
                  <CButton
                    type="submit"
                    disabled={changingPassword || !currentUser}
                    className="pp-submit"
                  >
                    <span className="pp-submit-content">
                      {changingPassword ? (
                        <CSpinner size="sm" />
                      ) : (
                        <FiLock size={17} />
                      )}
                      {changingPassword ? "Dəyişdirilir..." : "Şifrəni dəyiş"}
                    </span>
                  </CButton>
                </div>
              </fieldset>
            </CForm>
          </CCardBody>
        </CCard>
      </div>
    </div>
  );
}

/*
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

*/
