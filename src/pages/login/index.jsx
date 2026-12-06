import { useEffect, useRef, useState } from "react";

import { useDispatch } from "react-redux";

import { Link, useNavigate } from "react-router-dom";

import { Helmet } from "react-helmet-async";

import {

  FiAlertCircle,

  FiArrowLeft,

  FiArrowRight,

  FiBookOpen,

  FiCheckCircle,

  FiEye,

  FiEyeOff,

  FiLoader,

  FiLock,

  FiMail,

} from "react-icons/fi";



import {

  login,

  requestPasswordResetOtp,

  verifyPasswordResetOtp,

  completePasswordReset,

} from "../../services/base.js";

import { loginSuccess } from "../../toolkit/slices/authSlice.js";



const PUBLIC_BASE = "/";

// Şəkil komponentin daxilindədir; ayrıca şəkil URL-i tələb olunmur.
const LOGIN_IMAGE_DATA = "/images/pages/login.png";



const LOGIN_STYLES = `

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



  .edu-login, .edu-login *, .edu-login *::before, .edu-login *::after {

    box-sizing: border-box;

  }

  .edu-login {

    position: relative;

    isolation: isolate;

    display: flex;

    align-items: center;

    justify-content: center;

    width: 100%;

    min-height: calc(100vh - 80px);

    min-height: calc(100svh - 80px);

    padding: 24px 28px 52px;

    background:

      radial-gradient(ellipse at 95% 0%, #dff3e8 0%, transparent 44%),

      radial-gradient(ellipse at 0% 100%, #e6f1e5 0%, transparent 46%),

      #f8faf6;

    color: #183e31;

    font-family: "Edu Inter", Inter, system-ui, -apple-system, sans-serif;

    -webkit-font-smoothing: antialiased;

  }

  .edu-login button, .edu-login input, .edu-login a {

    font-family: inherit;

    -webkit-tap-highlight-color: transparent;

  }

  .edu-login button { cursor: pointer; }

  .edu-login button:disabled { cursor: not-allowed; }

  .edu-login a { text-decoration: none; }

  .edu-login__card {

    position: relative;

    display: grid;

    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

    width: 100%;

    max-width: 1160px;

    overflow: hidden;

    border: 1px solid rgba(16, 90, 58, .08);

    border-radius: 30px;

    background: #fff;

    box-shadow: 0 24px 68px -30px rgba(17, 78, 52, .23), 0 2px 8px rgba(17, 78, 52, .025);

  }

  .edu-login__visual {

    position: relative;

    isolation: isolate;

    min-width: 0;

    min-height: 680px;

    overflow: hidden;

    background: #073c2f;

  }

  .edu-login__art {

    position: absolute;

    inset: 0;

    width: 100%;

    height: 100%;

    max-width: none;

    object-fit: cover;

    object-position: center 65%;

  }

  .edu-login__visual::after {

    position: absolute;

    z-index: 1;

    inset: 0;

    content: "";

    pointer-events: none;

    background: linear-gradient(180deg, rgba(1, 35, 25, .32), transparent 52%);

  }

  .edu-login__visual-copy {

    position: relative;

    z-index: 2;

    padding: 49px 42px;

  }

  .edu-login__visual-copy > div { width: 100%; }

  .edu-login__eyebrow {

    margin: 0 0 22px;

    color: #c0edca;

    font-size: 10px;

    font-weight: 600;

    line-height: 1.7;

    letter-spacing: .24em;

    text-transform: uppercase;

  }

  .edu-login__visual-title {

    margin: 0;

    color: #fafbef;

    font-size: clamp(30px, 3.2vw, 42px);

    font-weight: 400;

    line-height: 1.3;

    letter-spacing: -.055em;

  }

  .edu-login__visual-title em {

    display: block;

    margin-bottom: 4px;

    color: inherit;

    font-family: "Edu Cormorant", "Cormorant Garamond", Georgia, serif;

    font-size: clamp(58px, 5.7vw, 78px);

    font-style: italic;

    font-weight: 500;

    line-height: 1;

    letter-spacing: -.045em;

  }

  .edu-login__panel {

    display: flex;

    align-items: center;

    justify-content: center;

    min-width: 0;

    padding: 42px 48px;

    background: linear-gradient(145deg, #fff 48%, #fbfdf9 100%);

  }

  .edu-login__content { width: 100%; max-width: 424px; }

  .edu-login__back, .edu-login__text-button {

    display: inline-flex;

    align-items: center;

    justify-content: center;

    gap: 8px;

    padding: 0;

    border: 0;

    border-radius: 5px;

    background: transparent;

    color: #12814e;

    font-size: 13px;

    font-weight: 700;

    line-height: 1.7;

    transition: color .18s ease;

  }

  .edu-login__back { margin: 0 0 22px; color: #63746b; }

  .edu-login__text-button:hover, .edu-login__back:hover { color: #075c36; }

  .edu-login__back:disabled, .edu-login__text-button:disabled { color: #94a299; }

  .edu-login__intro { margin-bottom: 27px; }

  .edu-login__book-icon { display: block; margin: 0 0 18px; color: #168853; stroke-width: 1.45; }

  .edu-login__title {

    margin: 0;

    color: #111;

    font-size: clamp(34px, 3.25vw, 45px);

    font-weight: 800;

    line-height: 1.17;

    letter-spacing: -.045em;

    overflow-wrap: anywhere;

  }

  .edu-login__title-black { display: block; color: #111; }

  .edu-login__title-green { display: block; color: #16854e; }

  .edu-login__title--recovery { font-size: clamp(28px, 2.8vw, 37px); letter-spacing: -.035em; }

  .edu-login__description {

    margin: 13px 0 0;

    color: #76827f;

    font-size: 14px;

    font-weight: 400;

    line-height: 1.8;

  }

  .edu-login__fields { display: grid; gap: 20px; }

  .edu-login__label {

    display: block;

    margin: 0 0 9px;

    color: #243c32;

    font-size: 13px;

    font-weight: 700;

    line-height: 1.5;

  }

  .edu-login__field { position: relative; min-width: 0; }

  .edu-login .edu-login__input {

    display: block;

    width: 100%;

    height: 56px;

    margin: 0;

    padding: 0 15px 0 59px;

    border: 1px solid #dce5df;

    border-radius: 12px;

    outline: none;

    background: linear-gradient(135deg, #fff, #fbfcfa);

    color: #20392e;

    font-size: 16px;

    font-weight: 500;

    line-height: 1.5;

    box-shadow: 0 1px 2px rgba(25, 66, 41, .02);

    transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;

  }

  .edu-login .edu-login__input--password { padding-right: 46px; }

  .edu-login .edu-login__input::placeholder { color: #939ba8; font-weight: 400; opacity: 1; }

  .edu-login .edu-login__input:hover:not(:disabled) { border-color: #a9cbbb; }

  .edu-login .edu-login__input:focus {

    border-color: #23895b;

    background: #fff;

    box-shadow: 0 0 0 4px rgba(30, 134, 86, .09);

  }

  .edu-login .edu-login__input:disabled { cursor: not-allowed; background: #f5f7f4; color: #85908b; }

  .edu-login__field-icon {

    position: absolute;

    top: 50%;

    left: 8px;

    display: grid;

    width: 38px;

    height: 38px;

    transform: translateY(-50%);

    place-items: center;

    pointer-events: none;

    border-radius: 9px;

    background: #f0f6ee;

    color: #1c7752;

  }

  .edu-login__visibility {

    position: absolute;

    top: 6px;

    right: 4px;

    display: grid;

    width: 42px;

    height: 44px;

    padding: 0;

    place-items: center;

    border: 0;

    border-radius: 8px;

    background: transparent;

    color: #7a889a;

    transition: color .18s ease, background .18s ease;

  }

  .edu-login__visibility:hover { background: #eef6ef; color: #16854e; }

  .edu-login__visibility:disabled { opacity: .55; }

  .edu-login__forgot { display: flex; justify-content: flex-end; margin-top: 13px; }

  .edu-login__submit-wrap { margin-top: 28px; }

  .edu-login .edu-login__submit {

    display: flex;

    align-items: center;

    justify-content: center;

    gap: 14px;

    width: 100%;

    min-height: 57px;

    padding: 10px 20px;

    border: 1px solid rgba(255, 255, 255, .12);

    border-radius: 14px;

    background: linear-gradient(135deg, #1b9b65 0%, #118052 52%, #0d734a 100%);

    color: #fff;

    font-size: 15px;

    font-weight: 800;

    line-height: 1.5;

    box-shadow: inset 0 1px 1px rgba(255, 255, 255, .2), 0 9px 20px -10px rgba(15, 117, 70, .48);

    transition: transform .18s ease, box-shadow .18s ease, filter .18s ease;

  }

  .edu-login__submit:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.035); box-shadow: 0 12px 24px -12px rgba(15, 117, 70, .55); }

  .edu-login__submit:active:not(:disabled) { transform: translateY(0); }

  .edu-login__submit:disabled { opacity: .58; box-shadow: none; }

  .edu-login__submit-icon { display: grid; width: 33px; height: 33px; flex: 0 0 33px; place-items: center; border-radius: 50%; background: rgba(255, 255, 255, .09); }

  .edu-login__spinner { animation: edu-login-spin .8s linear infinite; }

  @keyframes edu-login-spin { to { transform: rotate(360deg); } }

  .edu-login button:focus-visible, .edu-login a:focus-visible { outline: 3px solid #279363; outline-offset: 4px; }

  .edu-login__footer { margin-top: 27px; padding-top: 23px; border-top: 1px solid #e1e8e2; }

  .edu-login__footer p { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 5px 7px; margin: 0; color: #7e8984; font-size: 12px; line-height: 1.8; }

  .edu-login__register { color: #12814e; font-weight: 800; }

  .edu-login__register:hover { color: #085d35; }

  .edu-login__register--disabled { color: #929e96; }

  .edu-login__notice { display: flex; align-items: flex-start; gap: 9px; margin-bottom: 21px; padding: 12px 14px; border: 1px solid #d9ebdf; border-radius: 11px; background: #f0f8ef; color: #286241; font-size: 13px; line-height: 1.7; overflow-wrap: anywhere; }

  .edu-login__notice svg { flex: 0 0 auto; margin-top: 3px; }

  .edu-login__notice--error { border-color: #f3dbd5; background: #fff5f2; color: #a33c2a; }

  .edu-login__hint { margin: 14px 0 0; color: #839087; font-size: 12px; line-height: 1.75; text-align: center; overflow-wrap: anywhere; }

  .edu-login__hint--error { color: #b13d2e; }

  .edu-login__email-summary { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 22px; padding: 12px 14px; border: 1px solid #e2ebe4; border-radius: 11px; background: #f6f9f4; }

  .edu-login__email-summary span { min-width: 0; color: #506757; font-size: 13px; overflow-wrap: anywhere; }

  .edu-login .edu-login__input--otp { padding: 0 12px; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: .32em; text-align: center; }

  .edu-login__center { margin-top: 19px; text-align: center; }

  @media (max-width: 1100px) and (min-width: 761px) {

    .edu-login__panel { padding: 36px 31px; }

    .edu-login__visual-copy { padding: 43px 30px; }

    .edu-login__visual-title { font-size: 33px; }

    .edu-login__visual-title em { font-size: 62px; }

    .edu-login__title { font-size: 36px; }

    .edu-login__title--recovery { font-size: 31px; }

    .edu-login__visual { min-height: 646px; }

  }

  @media (max-width: 760px) {

    .edu-login { align-items: flex-start; min-height: calc(100svh - 72px); padding: 12px 18px 40px; }

    .edu-login__card { grid-template-columns: minmax(0, 1fr); max-width: 480px; border-radius: 24px; }

    .edu-login__visual { min-height: 0; height: 214px; }

    .edu-login__art { right: 0; left: auto; width: 66%; object-position: center 75%; -webkit-mask-image: linear-gradient(90deg, transparent, #000 20%); mask-image: linear-gradient(90deg, transparent, #000 20%); }

    .edu-login__visual::after { background: linear-gradient(90deg, #073c2f 0%, rgba(7, 60, 47, .95) 26%, rgba(7, 60, 47, .26) 59%, transparent 82%); }

    .edu-login__visual-copy { display: flex; height: 100%; align-items: center; padding: 24px; }

    .edu-login__eyebrow { display: none; }

    .edu-login__visual-title { position: relative; max-width: 78%; font-size: clamp(21px, 5.8vw, 28px); line-height: 1.3; letter-spacing: -.05em; }

    .edu-login__visual-title em { margin-bottom: 7px; font-size: clamp(40px, 10.3vw, 51px); letter-spacing: -.06em; }

    .edu-login__panel { position: relative; z-index: 3; margin-top: -15px; padding: 29px 27px 27px; border-radius: 23px 23px 0 0; }

    .edu-login__book-icon { width: 28px; height: 28px; margin-bottom: 15px; }

    .edu-login__title { font-size: 34px; line-height: 1.18; }

    .edu-login__title--recovery { font-size: 28px; }

    .edu-login__description { margin-top: 10px; font-size: 13px; line-height: 1.8; }

    .edu-login__intro { margin-bottom: 25px; }

    .edu-login__fields { gap: 20px; }

    .edu-login .edu-login__input { height: 54px; }

    .edu-login__visibility { top: 5px; }

    .edu-login__submit-wrap { margin-top: 25px; }

    .edu-login__footer { margin-top: 25px; padding-top: 20px; }

    .edu-login__footer p { font-size: 12px; }

    .edu-login--recovery .edu-login__visual { height: 172px; }

  }

  @media (max-width: 360px) {

    .edu-login { padding-inline: 12px; }

    .edu-login__panel { padding: 25px 20px; }

    .edu-login__visual-copy { padding-inline: 20px; }

    .edu-login__title { font-size: 31px; }

    .edu-login__title--recovery { font-size: 26px; }

    .edu-login__visual-title { font-size: 22px; }

    .edu-login__visual-title em { font-size: 40px; }

    .edu-login .edu-login__input { padding-left: 49px; }

    .edu-login .edu-login__input--password { padding-right: 42px; }

    .edu-login__field-icon { left: 6px; width: 32px; height: 34px; }

    .edu-login .edu-login__input--otp { padding-inline: 12px; }

  }

  @media (prefers-reduced-motion: reduce) {

    .edu-login *, .edu-login *::before, .edu-login *::after { animation: none !important; transition: none !important; }

  }

`;



