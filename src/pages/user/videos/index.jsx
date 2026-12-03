import React, { useEffect, useId, useMemo, useRef, useState } from "react";

import { useSelector } from "react-redux";

import {
  getAdminVideos,
  getPublicVideos,
  getStudentVideos,
  getVideoEngagement,
  setVideoLike,
  getVideoComments,
  addVideoComment,
  editVideoComment,
  deleteVideoComment,
} from "../../../services/base";

import { Helmet } from "react-helmet-async";

import {
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiLock,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiChevronDown,
  FiThumbsUp,
  FiMessageCircle,
  FiSend,
  FiX,
  FiLoader,
  FiEdit3,
  FiTrash2,
  FiCheck,
  FiCornerUpLeft,
} from "react-icons/fi";

import { useNavigate } from "react-router-dom";

const PAGE_LIMIT = 6;

const EMPTY_STATS = {
  likedByMe: false,
  likesCount: 0,
  commentsCount: 0,
};

const getErrorMessage = (error) =>
  error.response?.data?.message || "Əməliyyat yerinə yetirilə bilmədi.";

const iconButtonClass = `
    inline-flex h-10 w-10 shrink-0
    items-center justify-center
    rounded-xl border-0 bg-transparent
    text-slate-400
    transition-colors duration-200
    hover:bg-blue-50 hover:text-blue-500
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-blue-200
    disabled:cursor-not-allowed disabled:opacity-40
`;

const textareaClass = `
    block w-full min-h-[80px]
    resize-y rounded-2xl
    border border-slate-200/70
    bg-slate-50/70
    px-3.5 py-3
    text-base leading-6 text-slate-700 sm:text-sm
    placeholder:text-slate-400
    outline-none
    transition-colors duration-200
    focus:border-blue-200 focus:bg-white
    focus:ring-2 focus:ring-blue-50
    disabled:opacity-60
`;

const submitButtonClass = `
    inline-flex min-h-10
    items-center justify-center gap-2
    rounded-xl border-0
    bg-blue-50 px-3.5 py-2
    text-xs font-semibold text-blue-600
    transition-colors duration-200
    hover:bg-blue-100
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-blue-200
    disabled:cursor-not-allowed disabled:opacity-40
`;

const cancelButtonClass = `
    inline-flex min-h-10
    items-center justify-center
    rounded-xl border-0 bg-transparent
    px-3 py-2 text-xs font-medium text-slate-400
    transition-colors duration-200
    hover:bg-slate-50 hover:text-slate-600
    disabled:cursor-not-allowed disabled:opacity-40
`;

const VIDEOS_STYLES = `
/* Scoped page styles: app header and sidebar keep their existing design. */
.videos-page {
  --videos-ink: #152420;
  --videos-muted: #687872;
  --videos-border: #dde9e4;
  --videos-green: #087c61;
  --videos-mint: #e5f7ef;
  container-type: inline-size;
  width: 100%;
  min-width: 0;
  min-height: 100vh;
  color: var(--videos-ink);
  background: linear-gradient(160deg, #f4fcf8 0%, #f8fbfa 60%, #ffffff 100%);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.videos-page *, .videos-page *::before, .videos-page *::after { box-sizing: border-box; }
.videos-page h1, .videos-page h2, .videos-page h3, .videos-page h4, .videos-page p { margin: 0; }
.videos-page button, .videos-page input, .videos-page select, .videos-page textarea { font-family: inherit; }
.videos-page button { cursor: pointer; }
.videos-page button:disabled { cursor: not-allowed; }
.videos-page .videos-button:disabled, .videos-page .videos-pagination button:disabled { opacity: .42; }
.videos-page button, .videos-page a, .videos-page input, .videos-page select { -webkit-tap-highlight-color: transparent; }
.videos-page button:focus-visible, .videos-page a:focus-visible, .videos-page input:focus-visible, .videos-page select:focus-visible, .videos-page textarea:focus-visible { outline: 3px solid #65c4a2; outline-offset: 3px; }
.videos-page svg { flex-shrink: 0; }
.videos-page .videos-container { max-width: 1160px; margin: 0 auto; padding: 22px 16px 40px; }
.videos-page .videos-heading-row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.videos-page .videos-heading-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; color: var(--videos-green); background: var(--videos-mint); }
.videos-page h1 { font-size: 24px; font-weight: 750; letter-spacing: -.8px; line-height: 1.2; }
.videos-page .videos-count { padding: 6px 10px; border-radius: 20px; color: #205949; background: #e5f7ef; font-size: 12px; font-weight: 600; white-space: nowrap; }
.videos-page .videos-toolbar { display: flex; align-items: stretch; gap: 10px; margin-bottom: 16px; }
.videos-page .videos-search { display: flex; align-items: center; flex: 1; min-width: 0; position: relative; }
.videos-page .videos-search > svg { position: absolute; left: 14px; color: #7b8b84; pointer-events: none; }
.videos-page .videos-search input { appearance: none; width: 100%; min-width: 0; height: 44px; border: 1px solid #d8e4de; border-radius: 12px; padding: 0 12px 0 42px; background: #fff; color: var(--videos-ink); font-size: 14px; }
.videos-page .videos-search input::placeholder { color: #819088; opacity: 1; }
.videos-page .videos-search input:focus { border-color: #65b79a; }
.videos-page .videos-button { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border: 1px solid #d8e4de; border-radius: 12px; background: #fff; color: #33483e; font-size: 13px; line-height: 20px; font-weight: 600; transition: background-color .16s ease, border-color .16s ease; }
.videos-page .videos-filter-toggle { flex-shrink: 0; }
.videos-page .videos-filter-toggle.is-open { background: var(--videos-mint); border-color: #bce2d2; color: var(--videos-green); }
.videos-page .videos-chevron { transition: transform .2s ease; }
.videos-page .is-open .videos-chevron { transform: rotate(180deg); }
.videos-page .videos-filter-indicator { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; color: #fff; background: var(--videos-green); font-size: 10px; }
.videos-page .videos-filters { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin-bottom: 16px; padding: 16px; border: 1px solid var(--videos-border); border-radius: 14px; background: #fff; }
.videos-page .videos-field { min-width: 0; }
.videos-page .videos-field label { display: block; margin-bottom: 6px; color: #5d7066; font-size: 12px; font-weight: 600; }
.videos-page .videos-field select { width: 100%; min-width: 0; height: 44px; border: 1px solid var(--videos-border); border-radius: 10px; background: #fff; color: #33483e; padding: 0 10px; font-size: 14px; }
.videos-page .videos-clear { grid-column: 1 / -1; }
.videos-page .videos-result-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: -2px 0 12px; font-size: 12px; }
.videos-page .videos-result-row p { color: var(--videos-muted); }
.videos-page .videos-result-row button { min-height: 36px; padding: 4px 8px; border: 0; border-radius: 8px; background: transparent; color: var(--videos-green); font-size: inherit; font-weight: 600; }
.videos-page .videos-grid { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: 14px; }
.videos-page .videos-pagination { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: 22px; }
.videos-page .videos-pagination button { display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: 40px; padding: 8px 12px; border: 1px solid var(--videos-border); border-radius: 11px; background: #fff; color: #5e7066; font-size: 13px; font-weight: 600; transition: background-color .18s ease, color .18s ease; }
.videos-page .videos-pagination button[aria-current="page"] { border-color: var(--videos-green); background: var(--videos-green); color: #fff; }
.videos-page .videos-state { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 38px 18px; border: 1px solid var(--videos-border); border-radius: 16px; background: #fff; text-align: center; }
.videos-page .videos-state-icon { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 15px; background: var(--videos-mint); color: var(--videos-green); }
.videos-page .videos-state h2 { font-size: 19px; line-height: 1.4; font-weight: 650; }
.videos-page .videos-state p { max-width: 430px; color: var(--videos-muted); font-size: 14px; line-height: 1.7; overflow-wrap: anywhere; }
.videos-page .videos-state .videos-button { margin-top: 4px; }
.videos-page .videos-button-primary { border-color: var(--videos-green); background: var(--videos-green); color: #fff; }
.videos-page .videos-state-error .videos-state-icon { background: #fff0ee; color: #ba4d43; }
@keyframes videos-page-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
.videos-page .videos-skeleton { overflow: hidden; border: 1px solid var(--videos-border); border-radius: 16px; background: #fff; }
.videos-page .videos-skeleton-toolbar, .videos-page .videos-skeleton-cover, .videos-page .videos-skeleton-line, .videos-page .videos-skeleton-actions span { animation: videos-page-pulse 2s cubic-bezier(.4, 0, .6, 1) infinite; background: #e8f1ed; }
.videos-page .videos-skeleton-toolbar { height: 44px; margin-bottom: 16px; border-radius: 12px; }
.videos-page .videos-skeleton-cover { aspect-ratio: 16 / 9; }
.videos-page .videos-skeleton-content { padding: 14px; }
.videos-page .videos-skeleton-line { width: 90%; height: 16px; margin-bottom: 12px; border-radius: 5px; }
.videos-page .videos-skeleton-short { width: 60%; }
.videos-page .videos-skeleton-actions { display: flex; gap: 10px; padding-top: 10px; border-top: 1px solid #edf4f0; }
.videos-page .videos-skeleton-actions span { width: 70px; height: 28px; border-radius: 8px; }
.videos-page .videos-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (hover: hover) {
  .videos-page .videos-button:hover:not(:disabled), .videos-page .videos-pagination button:hover:not(:disabled):not([aria-current="page"]) { background: #edf8f2; border-color: #b8d9c9; }
  .videos-page .videos-button-primary:hover:not(:disabled) { background: #06654f; border-color: #06654f; }
  .videos-page .videos-result-row button:hover { background: #e5f7ef; }
}
@container (max-width: 539px) {
  .videos-page .videos-search input, .videos-page .videos-field select { font-size: 16px; }
}
@container (max-width: 359px) {
  .videos-page .videos-container { padding: 18px 12px 32px; }
  .videos-page h1 { font-size: 22px; }
  .videos-page .videos-heading-row { gap: 8px; }
  .videos-page .videos-heading-icon { width: 36px; height: 36px; }
  .videos-page .videos-filter-toggle { gap: 5px; padding-inline: 10px; }
  .videos-page .videos-search input { padding-left: 34px; padding-right: 8px; }
  .videos-page .videos-search > svg { left: 10px; width: 17px; }
}
@container (min-width: 540px) {
  .videos-page .videos-container { padding: 26px 22px 44px; }
  .videos-page h1 { font-size: 26px; }
  .videos-page .videos-heading-row { gap: 12px; }
  .videos-page .videos-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .videos-page .videos-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 860px) {
  .videos-page .videos-container { padding: 28px 28px 48px; }
  .videos-page .videos-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .videos-page .videos-filters { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .videos-page .videos-button, .videos-page .videos-pagination button, .videos-page .videos-chevron { transition: none; }
  .videos-page .videos-skeleton-toolbar, .videos-page .videos-skeleton-cover, .videos-page .videos-skeleton-line, .videos-page .videos-skeleton-actions span { animation: none; }
}

/* Full-width thumbnails stay above text at every screen size. */
.videos-page .videos-card-shell { min-width: 0; align-self: start; }
.videos-page .videos-card { min-width: 0; overflow: hidden; border: 1px solid var(--videos-border, #dde9e4); border-radius: 16px; background: #fff; box-shadow: 0 3px 14px rgba(23, 75, 52, .025); transition: transform .7s ease-out, opacity .7s ease-out, border-color .2s ease, box-shadow .2s ease; }
.videos-page .videos-card.is-visible { opacity: 1; transform: translateY(0); }
.videos-page .videos-card.is-hidden-down { opacity: 0; transform: translateY(48px); }
.videos-page .videos-card.is-hidden-up { opacity: 0; transform: translateY(-48px); }
.videos-page .videos-card:focus-within { opacity: 1; transform: translateY(0); }
.videos-page .videos-card-open { display: block; width: 100%; min-width: 0; border: 0; border-radius: 0; padding: 0; background: transparent; color: inherit; text-align: left; }
.videos-page .videos-card-open:focus-visible { outline: 3px solid #65c4a2; outline-offset: -3px; }
.videos-page .videos-cover { position: relative; width: 100%; overflow: hidden; background: #edf4f1; }
.videos-page .videos-cover-image { display: block; width: 100%; max-width: 100%; height: auto; transition: transform .5s ease-out; }
.videos-page .videos-cover-placeholder { display: flex; align-items: center; justify-content: center; aspect-ratio: 16 / 9; color: #6d8a7e; font-size: 13px; }
.videos-page .videos-cover-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to top, rgba(0, 0, 0, .4), transparent 65%); }
.videos-page .videos-play-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.videos-page .videos-play-icon { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: rgba(255, 255, 255, .95); color: #152420; box-shadow: 0 10px 24px rgba(4, 38, 26, .16); transition: transform .3s ease, background-color .3s ease, color .3s ease; }
.videos-page .videos-play-icon svg { margin-left: 3px; }
.videos-page .videos-private-badge { position: absolute; top: 12px; right: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 8px; background: rgba(15, 35, 27, .86); color: #fff; font-size: 12px; font-weight: 500; line-height: 18px; }
.videos-page .videos-card-content { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 14px; }
.videos-page .videos-card-title { min-width: 0; overflow: hidden; container-type: inline-size; color: var(--videos-ink, #152420); font-size: 16px; font-weight: 700; line-height: 1.45; letter-spacing: -.2px; overflow-wrap: anywhere; }
.videos-page .videos-card-title > span { display: block; }
.videos-page .videos-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.videos-page .videos-tags:empty { display: none; }
.videos-page .videos-tag { max-width: 100%; padding: 5px 8px; border-radius: 7px; background: #f1f4f3; color: #64716b; font-size: 12px; line-height: 1.4; font-weight: 500; overflow-wrap: anywhere; }
.videos-page .videos-tag-subject { background: var(--videos-mint, #e5f7ef); color: #0c7156; font-weight: 600; }
.videos-page .videos-engagement { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0 14px; padding: 4px 0 7px; border-top: 1px solid #edf2ef; }
.videos-page .videos-engagement-button { min-height: 44px; padding-inline: 10px; }
.videos-page .videos-engagement-button[aria-pressed="true"], .videos-page .videos-engagement-button[aria-expanded="true"] { background: var(--videos-mint, #e5f7ef); color: var(--videos-green, #087c61); }
.videos-page .videos-comments { min-width: 0; border-color: #edf2ef; }
.videos-page .videos-comments textarea { max-width: 100%; }
@keyframes videos-card-marquee { 0%, 15% { transform: translateX(0); } 85%, 100% { transform: translateX(calc(100cqw - 100%)); } }
@media (hover: hover) {
  .videos-page .videos-card:hover { border-color: #bddfce; box-shadow: 0 10px 25px rgba(23, 75, 52, .08); }
  .videos-page .videos-card-open:hover .videos-cover-image { transform: scale(1.05); }
  .videos-page .videos-card-open:hover .videos-play-icon { transform: scale(1.05); background: #ff0000; color: #fff; }
  .videos-page .videos-card-title > span { width: max-content; min-width: 100%; white-space: nowrap; }
  .videos-page .videos-card-title:hover > span { animation: videos-card-marquee 6s linear infinite alternate; }
}
@media (prefers-reduced-motion: reduce) {
  .videos-page .videos-card, .videos-page .videos-cover-image, .videos-page .videos-play-icon { transition: none !important; }
  .videos-page .videos-card.is-visible, .videos-page .videos-card.is-hidden-down, .videos-page .videos-card.is-hidden-up { opacity: 1; transform: none !important; }
  .videos-page .videos-card-open:hover .videos-cover-image, .videos-page .videos-card-open:hover .videos-play-icon { transform: none; }
  .videos-page .videos-card-title > span { width: auto; white-space: normal; animation: none !important; }
}
`;