const secondsUntil = (date, now) => {

  const timestamp = Date.parse(date);

  return Number.isFinite(timestamp)

    ? Math.max(0, Math.ceil((timestamp - now) / 1000))

    : 0;

};



const formatTime = (seconds) =>

  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;



function EmailField({

  id,

  value,

  onChange,

  disabled,

  autoComplete,

  maxLength,

}) {

  return (

    <div>

      <label htmlFor={id} className="edu-login__label">

        E-mail

      </label>

      <div className="edu-login__field">

        <input

          id={id}

          name="email"

          type="email"

          autoComplete={autoComplete}

          placeholder="example@mail.com"

          value={value}

          onChange={onChange}

          maxLength={maxLength}

          required

          disabled={disabled}

          className="edu-login__input"

        />

        <span className="edu-login__field-icon" aria-hidden="true">

          <FiMail size={19} />

        </span>

      </div>

    </div>

  );

}



function PasswordField({

  id,

  label,

  value,

  onChange,

  placeholder,

  autoComplete,

  disabled,

  minLength,

}) {

  const [visible, setVisible] = useState(false);

  return (

    <div>

      <label htmlFor={id} className="edu-login__label">

        {label}

      </label>

      <div className="edu-login__field">

        <input

          id={id}

          name={id}

          type={visible ? "text" : "password"}

          value={value}

          onChange={onChange}

          placeholder={placeholder}

          autoComplete={autoComplete}

          minLength={minLength}

          required

          disabled={disabled}

          className="edu-login__input edu-login__input--password"

        />

        <span className="edu-login__field-icon" aria-hidden="true">

          <FiLock size={19} />

        </span>

        <button

          type="button"

          onClick={() => setVisible((previous) => !previous)}

          disabled={disabled}

          aria-label={visible ? "Şifrəni gizlət" : "Şifrəni göstər"}

          aria-pressed={visible}

          aria-controls={id}

          className="edu-login__visibility"

        >

          {visible ? (

            <FiEyeOff size={19} aria-hidden="true" />

          ) : (

            <FiEye size={19} aria-hidden="true" />

          )}

        </button>

      </div>

    </div>

  );

}



function SubmitButton({ busy, disabled, children, loadingText }) {

  return (

    <button

      type="submit"

      disabled={busy || disabled}

      aria-busy={busy}

      className="edu-login__submit"

    >

      {busy ? loadingText : children}

      <span className="edu-login__submit-icon" aria-hidden="true">

        {busy ? (

          <FiLoader size={18} className="edu-login__spinner" />

        ) : (

          <FiArrowRight size={19} />

        )}

      </span>

    </button>

  );

}



export default function Login() {

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [step, setStep] = useState("login");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [code, setCode] = useState("");

  const [challengeId, setChallengeId] = useState("");

  const [expiresAt, setExpiresAt] = useState("");

  const [resendAt, setResendAt] = useState("");

  const [resetToken, setResetToken] = useState("");

  const [resetExpiresAt, setResetExpiresAt] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [now, setNow] = useState(Date.now());

  const busyRef = useRef(false);

  const mountedRef = useRef(true);

  useEffect(() => {

    mountedRef.current = true;

    return () => {

      mountedRef.current = false;

    };

  }, []);

  useEffect(() => {

    if (step === "login") {

      return;

    }

    setNow(Date.now());

    const interval = window.setInterval(() => {

      setNow(Date.now());

    }, 1000);

    return () => {

      window.clearInterval(interval);

    };

  }, [step]);

  const otpRemaining = secondsUntil(expiresAt, now);

  const resendRemaining = secondsUntil(resendAt, now);

  const resetRemaining = secondsUntil(resetExpiresAt, now);

  const clearReset = () => {

    setCode("");

    setChallengeId("");

    setExpiresAt("");

    setResendAt("");

    setResetToken("");

    setResetExpiresAt("");

    setNewPassword("");

    setConfirmPassword("");

  };

  const goToLogin = () => {

    if (busyRef.current) {

      return;

    }

    clearReset();

    setPassword("");

    setError("");

    setMessage("");

    setStep("login");

  };

  const openRecovery = () => {

    if (busyRef.current) {

      return;

    }

    clearReset();

    setPassword("");

    setError("");

    setMessage("");

    setStep("email");

  };

  const changeRecoveryEmail = () => {

    if (busyRef.current) {

      return;

    }

    clearReset();

    setError("");

    setMessage("");

    setStep("email");

  };

  const run = async (action) => {

    if (busyRef.current) {

      return;

    }

    busyRef.current = true;

    setBusy(true);

    setError("");

    try {

      await action();

    } catch (requestError) {

      if (!mountedRef.current) {

        return;

      }

      setError(

        requestError.response?.data?.message ||

        "Sorğu yerinə yetirilə bilmədi. Yenidən yoxlayın.",

      );

    } finally {

      busyRef.current = false;

      if (mountedRef.current) {

        setBusy(false);

      }

    }

  };

  const handleLogin = (event) => {

    event.preventDefault();

    run(async () => {

      const data = await login({

        email: email.trim().toLowerCase(),

        password,

      });

      if (!mountedRef.current) {

        return;

      }

      localStorage.setItem("token", data.token);

      dispatch(

        loginSuccess({

          token: data.token,

          user: data.user,

        }),

      );

      const destination =

        data.user.role === "admin"

          ? "/admin"

          : data.user.role === "student"

            ? "/student"

            : "/";

      navigate(destination, {

        replace: true,

      });

    });

  };

  const sendCode = () => {

    run(async () => {

      const normalizedEmail = email.trim().toLowerCase();

      try {

        const data = await requestPasswordResetOtp(normalizedEmail);

        if (!mountedRef.current) {

          return;

        }

        setEmail(normalizedEmail);

        setChallengeId(data.challengeId);

        setExpiresAt(data.expiresAt);

        setResendAt(data.resendAt);

        setCode("");

        setResetToken("");

        setResetExpiresAt("");

        setNow(Date.now());

        setMessage(

          data.message || "Bu email ilə hesab varsa, təsdiq kodu göndərildi.",

        );

        setStep("otp");

      } catch (requestError) {

        if (!mountedRef.current) {

          return;

        }

        const retryAfter = Number(requestError.response?.data?.retryAfter);

        if (

          requestError.response?.status === 429 &&

          Number.isFinite(retryAfter) &&

          retryAfter > 0

        ) {

          setResendAt(new Date(Date.now() + retryAfter * 1000).toISOString());

          setNow(Date.now());

        }

        throw requestError;

      }

    });

  };

  const handleRequestCode = (event) => {

    event.preventDefault();

    if (resendRemaining > 0) {

      return;

    }

    sendCode();

  };

  const handleVerifyCode = (event) => {

    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {

      setError("6 rəqəmli təsdiq kodunu daxil edin.");

      return;

    }

    if (secondsUntil(expiresAt, Date.now()) === 0) {

      setError("Kodun vaxtı bitib. Yeni kod alın.");

      return;

    }

    run(async () => {

      const data = await verifyPasswordResetOtp({

        email,

        challengeId,

        code,

      });

      if (!mountedRef.current) {

        return;

      }

      setResetToken(data.resetToken);

      setResetExpiresAt(data.resetExpiresAt);

      setCode("");

      setMessage("");

      setNow(Date.now());

      setStep("reset");

    });

  };

  const handleResetPassword = (event) => {

    event.preventDefault();

    if (

      newPassword.length < 6 ||

      new TextEncoder().encode(newPassword).length > 72

    ) {

      setError("Şifrə minimum 6 simvol, maksimum 72 bayt olmalıdır.");

      return;

    }

    if (newPassword !== confirmPassword) {

      setError("Yeni şifrələr uyğun gəlmir.");

      return;

    }

    if (secondsUntil(resetExpiresAt, Date.now()) === 0) {

      setError("Bərpa icazəsinin vaxtı bitib. Yeni kod alın.");

      return;

    }

    run(async () => {

      try {

        const data = await completePasswordReset({

          email,

          resetToken,

          newPassword,

          confirmPassword,

        });

        if (!mountedRef.current) {

          return;

        }

        clearReset();

        setPassword("");

        setMessage(

          data.message || "Şifrəniz yeniləndi. Yeni şifrə ilə daxil olun.",

        );

        setStep("login");

      } catch (requestError) {

        if (!mountedRef.current) {

          return;

        }

        if (requestError.response?.status === 403) {

          clearReset();

          setMessage("");

          setStep("email");

        }

        throw requestError;

      }

    });

  };

  const titles = {

    login: "Hesabınıza daxil olun",

    email: "Şifrənizi unutmusunuz?",

    otp: "Təsdiq kodunu daxil edin",

    reset: "Yeni şifrə yaradın",

  };

  const descriptions = {

    login: "Öyrənməyə qaldığınız yerdən davam edin.",

    email: "Şifrənizi yeniləmək üçün hesabınızın email ünvanını daxil edin.",

    otp: "Emailinizə gələn 6 rəqəmli kodla davam edin.",

    reset: "Hesabınız üçün yeni şifrə təyin edin.",

  };



  return (

    <main

      className={`edu-login${step !== "login" ? " edu-login--recovery" : ""}`}

    >

      <Helmet>

        <title>{step === "login" ? "Giriş" : "Şifrə bərpası"}</title>

      </Helmet>

      <style>{LOGIN_STYLES}</style>



      <section

        className="edu-login__card"

        aria-labelledby="login-title"

        aria-busy={busy}

      >

        <aside

          className="edu-login__visual"

          aria-label="Gələcəyinə bir addım yaxın"

        >

          <img

            src={LOGIN_IMAGE_DATA}

            alt=""

            className="edu-login__art"

            width="1122"

            height="1402"

            decoding="async"

          />

          <div className="edu-login__visual-copy">

            <div>

              <p className="edu-login__eyebrow">Sənin öyrənmə məkanın</p>

              <h2 className="edu-login__visual-title">

                <em>Gələcəyinə</em>bir addım yaxın.

              </h2>

            </div>

          </div>

        </aside>



        <div className="edu-login__panel">

          <div className="edu-login__content">

            {step !== "login" && (

              <button

                type="button"

                onClick={goToLogin}

                disabled={busy}

                className="edu-login__back"

              >

                <FiArrowLeft size={16} aria-hidden="true" /> Girişə qayıt

              </button>

            )}



            <header className="edu-login__intro">

              <FiBookOpen

                size={33}

                className="edu-login__book-icon"

                aria-hidden="true"

              />

              <h1

                id="login-title"

                className={`edu-login__title${step !== "login" ? " edu-login__title--recovery" : ""}`}

              >

                {step === "login" ? (

                  <>

                    <span className="edu-login__title-black">Hesabınıza</span>{" "}

                    <span className="edu-login__title-green">daxil olun</span>

                  </>

                ) : (

                  titles[step]

                )}

              </h1>

              <p className="edu-login__description">{descriptions[step]}</p>

            </header>



            {message && (

              <div role="status" className="edu-login__notice">

                <FiCheckCircle size={17} aria-hidden="true" />

                <span>{message}</span>

              </div>

            )}

            {error && (

              <div

                role="alert"

                className="edu-login__notice edu-login__notice--error"

              >

                <FiAlertCircle size={17} aria-hidden="true" />

                <span>{error}</span>

              </div>

            )}



            {step === "login" && (

              <form onSubmit={handleLogin}>

                <div className="edu-login__fields">

                  <EmailField

                    id="login-email"

                    autoComplete="username"

                    value={email}

                    onChange={(event) => setEmail(event.target.value)}

                    disabled={busy}

                  />

                  <PasswordField

                    id="login-password"

                    label="Şifrə"

                    placeholder="Şifrənizi daxil edin"

                    autoComplete="current-password"

                    value={password}

                    onChange={(event) => setPassword(event.target.value)}

                    disabled={busy}

                  />

                </div>

                <div className="edu-login__forgot">

                  <button

                    type="button"

                    onClick={openRecovery}

                    disabled={busy}

                    className="edu-login__text-button"

                  >

                    Şifrəni unutmusunuz?

                  </button>

                </div>

                <div className="edu-login__submit-wrap">

                  <SubmitButton busy={busy} loadingText="Giriş edilir...">

                    Daxil ol

                  </SubmitButton>

                </div>

              </form>

            )}



            {step === "email" && (

              <form onSubmit={handleRequestCode}>

                <EmailField

                  id="recovery-email"

                  autoComplete="email"

                  maxLength={254}

                  value={email}

                  onChange={(event) => setEmail(event.target.value)}

                  disabled={busy}

                />

                <div className="edu-login__submit-wrap">

                  <SubmitButton

                    busy={busy}

                    disabled={resendRemaining > 0}

                    loadingText="Sorğu göndərilir..."

                  >

                    {resendRemaining > 0

                      ? `${resendRemaining} saniyə gözləyin`

                      : "Təsdiq kodu göndər"}

                  </SubmitButton>

                </div>

                <p className="edu-login__hint">

                  Təsdiq kodu 5 dəqiqə etibarlı olacaq.

                </p>

              </form>

            )}



            {step === "otp" && (

              <form onSubmit={handleVerifyCode}>

                <div className="edu-login__email-summary">

                  <span>{email}</span>

                  <button

                    type="button"

                    onClick={changeRecoveryEmail}

                    disabled={busy}

                    className="edu-login__text-button"

                  >

                    Dəyiş

                  </button>

                </div>

                <label htmlFor="recovery-code" className="edu-login__label">

                  Təsdiq kodu

                </label>

                <input

                  id="recovery-code"

                  name="code"

                  type="text"

                  inputMode="numeric"

                  autoComplete="one-time-code"

                  placeholder="000000"

                  pattern="[0-9]{6}"

                  maxLength={6}

                  value={code}

                  onChange={(event) =>

                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))

                  }

                  required

                  disabled={busy}

                  aria-describedby="otp-expiry"

                  className="edu-login__input edu-login__input--otp"

                />

                <p

                  id="otp-expiry"

                  className={`edu-login__hint${otpRemaining === 0 ? " edu-login__hint--error" : ""}`}

                >

                  {otpRemaining > 0

                    ? `Kodun bitməsinə ${formatTime(otpRemaining)} qalıb`

                    : "Kodun vaxtı bitib. Yeni kod alın."}

                </p>

                <div className="edu-login__submit-wrap">

                  <SubmitButton

                    busy={busy}

                    disabled={code.length !== 6 || otpRemaining === 0}

                    loadingText="Kod yoxlanılır..."

                  >

                    Kodu təsdiqlə

                  </SubmitButton>

                </div>

                <div className="edu-login__center">

                  <button

                    type="button"

                    onClick={sendCode}

                    disabled={busy || resendRemaining > 0}

                    className="edu-login__text-button"

                  >

                    {resendRemaining > 0

                      ? `Yenidən göndər · ${resendRemaining} san`

                      : "Kodu yenidən göndər"}

                  </button>

                </div>

                <p className="edu-login__hint">

                  Məktub gəlməyibsə, Spam qovluğunu yoxlayın. Məktubumuzu orada

                  tapsanız, “Spam deyil” seçin.

                </p>

              </form>

            )}



            {step === "reset" && (

              <form onSubmit={handleResetPassword}>

                <div className="edu-login__fields">

                  <PasswordField

                    id="new-password"

                    label="Yeni şifrə"

                    placeholder="Minimum 6 simvol"

                    autoComplete="new-password"

                    minLength={6}

                    value={newPassword}

                    onChange={(event) => setNewPassword(event.target.value)}

                    disabled={busy}

                  />

                  <PasswordField

                    id="confirm-password"

                    label="Yeni şifrəni təkrarla"

                    placeholder="Şifrənizi yenidən daxil edin"

                    autoComplete="new-password"

                    minLength={6}

                    value={confirmPassword}

                    onChange={(event) => setConfirmPassword(event.target.value)}

                    disabled={busy}

                  />

                </div>

                {resetRemaining === 0 && (

                  <p

                    role="status"

                    className="edu-login__hint edu-login__hint--error"

                  >

                    Bərpa icazəsinin vaxtı bitib. Davam etmək üçün yeni kod

                    alın.

                  </p>

                )}

                <div className="edu-login__submit-wrap">

                  <SubmitButton

                    busy={busy}

                    disabled={resetRemaining === 0}

                    loadingText="Şifrə yenilənir..."

                  >

                    Şifrəni yenilə

                  </SubmitButton>

                </div>

                {resetRemaining === 0 && (

                  <div className="edu-login__center">

                    <button

                      type="button"

                      onClick={openRecovery}

                      disabled={busy}

                      className="edu-login__text-button"

                    >

                      Yeni kod al

                    </button>

                  </div>

                )}

              </form>

            )}



            {step === "login" && (

              <footer className="edu-login__footer">

                <p>

                  <span>Hesabınız yoxdur?</span>

                  {busy ? (

                    <span className="edu-login__register edu-login__register--disabled">

                      Qeydiyyatdan keçin

                    </span>

                  ) : (

                    <Link to="/register" className="edu-login__register">

                      Qeydiyyatdan keçin

                    </Link>

                  )}

                </p>

              </footer>

            )}

          </div>

        </div>

      </section>

    </main>

  );

}