function AnimatedVideoCard({ video, videoId, onClick }) {
  const navigate = useNavigate();

  const cardRef = useRef(null);
  const likeIconRef = useRef(null);
  const commentButtonRef = useRef(null);
  const editorRef = useRef(null);
  const replyInputRef = useRef(null);

  const requestVersionRef = useRef(0);
  const likeBusyRef = useRef(false);
  const commentBusyRef = useRef(false);
  const lastScrollY = useRef(0);

  const [isVisible, setIsVisible] = useState(false);
  const [scrollDirection, setScrollDirection] = useState("down");

  const [stats, setStats] = useState({
    likedByMe: false,
    likesCount: 0,
    commentsCount: 0,
  });

  const [statsReady, setStatsReady] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");
  const [reloadStats, setReloadStats] = useState(0);

  const [likeLoading, setLikeLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState("");
  const [nextCursor, setNextCursor] = useState(null);

  const [commentText, setCommentText] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [deleteId, setDeleteId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const mongoId = video._id;

  const token =
    localStorage.getItem("token") || localStorage.getItem("accessToken");

  const commentsPanelId = `video-comments-${mongoId}`;
  const commentInputId = `video-comment-input-${mongoId}`;

  const commentsBusy = commentsLoading || pendingAction !== null;

  const getErrorMessage = (error) => {
    const serverMessage = error?.response?.data?.message;

    if (typeof serverMessage === "string" && serverMessage) {
      return serverMessage;
    }

    return error?.message || "Əməliyyat yerinə yetirilə bilmədi.";
  };

  const iconButtonClass = `
        inline-flex h-10 w-10 shrink-0
        items-center justify-center
        rounded-xl border-0 bg-transparent
        text-slate-400
        transition-colors duration-200
        hover:bg-emerald-50 hover:text-emerald-500
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-emerald-200
        disabled:cursor-not-allowed disabled:opacity-40
    `;

  const textareaClass = `
        block w-full min-h-[80px]
        resize-y rounded-2xl
        border border-slate-200/70
        bg-slate-50/70
        px-3.5 py-3
        text-base leading-6 text-slate-700 sm:text-sm
        placeholder:text-slate-400
        outline-none transition-colors duration-200
        focus:border-emerald-200 focus:bg-white
        focus:ring-2 focus:ring-emerald-50
        disabled:opacity-60
    `;

  const submitButtonClass = `
        inline-flex min-h-10
        items-center justify-center gap-2
        rounded-xl border-0
        bg-emerald-50 px-3.5 py-2
        text-xs font-semibold text-emerald-600
        transition-colors duration-200
        hover:bg-emerald-100
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-emerald-200
        disabled:cursor-not-allowed disabled:opacity-40
    `;

  const cancelButtonClass = `
        inline-flex min-h-10
        items-center justify-center
        rounded-xl border-0 bg-transparent
        px-3 py-2 text-xs font-medium text-slate-400
        transition-colors duration-200
        hover:bg-slate-50 hover:text-slate-600
        disabled:cursor-not-allowed disabled:opacity-40
    `;

  // Scroll istiqaməti
  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;

      if (currentY !== lastScrollY.current) {
        setScrollDirection(currentY > lastScrollY.current ? "down" : "up");
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Kartın görünmə animasiyası
  useEffect(() => {
    const element = cardRef.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // Video və ya istifadəçi dəyişəndə sıfırla.
  useEffect(() => {
    requestVersionRef.current += 1;

    likeBusyRef.current = false;
    commentBusyRef.current = false;

    setStats({
      likedByMe: false,
      likesCount: 0,
      commentsCount: 0,
    });

    setStatsReady(false);
    setLikeLoading(false);
    setActionError("");

    setCommentsOpen(false);
    setComments([]);
    setCommentsLoaded(false);
    setCommentsLoading(false);
    setCommentsError("");
    setNextCursor(null);

    setCommentText("");
    setEditingId(null);
    setEditText("");

    setReplyToId(null);
    setReplyText("");

    setDeleteId(null);
    setPendingAction(null);

    return () => {
      requestVersionRef.current += 1;
    };
  }, [mongoId, token]);

  // Like və rəy sayları
  useEffect(() => {
    const controller = new AbortController();

    setStatsReady(false);
    setStatsError("");

    if (!mongoId || !token) {
      setStatsLoading(false);
      return;
    }

    const loadStats = async () => {
      setStatsLoading(true);

      try {
        const data = await getVideoEngagement(
          mongoId,
          token,
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setStats({
          likedByMe: Boolean(data.likedByMe),
          likesCount: data.likesCount,
          commentsCount: data.commentsCount,
        });

        setStatsReady(true);
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatsError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    return () => controller.abort();
  }, [mongoId, token, reloadStats]);

  useEffect(() => {
    if (editingId) {
      editorRef.current?.focus({
        preventScroll: true,
      });
    }
  }, [editingId]);

  useEffect(() => {
    if (replyToId) {
      replyInputRef.current?.focus({
        preventScroll: true,
      });
    }
  }, [replyToId]);

  const requireLogin = () => {
    if (token) return true;

    navigate("/login");
    return false;
  };

  const animateLike = () => {
    const element = likeIconRef.current;

    if (
      !element?.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    element.getAnimations().forEach((animation) => {
      animation.cancel();
    });

    element.animate(
      [
        {
          transform: "scale(1) rotate(0deg)",
        },
        {
          transform: "scale(1.16) rotate(-7deg)",
          offset: 0.4,
        },
        {
          transform: "scale(1.03) rotate(1deg)",
          offset: 0.75,
        },
        {
          transform: "scale(1) rotate(0deg)",
        },
      ],
      {
        duration: 340,
        easing: "cubic-bezier(.22,1,.36,1)",
      },
    );
  };

  const handleLike = async () => {
    if (!requireLogin() || !mongoId || !statsReady || likeBusyRef.current) {
      return;
    }

    const version = requestVersionRef.current;

    const previous = {
      likedByMe: stats.likedByMe,
      likesCount: stats.likesCount,
    };

    const nextLiked = !previous.likedByMe;

    likeBusyRef.current = true;

    setLikeLoading(true);
    setActionError("");

    setStats((current) => ({
      ...current,
      likedByMe: nextLiked,
      likesCount: Math.max(0, previous.likesCount + (nextLiked ? 1 : -1)),
    }));

    if (nextLiked) {
      animateLike();
    }

    try {
      const data = await setVideoLike(mongoId, nextLiked, token);

      if (version !== requestVersionRef.current) return;

      setStats((current) => ({
        ...current,
        likedByMe: Boolean(data.likedByMe),
        likesCount: data.likesCount,
      }));
    } catch (error) {
      if (version !== requestVersionRef.current) return;

      setStats((current) => ({
        ...current,
        ...previous,
      }));

      setActionError(getErrorMessage(error));
    } finally {
      if (version === requestVersionRef.current) {
        likeBusyRef.current = false;
        setLikeLoading(false);
      }
    }
  };

  const loadComments = async (append = false) => {
    if (
      !requireLogin() ||
      !mongoId ||
      !statsReady ||
      commentBusyRef.current ||
      (append && !nextCursor)
    ) {
      return;
    }

    const version = requestVersionRef.current;

    commentBusyRef.current = true;

    setCommentsLoading(true);
    setCommentsError("");

    try {
      const data = await getVideoComments(
        mongoId,
        token,
        append ? nextCursor : null,
      );

      if (version !== requestVersionRef.current) return;

      const incoming = data.comments.map((comment) => ({
        ...comment,
        replies: Array.isArray(comment.replies) ? comment.replies : [],
      }));

      setComments((previous) => {
        const combined = append ? [...previous, ...incoming] : incoming;

        return [
          ...new Map(
            combined.map((comment) => [String(comment._id), comment]),
          ).values(),
        ];
      });

      setNextCursor(data.nextCursor);
      setCommentsLoaded(true);

      setStats((current) => ({
        ...current,
        commentsCount: data.commentsCount,
      }));
    } catch (error) {
      if (version === requestVersionRef.current) {
        setCommentsError(getErrorMessage(error));
      }
    } finally {
      if (version === requestVersionRef.current) {
        commentBusyRef.current = false;
        setCommentsLoading(false);
      }
    }
  };

  const toggleComments = () => {
    if (!requireLogin() || !statsReady) return;

    const nextOpen = !commentsOpen;

    setCommentsOpen(nextOpen);

    if (nextOpen && !commentsLoaded) {
      loadComments();
    }
  };

  const closeComments = () => {
    setCommentsOpen(false);

    commentButtonRef.current?.focus({
      preventScroll: true,
    });
  };

  const openReply = (comment) => {
    if (commentsBusy) return;

    setReplyToId(comment._id);
    setReplyText("");

    setEditingId(null);
    setEditText("");
    setDeleteId(null);
    setActionError("");
  };

  const openEdit = (comment) => {
    if (commentsBusy) return;

    setEditingId(comment._id);
    setEditText(comment.text);

    setReplyToId(null);
    setReplyText("");
    setDeleteId(null);
    setActionError("");
  };

  const openDelete = (comment) => {
    if (commentsBusy) return;

    setDeleteId(comment._id);

    setReplyToId(null);
    setReplyText("");
    setEditingId(null);
    setEditText("");
    setActionError("");
  };

  const mutateComment = async (action, commentId = null) => {
    if (
      !["create", "reply", "edit", "delete"].includes(action) ||
      !requireLogin() ||
      !mongoId ||
      !statsReady ||
      !commentsLoaded ||
      commentBusyRef.current
    ) {
      return;
    }

    const text = (
      action === "edit"
        ? editText
        : action === "reply"
          ? replyText
          : commentText
    ).trim();

    if (action !== "delete" && (!text || text.length > 1000)) {
      return;
    }

    if (action !== "create" && !commentId) {
      return;
    }

    const version = requestVersionRef.current;

    commentBusyRef.current = true;
    setPendingAction(action);
    setActionError("");

    try {
      let data;

      if (action === "create") {
        data = await addVideoComment(mongoId, text, token, null);
      } else if (action === "reply") {
        data = await addVideoComment(mongoId, text, token, commentId);
      } else if (action === "edit") {
        data = await editVideoComment(mongoId, commentId, text, token);
      } else {
        data = await deleteVideoComment(mongoId, commentId, token);
      }

      if (version !== requestVersionRef.current) return;

      if (action === "create") {
        setComments((previous) => [
          {
            ...data.comment,
            replies: data.comment.replies || [],
          },
          ...previous.filter(
            (item) => String(item._id) !== String(data.comment._id),
          ),
        ]);

        setCommentText("");
      } else if (action === "reply") {
        const parentId = data.parentCommentId || commentId;

        setComments((previous) =>
          previous.map((item) => {
            if (String(item._id) !== String(parentId)) {
              return item;
            }

            const replies = item.replies || [];

            return {
              ...item,
              replies: [
                ...replies.filter(
                  (reply) => String(reply._id) !== String(data.comment._id),
                ),
                data.comment,
              ],
            };
          }),
        );

        setReplyToId(null);
        setReplyText("");
      } else if (action === "edit") {
        setComments((previous) =>
          previous.map((item) => {
            if (String(item._id) === String(data.comment._id)) {
              // Əsas rəy redaktə olunanda cavabları saxla.
              return {
                ...data.comment,
                replies: item.replies || [],
              };
            }

            return {
              ...item,
              replies: (item.replies || []).map((reply) =>
                String(reply._id) === String(data.comment._id)
                  ? data.comment
                  : reply,
              ),
            };
          }),
        );

        setEditingId(null);
        setEditText("");
      } else {
        const removedIds = new Set(
          [data.deletedId, ...(data.deletedIds || [])]
            .filter(Boolean)
            .map(String),
        );

        setComments((previous) =>
          previous
            .filter((item) => !removedIds.has(String(item._id)))
            .map((item) => ({
              ...item,
              replies: (item.replies || []).filter(
                (reply) => !removedIds.has(String(reply._id)),
              ),
            })),
        );

        setDeleteId(null);
        setEditingId(null);
        setEditText("");
        setReplyToId(null);
        setReplyText("");
      }

      if (typeof data.commentsCount === "number") {
        setStats((current) => ({
          ...current,
          commentsCount: data.commentsCount,
        }));
      }
    } catch (error) {
      if (version === requestVersionRef.current) {
        setActionError(getErrorMessage(error));
      }
    } finally {
      if (version === requestVersionRef.current) {
        commentBusyRef.current = false;
        setPendingAction(null);
      }
    }
  };

  // Əsas rəylər və cavablar üçün eyni görünüş.
  const renderComment = (comment, isReply = false) => {
    const isEditing = editingId === comment._id;
    const isDeleting = deleteId === comment._id;
    const isReplying = replyToId === comment._id;

    const replies = Array.isArray(comment.replies) ? comment.replies : [];

    const wasEdited =
      comment.updatedAt &&
      new Date(comment.updatedAt).getTime() >
        new Date(comment.createdAt).getTime();

    const editInputId = `video-${mongoId}-edit-${comment._id}`;

    const replyInputId = `video-${mongoId}-reply-${comment._id}`;

    return (
      <div
        key={comment._id}
        className={
          isReply
            ? "ml-3 border-l-2 border-emerald-100/60 py-3 pl-3 sm:ml-8 sm:pl-4"
            : "border-b border-slate-100 py-3 last:border-b-0"
        }
      >
        <div className="flex items-center gap-2">
          <span
            className={`
                        flex h-8 w-8 shrink-0
                        items-center justify-center
                        rounded-full text-[11px] font-semibold
                        ${
                          isReply
                            ? "bg-emerald-50 text-emerald-400"
                            : "bg-slate-100 text-slate-500"
                        }
                    `}
          >
            {(comment.authorName || "İ").charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0 flex-1">
            <strong className="block break-words text-xs font-semibold text-slate-700">
              {comment.authorName}
            </strong>

            <time
              dateTime={comment.createdAt}
              className="block text-[10px] leading-5 text-slate-400"
            >
              {new Date(comment.createdAt).toLocaleDateString("az-AZ")}

              {wasEdited && " · redaktə edilib"}
            </time>
          </div>

          <div className="flex shrink-0 items-center">
            {comment.canEdit && (
              <button
                type="button"
                title="Redaktə et"
                aria-label={isReply ? "Cavabı redaktə et" : "Rəyi redaktə et"}
                disabled={commentsBusy}
                onClick={() => openEdit(comment)}
                className={iconButtonClass}
              >
                <FiEdit3 size={15} />
              </button>
            )}

            {comment.canDelete && (
              <button
                type="button"
                title="Sil"
                aria-label={isReply ? "Cavabı sil" : "Rəyi sil"}
                disabled={commentsBusy}
                onClick={() => openDelete(comment)}
                className="
                                    inline-flex h-10 w-10 shrink-0
                                    items-center justify-center rounded-xl
                                    border-0 bg-transparent text-slate-400
                                    transition-colors duration-200
                                    hover:bg-red-50 hover:text-red-400
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-red-200
                                    disabled:opacity-40
                                "
              >
                <FiTrash2 size={15} />
              </button>
            )}
          </div>
        </div>

        {isEditing ? (
          <form
            className="mt-2"
            onSubmit={(event) => {
              event.preventDefault();
              mutateComment("edit", comment._id);
            }}
          >
            <label htmlFor={editInputId} className="sr-only">
              {isReply ? "Cavab mətni" : "Rəy mətni"}
            </label>

            <textarea
              ref={editorRef}
              id={editInputId}
              rows={3}
              maxLength={1000}
              value={editText}
              disabled={commentsBusy}
              onChange={(event) => setEditText(event.target.value)}
              className={textareaClass}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400">
                {editText.length}/1000
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={commentsBusy}
                  onClick={() => {
                    setEditingId(null);
                    setEditText("");
                  }}
                  className={cancelButtonClass}
                >
                  Ləğv et
                </button>

                <button
                  type="submit"
                  disabled={
                    commentsBusy ||
                    !editText.trim() ||
                    editText.trim() === comment.text
                  }
                  className={submitButtonClass}
                >
                  {pendingAction === "edit" ? (
                    <FiLoader className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <FiCheck size={15} />
                  )}
                  Saxla
                </button>
              </div>
            </div>
          </form>
        ) : (
          <p
            className="
                        mb-0 mt-2 whitespace-pre-wrap break-words
                        text-[13px] leading-6 text-slate-500
                        sm:ml-10
                    "
          >
            {comment.text}
          </p>
        )}

        {/* Əsas rəyə cavab ver */}
        {!isReply && !isEditing && !isDeleting && (
          <div className="mt-1 flex flex-wrap items-center gap-2 sm:ml-10">
            <button
              type="button"
              disabled={commentsBusy}
              onClick={() => {
                if (isReplying) {
                  setReplyToId(null);
                  setReplyText("");
                } else {
                  openReply(comment);
                }
              }}
              aria-expanded={isReplying}
              aria-controls={`${replyInputId}-form`}
              className={`
                                inline-flex min-h-10
                                items-center gap-1.5
                                rounded-xl border-0
                                px-2.5 py-1.5 text-xs font-medium
                                transition-colors duration-200
                                disabled:opacity-40
                                ${
                                  isReplying
                                    ? "bg-emerald-50 text-emerald-500"
                                    : "bg-transparent text-slate-400 hover:bg-emerald-50/60 hover:text-emerald-500"
                                }
                            `}
            >
              <FiCornerUpLeft size={14} strokeWidth={1.7} />
              Cavab ver
            </button>

            {replies.length > 0 && (
              <span className="text-[11px] text-slate-400">
                {replies.length} cavab
              </span>
            )}
          </div>
        )}

        {/* Cavab yazma forması */}
        {!isReply && isReplying && (
          <form
            id={`${replyInputId}-form`}
            className="
                            mt-2 rounded-2xl
                            bg-emerald-50/30 p-3 sm:ml-10
                        "
            onSubmit={(event) => {
              event.preventDefault();
              mutateComment("reply", comment._id);
            }}
          >
            <label
              htmlFor={replyInputId}
              className="mb-2 flex items-center gap-1.5 text-xs text-slate-500"
            >
              <FiCornerUpLeft size={13} className="shrink-0 text-emerald-400" />

              <span>
                <span className="font-medium">{comment.authorName}</span> adlı
                istifadəçiyə cavab
              </span>
            </label>

            <textarea
              ref={replyInputRef}
              id={replyInputId}
              rows={2}
              maxLength={1000}
              value={replyText}
              disabled={commentsBusy}
              onChange={(event) => setReplyText(event.target.value)}
              placeholder="Cavabını yaz..."
              className={textareaClass}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400">
                {replyText.length}/1000
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={commentsBusy}
                  onClick={() => {
                    setReplyToId(null);
                    setReplyText("");
                  }}
                  className={cancelButtonClass}
                >
                  Ləğv et
                </button>

                <button
                  type="submit"
                  disabled={commentsBusy || !replyText.trim()}
                  className={submitButtonClass}
                >
                  {pendingAction === "reply" ? (
                    <FiLoader className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <FiSend size={14} />
                  )}
                  Cavabla
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Silmə təsdiqi */}
        {isDeleting && (
          <div
            className="
                        mt-3 flex flex-wrap items-center
                        justify-between gap-2 rounded-xl
                        bg-red-50/70 px-3 py-2
                    "
          >
            <p className="m-0 text-xs text-red-400">
              {isReply
                ? "Bu cavab həmişəlik silinsin?"
                : "Bu rəy və cavabları həmişəlik silinsin?"}
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={commentsBusy}
                onClick={() => setDeleteId(null)}
                className={cancelButtonClass}
              >
                Ləğv et
              </button>

              <button
                type="button"
                disabled={commentsBusy}
                onClick={() => mutateComment("delete", comment._id)}
                className="
                                    inline-flex min-h-10 items-center gap-2
                                    rounded-xl border-0 bg-red-100/70
                                    px-3 py-2 text-xs font-semibold text-red-500
                                    transition-colors hover:bg-red-100
                                    disabled:opacity-40
                                "
              >
                {pendingAction === "delete" ? (
                  <FiLoader className="animate-spin motion-reduce:animate-none" />
                ) : (
                  <FiTrash2 size={14} />
                )}
                Sil
              </button>
            </div>
          </div>
        )}

        {/* Əsas rəyin cavabları */}
        {!isReply && replies.length > 0 && (
          <div className="mt-2">
            {replies.map((reply) => renderComment(reply, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={cardRef}
      className="videos-card-shell"
      onFocusCapture={() => setIsVisible(true)}
    >
      <article
        className={`videos-card ${
          isVisible || commentsOpen
            ? "is-visible"
            : scrollDirection === "down"
              ? "is-hidden-down"
              : "is-hidden-up"
        }`}
      >
        {/* Video açan düymə */}
        <button
          type="button"
          onClick={() => onClick(video)}
          aria-label={`${video.title || "Video"} — aç`}
          className="videos-card-open"
        >
          <div className="videos-cover">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title || "Video"}
                loading="lazy"
                className="videos-cover-image"
              />
            ) : (
              <div className="videos-cover-placeholder">Thumbnail yoxdur</div>
            )}

            <div className="videos-cover-shade" aria-hidden="true" />

            {videoId && (
              <div className="videos-play-overlay">
                <span className="videos-play-icon">
                  <FiPlay size={22} fill="currentColor" />
                </span>
              </div>
            )}

            {video.access === "private" && (
              <span className="videos-private-badge">
                <FiLock size={12} />
                Private
              </span>
            )}
          </div>

          <div className="videos-card-content">
            <h3 className="videos-card-title">
              <span>{video.title}</span>
            </h3>
            <div className="videos-tags">
              {video.category && (
                <span className="videos-tag">{video.category}</span>
              )}
              {video.subject && (
                <span className="videos-tag videos-tag-subject">
                  {video.subject}
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Like və rəy düymələri */}
        <div className="videos-engagement">
          <button
            type="button"
            onClick={handleLike}
            aria-pressed={stats.likedByMe}
            aria-label={
              stats.likedByMe ? "Bəyənməni geri götür" : "Videonu bəyən"
            }
            disabled={!mongoId || likeLoading || Boolean(token && !statsReady)}
            className={`videos-engagement-button
                            inline-flex min-h-11
                            items-center justify-center gap-2
                            rounded-xl! border-0 px-3 py-2
                            text-xs font-medium
                            transition-colors duration-200
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-emerald-200
                            disabled:cursor-not-allowed
                            ${
                              stats.likedByMe
                                ? "bg-emerald-50/70 text-emerald-500 hover:bg-emerald-50"
                                : "bg-transparent text-slate-400 hover:bg-slate-50 hover:text-emerald-500"
                            }
                        `}
          >
            <span
              ref={likeIconRef}
              className="inline-flex shrink-0 origin-bottom"
            >
              <FiThumbsUp
                size={18}
                strokeWidth={1.6}
                fill={stats.likedByMe ? "currentColor" : "none"}
              />
            </span>

            <span>Bəyən</span>

            <span className="text-[11px] tabular-nums opacity-80">
              {statsReady ? stats.likesCount : "—"}
            </span>
          </button>

          <span aria-hidden="true" className="mx-1 h-3 w-px bg-slate-100" />

          <button
            ref={commentButtonRef}
            type="button"
            onClick={toggleComments}
            aria-expanded={commentsOpen}
            aria-controls={commentsPanelId}
            disabled={!mongoId || Boolean(token && !statsReady)}
            className={`videos-engagement-button
                            inline-flex min-h-11
                            items-center justify-center gap-2
                            rounded-xl! border-0 px-3 py-2
                            text-xs font-medium
                            transition-colors duration-200
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-emerald-200
                            disabled:cursor-not-allowed
                            ${
                              commentsOpen
                                ? "bg-slate-50 text-emerald-500"
                                : "bg-transparent text-slate-400 hover:bg-slate-50 hover:text-emerald-500"
                            }
                        `}
          >
            <FiMessageCircle size={18} strokeWidth={1.6} className="shrink-0" />

            <span>Rəylər</span>

            <span className="text-[11px] tabular-nums opacity-80">
              {statsReady ? stats.commentsCount : "—"}
            </span>
          </button>
        </div>

        {!mongoId && (
          <p
            role="alert"
            className="mx-4 mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-500"
          >
            Video məlumatında MongoDB ID-si yoxdur.
          </p>
        )}

        {statsError && (
          <div
            role="alert"
            className="mx-4 mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-500"
          >
            <p className="m-0">{statsError}</p>

            <button
              type="button"
              disabled={statsLoading}
              onClick={() => setReloadStats((value) => value + 1)}
              className="mt-2 border-0 bg-transparent p-0 font-semibold text-red-500 underline"
            >
              Yenidən yoxla
            </button>
          </div>
        )}

        {actionError && (
          <p
            role="alert"
            className="mx-4 mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-500"
          >
            {actionError}
          </p>
        )}

        {/* Rəylər və cavablar */}
        {commentsOpen && (
          <section
            id={commentsPanelId}
            aria-label="Video rəyləri və cavabları"
            className="videos-comments border-t border-slate-100 px-4 pb-4"
          >
            <div className="flex items-center justify-between pb-2 pt-3">
              <h4 className="m-0 flex items-center gap-2 text-sm font-semibold text-slate-700">
                Rəylər
                <span className="text-xs font-normal text-slate-400">
                  {stats.commentsCount}
                </span>
              </h4>

              <button
                type="button"
                onClick={closeComments}
                aria-label="Rəyləri bağla"
                className={iconButtonClass}
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto overscroll-contain">
              {comments.map((comment) => renderComment(comment))}

              {commentsLoaded && !commentsLoading && comments.length === 0 && (
                <p className="m-0 px-2 py-5 text-center text-xs text-slate-400">
                  Hələ rəy yoxdur. İlk fikri sən paylaş.
                </p>
              )}

              {commentsLoading && (
                <div
                  role="status"
                  className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400"
                >
                  <FiLoader className="animate-spin motion-reduce:animate-none" />
                  Rəylər yüklənir...
                </div>
              )}

              {commentsError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-500"
                >
                  {commentsError}
                </p>
              )}

              {!commentsLoading && (!commentsLoaded || nextCursor) && (
                <button
                  type="button"
                  disabled={commentsBusy}
                  onClick={() => loadComments(commentsLoaded)}
                  className="
                                            min-h-10 w-full
                                            rounded-xl border-0
                                            bg-transparent px-3 py-2
                                            text-xs font-medium text-emerald-500
                                            transition-colors hover:bg-emerald-50
                                            disabled:opacity-40
                                        "
                >
                  {commentsError
                    ? "Yenidən yoxla"
                    : commentsLoaded
                      ? "Daha çox rəy"
                      : "Rəyləri yüklə"}
                </button>
              )}
            </div>

            {/* Yeni əsas rəy */}
            <form
              className="mt-3 border-t border-slate-100 pt-4"
              onSubmit={(event) => {
                event.preventDefault();
                mutateComment("create");
              }}
            >
              <label
                htmlFor={commentInputId}
                className="mb-2 block text-xs font-medium text-slate-500"
              >
                Fikrini paylaş
              </label>

              <textarea
                id={commentInputId}
                rows={2}
                maxLength={1000}
                value={commentText}
                disabled={pendingAction === "create"}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Video haqqında nə düşünürsən?"
                className={textareaClass}
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400">
                  {commentText.length}/1000
                </span>

                <button
                  type="submit"
                  disabled={
                    commentsBusy ||
                    !commentsLoaded ||
                    !commentText.trim() ||
                    Boolean(editingId) ||
                    Boolean(deleteId) ||
                    Boolean(replyToId)
                  }
                  className={submitButtonClass}
                >
                  {pendingAction === "create" ? (
                    <FiLoader className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <FiSend size={14} />
                  )}
                  Göndər
                </button>
              </div>
            </form>
          </section>
        )}
      </article>
    </div>
  );
}

const Videos = () => {
  const user = useSelector((state) => state.auth.user);

  const navigate = useNavigate();

  const role = user?.role;

  const verificationStatus = user?.verificationStatus;

  const [videos, setVideos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [search, setSearch] = useState("");

  const [subjectFilter, setSubjectFilter] = useState("all");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [accessFilter, setAccessFilter] = useState("all");

  const [sortFilter, setSortFilter] = useState("order");

  const [showFilters, setShowFilters] = useState(false);

  const loadVideos = async () => {
    try {
      setLoading(true);
      setError("");

      let response;

      if (role === "admin") {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Admin tokeni tapılmadı.");
        }

        response = await getAdminVideos(token);
      } else if (role === "student") {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Student tokeni tapılmadı.");
        }

        response = await getStudentVideos(token);
      } else {
        response = await getPublicVideos();
      }

      const videoList = Array.isArray(response)
        ? response
        : response?.videos || [];

      setVideos(videoList);
      setCurrentPage(1);
    } catch (error) {
      console.error("Videos load error:", error);

      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Videoları yükləmək mümkün olmadı.",
      );

      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, [role, verificationStatus]);

  const subjects = useMemo(() => {
    const values = videos
      .map((video) => String(video.subject || "").trim())
      .filter(Boolean);

    return [...new Set(values)].sort((a, b) => a.localeCompare(b, "az"));
  }, [videos]);

  const categories = useMemo(() => {
    const values = videos
      .map((video) => String(video.category || "").trim())
      .filter(Boolean);

    return [...new Set(values)].sort((a, b) => a.localeCompare(b, "az"));
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("az");

    const result = videos.filter((video) => {
      const title = String(video.title || "").toLocaleLowerCase("az");

      const subject = String(video.subject || "").toLocaleLowerCase("az");

      const category = String(video.category || "").toLocaleLowerCase("az");

      const matchesSearch =
        !normalizedSearch ||
        title.includes(normalizedSearch) ||
        subject.includes(normalizedSearch) ||
        category.includes(normalizedSearch);

      const matchesSubject =
        subjectFilter === "all" || video.subject === subjectFilter;

      const matchesCategory =
        categoryFilter === "all" || video.category === categoryFilter;

      const matchesAccess =
        accessFilter === "all" || video.access === accessFilter;

      return (
        matchesSearch && matchesSubject && matchesCategory && matchesAccess
      );
    });

    // Backend-in order sıralamasını saxla.
    if (sortFilter === "order") {
      return result;
    }

    return [...result].sort((a, b) => {
      if (sortFilter === "title-asc") {
        return String(a.title || "").localeCompare(String(b.title || ""), "az");
      }

      if (sortFilter === "title-desc") {
        return String(b.title || "").localeCompare(String(a.title || ""), "az");
      }

      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;

      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;

      if (sortFilter === "oldest") {
        return dateA - dateB;
      }

      return dateB - dateA;
    });
  }, [videos, search, subjectFilter, categoryFilter, accessFilter, sortFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, subjectFilter, categoryFilter, accessFilter, sortFilter]);

  const clearFilters = () => {
    setSearch("");
    setSubjectFilter("all");
    setCategoryFilter("all");
    setAccessFilter("all");
    setSortFilter("order");
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(
    search.trim() ||
      subjectFilter !== "all" ||
      categoryFilter !== "all" ||
      accessFilter !== "all" ||
      sortFilter !== "order",
  );

  const getYouTubeVideoId = (url) => {
    if (!url) {
      return "";
    }

    try {
      const parsedUrl = new URL(url);

      const hostname = parsedUrl.hostname.toLowerCase();

      if (hostname === "youtu.be" || hostname === "www.youtu.be") {
        return parsedUrl.pathname.replace(/^\/+/, "").split("/")[0];
      }

      if (hostname.includes("youtube.com")) {
        if (parsedUrl.pathname.startsWith("/watch")) {
          return parsedUrl.searchParams.get("v") || "";
        }

        if (parsedUrl.pathname.startsWith("/live/")) {
          return parsedUrl.pathname.split("/")[2]?.split("/")[0] || "";
        }

        if (parsedUrl.pathname.startsWith("/shorts/")) {
          return parsedUrl.pathname.split("/")[2]?.split("/")[0] || "";
        }

        if (parsedUrl.pathname.startsWith("/embed/")) {
          return parsedUrl.pathname.split("/")[2]?.split("/")[0] || "";
        }
      }

      return "";
    } catch {
      return "";
    }
  };

  const handleVideoClick = (video) => {
    navigate(`/videos/${video._id}`);
  };

  const totalPages = Math.ceil(filteredVideos.length / PAGE_LIMIT);

  const visiblePageCount = Math.min(3, totalPages);
  const firstVisiblePage = Math.max(
    1,
    Math.min(currentPage - 1, totalPages - visiblePageCount + 1),
  );
  const visiblePages = Array.from(
    { length: visiblePageCount },
    (_, index) => firstVisiblePage + index,
  );

  const currentVideos = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_LIMIT;

    const endIndex = startIndex + PAGE_LIMIT;

    return filteredVideos.slice(startIndex, endIndex);
  }, [filteredVideos, currentPage]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      <Helmet>
        <title>Videolar</title>
      </Helmet>
      <style>{VIDEOS_STYLES}</style>
      <main className="videos-page" aria-busy={loading}>
        <section className="videos-container" aria-labelledby="videos-heading">
          <div className="videos-heading-row">
            <span className="videos-heading-icon" aria-hidden="true">
              <FiPlay size={22} />
            </span>
            <h1 id="videos-heading">Video dərslər</h1>
            {!loading && !error && (
              <span className="videos-count" role="status">
                {filteredVideos.length} video
              </span>
            )}
          </div>

          {loading && (
            <div role="status" aria-label="Videolar yüklənir">
              <span className="videos-sr-only">Videolar yüklənir...</span>
              <div className="videos-skeleton-toolbar" aria-hidden="true" />
              <div className="videos-grid" aria-hidden="true">
                {Array.from({ length: PAGE_LIMIT }, (_, index) => (
                  <div key={index} className="videos-skeleton">
                    <div className="videos-skeleton-cover" />
                    <div className="videos-skeleton-content">
                      <div className="videos-skeleton-line" />
                      <div className="videos-skeleton-line videos-skeleton-short" />
                      <div className="videos-skeleton-actions">
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="videos-state videos-state-error" role="alert">
              <span className="videos-state-icon" aria-hidden="true">
                <FiX size={25} />
              </span>
              <h2>Videoları yükləmək olmadı</h2>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && videos.length === 0 && (
            <div className="videos-state">
              <span className="videos-state-icon" aria-hidden="true">
                <FiPlay size={25} />
              </span>
              <h2>Video yoxdur</h2>
              <p>Hazırda göstəriləcək video mövcud deyil.</p>
            </div>
          )}

          {!loading && !error && videos.length > 0 && (
            <>
              <div className="videos-toolbar">
                <div className="videos-search">
                  <FiSearch size={19} aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Video axtar..."
                    aria-label="Video axtar"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters((prev) => !prev)}
                  aria-expanded={showFilters}
                  aria-controls="videos-filters"
                  className={`videos-button videos-filter-toggle ${showFilters ? "is-open" : ""}`}
                >
                  <FiFilter size={18} aria-hidden="true" />
                  <span>Filtrlər</span>
                  {hasActiveFilters && (
                    <span
                      className="videos-filter-indicator"
                      aria-label="Aktiv filtr"
                    >
                      !
                    </span>
                  )}
                  <FiChevronDown
                    size={16}
                    className="videos-chevron"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {showFilters && (
                <div className="videos-filters" id="videos-filters">
                  <div className="videos-field">
                    <label htmlFor="videos-subject">Fənn</label>
                    <select
                      id="videos-subject"
                      value={subjectFilter}
                      onChange={(event) => setSubjectFilter(event.target.value)}
                    >
                      <option value="all">Bütün fənlər</option>
                      {subjects.map((subject) => (
                        <option key={subject} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="videos-field">
                    <label htmlFor="videos-category">Kateqoriya</label>
                    <select
                      id="videos-category"
                      value={categoryFilter}
                      onChange={(event) =>
                        setCategoryFilter(event.target.value)
                      }
                    >
                      <option value="all">Bütün kateqoriyalar</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="videos-field">
                    <label htmlFor="videos-access">Giriş</label>
                    <select
                      id="videos-access"
                      value={accessFilter}
                      onChange={(event) => setAccessFilter(event.target.value)}
                    >
                      <option value="all">Hamısı</option>
                      <option value="public">Açıq</option>
                      <option value="private">Gizli</option>
                    </select>
                  </div>
                  <div className="videos-field">
                    <label htmlFor="videos-sort">Sıralama</label>
                    <select
                      id="videos-sort"
                      value={sortFilter}
                      onChange={(event) => setSortFilter(event.target.value)}
                    >
                      <option value="order">Təyin edilmiş sıra</option>
                      <option value="newest">Ən yeni</option>
                      <option value="oldest">Ən köhnə</option>
                      <option value="title-asc">A-Z</option>
                      <option value="title-desc">Z-A</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    disabled={!hasActiveFilters}
                    className="videos-button videos-clear"
                  >
                    Filtrləri təmizlə
                  </button>
                </div>
              )}

              {filteredVideos.length === 0 ? (
                <div className="videos-state">
                  <span className="videos-state-icon" aria-hidden="true">
                    <FiSearch size={25} />
                  </span>
                  <h2>Nəticə tapılmadı</h2>
                  <p>Seçdiyiniz filterlərə uyğun video yoxdur.</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="videos-button videos-button-primary"
                  >
                    <FiRefreshCw size={15} aria-hidden="true" />
                    Filterləri sıfırla
                  </button>
                </div>
              ) : (
                <>
                  {hasActiveFilters && (
                    <div className="videos-result-row">
                      <p>Filtrlənmiş nəticələr</p>
                      <button type="button" onClick={clearFilters}>
                        Filtrləri təmizlə
                      </button>
                    </div>
                  )}
                  <div className="videos-grid">
                    {currentVideos.map((video) => {
                      const videoId = getYouTubeVideoId(video.url);
                      return (
                        <AnimatedVideoCard
                          key={video._id}
                          video={video}
                          videoId={videoId}
                          onClick={handleVideoClick}
                        />
                      );
                    })}
                  </div>
                  {totalPages > 1 && (
                    <nav
                      className="videos-pagination"
                      aria-label="Video səhifələri"
                    >
                      <button
                        type="button"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label="Əvvəlki səhifə"
                      >
                        <FiChevronLeft size={18} />
                      </button>
                      {visiblePages.map((page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => goToPage(page)}
                          aria-label={`${page}-ci səhifə`}
                          aria-current={
                            currentPage === page ? "page" : undefined
                          }
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label="Növbəti səhifə"
                      >
                        <FiChevronRight size={18} />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </main>
    </>
  );
};

export default Videos;
