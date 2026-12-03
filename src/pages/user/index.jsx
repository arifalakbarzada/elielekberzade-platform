import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  FiAlertCircle,
  FiChevronDown,
  FiDownload,
  FiFileText,
  FiFilter,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import {
  getPDFs,
  getStudentPDFs,
  getPublicPDFs,
  getPrivatePDFUrl,
  getPublicPDFUrl,
} from "../../services/base.js";
import { Helmet } from "react-helmet-async";

const MATERIALS_STYLES = `
/* All rules stay inside this component and do not style the app header/sidebar. */
.materials-page {
  --materials-ink: #152420;
  --materials-muted: #687872;
  --materials-border: #dde9e4;
  --materials-green: #087c61;
  --materials-mint: #e5f7ef;
  container-type: inline-size;
  width: 100%;
  min-width: 0;
  min-height: 100vh;
  color: var(--materials-ink);
  background: linear-gradient(160deg, #f4fcf8 0%, #f8fbfa 60%, #ffffff 100%);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.materials-page *, .materials-page *::before, .materials-page *::after { box-sizing: border-box; }
.materials-page h1, .materials-page h2, .materials-page h3, .materials-page p { margin: 0; }
.materials-page button, .materials-page input, .materials-page select { font: inherit; }
.materials-page button { cursor: pointer; }
.materials-page button:disabled { opacity: .42; cursor: not-allowed; }
.materials-page button, .materials-page a, .materials-page input, .materials-page select { -webkit-tap-highlight-color: transparent; }
.materials-page button:focus-visible, .materials-page a:focus-visible, .materials-page input:focus-visible, .materials-page select:focus-visible { outline: 3px solid #65c4a2; outline-offset: 3px; }
.materials-page svg { flex-shrink: 0; }
.materials-page .materials-container { max-width: 1160px; margin: 0 auto; padding: 22px 16px 40px; }
.materials-page .materials-heading-row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.materials-page .materials-heading-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; color: var(--materials-green); background: var(--materials-mint); }
.materials-page h1 { font-size: 24px; font-weight: 750; letter-spacing: -.8px; line-height: 1.2; }
.materials-page .materials-count { padding: 6px 10px; border-radius: 20px; color: #205949; background: #e5f7ef; font-size: 12px; font-weight: 600; white-space: nowrap; }
.materials-page .materials-toolbar { display: flex; align-items: stretch; gap: 10px; margin-bottom: 16px; }
.materials-page .materials-search { display: flex; align-items: center; flex: 1; min-width: 0; position: relative; }
.materials-page .materials-search > svg { position: absolute; left: 14px; color: #7b8b84; pointer-events: none; }
.materials-page .materials-search input { appearance: none; width: 100%; min-width: 0; height: 44px; border: 1px solid #d8e4de; border-radius: 12px; padding: 0 12px 0 42px; background: #fff; color: var(--materials-ink); font-size: 14px; }
.materials-page .materials-search input::placeholder { color: #819088; opacity: 1; }
.materials-page .materials-search input:focus { border-color: #65b79a; }
.materials-page .materials-button { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border: 1px solid #d8e4de; border-radius: 12px; background: #fff; color: #33483e; font-size: 13px; line-height: 20px; font-weight: 600; transition: background-color .16s ease, border-color .16s ease; }
.materials-page .materials-filter-toggle { flex-shrink: 0; }
.materials-page .materials-filter-toggle.is-open { background: var(--materials-mint); border-color: #bce2d2; color: var(--materials-green); }
.materials-page .materials-chevron { transition: transform .18s ease; }
.materials-page .is-open .materials-chevron { transform: rotate(180deg); }
.materials-page .materials-filter-indicator { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; color: #fff; background: var(--materials-green); font-size: 10px; }
.materials-page .materials-filters { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin-bottom: 16px; padding: 16px; border: 1px solid var(--materials-border); border-radius: 14px; background: #fff; }
.materials-page .materials-field { min-width: 0; }
.materials-page .materials-field label { display: block; margin-bottom: 6px; color: #5d7066; font-size: 12px; font-weight: 600; }
.materials-page .materials-field select { width: 100%; min-width: 0; height: 44px; border: 1px solid var(--materials-border); border-radius: 10px; background: #fff; color: #33483e; padding: 0 10px; font-size: 14px; }
.materials-page .materials-clear { align-self: end; }
.materials-page .materials-filter-note { margin: -2px 0 12px; color: var(--materials-muted); font-size: 12px; }
.materials-page .materials-grid { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: 14px; }
.materials-page .materials-card { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--materials-border); border-radius: 16px; background: #fff; box-shadow: 0 3px 14px rgba(23, 75, 52, .025); position: relative; transition: transform .7s ease-out, opacity .7s ease-out, border-color .7s ease-out, box-shadow .7s ease-out; }
.materials-page .materials-card.is-visible { opacity: 1; transform: translateY(0); }
.materials-page .materials-card.is-hidden-down { opacity: 0; transform: translateY(48px); }
.materials-page .materials-card.is-hidden-up { opacity: 0; transform: translateY(-48px); }
.materials-page .materials-card:focus-within { opacity: 1; transform: translateY(0); }
.materials-page .materials-cover { width: 100%; flex-shrink: 0; overflow: hidden; background: #edf4f1; color: #7ba895; }
.materials-page .materials-cover img { display: block; width: 100%; max-width: 100%; height: auto; transition: transform .5s ease; }
.materials-page .materials-card-content { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 14px; }
.materials-page .materials-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; }
.materials-page .materials-cover-placeholder { display: flex; align-items: center; justify-content: center; aspect-ratio: 16 / 9; }
.materials-page .materials-card-title { min-width: 0; overflow: hidden; container-type: inline-size; color: var(--materials-ink); font-size: 16px; font-weight: 700; line-height: 1.45; letter-spacing: -.2px; overflow-wrap: anywhere; }
.materials-page .materials-card-title > span { display: block; }
.materials-page .materials-tags { display: flex; flex: 1; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.materials-page .materials-tag { max-width: 100%; padding: 5px 8px; border-radius: 7px; background: #f1f4f3; color: #64716b; font-size: 12px; line-height: 1.4; font-weight: 500; overflow-wrap: anywhere; }
.materials-page .materials-tag-subject { background: var(--materials-mint); color: #0c7156; font-weight: 600; }
.materials-page .materials-download { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 44px; height: 44px; border: 1px solid transparent; border-radius: 11px; color: var(--materials-green); background: var(--materials-mint); text-decoration: none; transition: background-color .18s ease, color .18s ease; }
.materials-page .materials-pagination { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: 22px; }
.materials-page .materials-pagination button { display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: 40px; padding: 8px 12px; border: 1px solid var(--materials-border); border-radius: 11px; background: #fff; color: #5e7066; font-size: 13px; font-weight: 600; }
.materials-page .materials-pagination button[aria-current="page"] { border-color: var(--materials-green); background: var(--materials-green); color: #fff; }
.materials-page .materials-pagination button > span { font-size: 23px; line-height: 1; }
.materials-page .materials-state { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 38px 18px; border: 1px solid var(--materials-border); border-radius: 16px; background: #fff; text-align: center; }
.materials-page .materials-state-icon { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 15px; background: var(--materials-mint); color: var(--materials-green); }
.materials-page .materials-state h2 { font-size: 19px; line-height: 1.4; font-weight: 650; }
.materials-page .materials-state p { max-width: 430px; color: var(--materials-muted); font-size: 14px; line-height: 1.7; overflow-wrap: anywhere; }
.materials-page .materials-state .materials-button { margin-top: 4px; }
.materials-page .materials-button-primary { border-color: var(--materials-green); background: var(--materials-green); color: #fff; }
.materials-page .materials-state-error .materials-state-icon { background: #fff0ee; color: #ba4d43; }
.materials-page .materials-error-banner { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding: 10px 12px; border: 1px solid #f2d4cf; border-radius: 12px; background: #fff5f3; color: #a14238; font-size: 13px; }
.materials-page .materials-error-banner > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.materials-page .materials-error-banner button { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 0; border-radius: 8px; background: transparent; color: inherit; }
@keyframes materials-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
@keyframes materials-marquee { 0%, 15% { transform: translateX(0); } 85%, 100% { transform: translateX(calc(100cqw - 100%)); } }
.materials-page .materials-skeleton-toolbar, .materials-page .materials-skeleton .materials-cover, .materials-page .materials-skeleton-line, .materials-page .materials-skeleton .materials-download { animation: materials-pulse 2s cubic-bezier(.4, 0, .6, 1) infinite; }
.materials-page .materials-skeleton-toolbar { height: 44px; margin-bottom: 16px; border-radius: 12px; background: #e8f1ed; }
.materials-page .materials-skeleton .materials-cover { aspect-ratio: 16 / 9; }
.materials-page .materials-skeleton .materials-card-content { gap: 6px; }
.materials-page .materials-skeleton-line { width: 90%; height: 15px; margin: 8px 0; border-radius: 5px; background: #e8f1ed; }
.materials-page .materials-skeleton-short { width: 65%; }
.materials-page .materials-skeleton .materials-cover, .materials-page .materials-skeleton .materials-download { background: #e8f1ed; }
.materials-page .materials-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@container (max-width: 539px) {
  .materials-page .materials-search input, .materials-page .materials-field select { font-size: 16px; }
}
@media (hover: hover) {
  .materials-page .materials-card.is-downloadable.is-visible:hover { z-index: 2; transform: translateY(-4px); border-color: #bddfce; box-shadow: 0 18px 30px rgba(23, 75, 52, .14); }
  .materials-page .materials-card:hover .materials-cover img { transform: scale(1.05); }
  .materials-page .materials-card-title > span { width: max-content; min-width: 100%; white-space: nowrap; }
  .materials-page .materials-card-title:hover > span { animation: materials-marquee 6s linear infinite alternate; }
  .materials-page .materials-download:hover { background: #d3f0e2; color: #055c47; }
  .materials-page .materials-button:hover:not(:disabled), .materials-page .materials-pagination button:hover:not(:disabled):not([aria-current="page"]) { background: #edf8f2; border-color: #b8d9c9; }
  .materials-page .materials-button-primary:hover:not(:disabled) { background: #06654f; border-color: #06654f; }
}
@media (min-width: 768px) and (hover: hover) {
  @container (min-width: 540px) {
    .materials-page .materials-card.is-downloadable.is-visible:hover { transform: translateY(-4px) scale(1.05); }
  }
}
@container (max-width: 359px) {
  .materials-page .materials-container { padding: 18px 12px 32px; }
  .materials-page h1 { font-size: 22px; }
  .materials-page .materials-heading-row { gap: 8px; }
  .materials-page .materials-filter-toggle { gap: 5px; padding-inline: 10px; }
  .materials-page .materials-search input { padding-left: 34px; padding-right: 8px; font-size: 16px; }
  .materials-page .materials-search > svg { left: 10px; width: 17px; }
}
@container (min-width: 540px) {
  .materials-page .materials-container { padding: 26px 22px 44px; }
  .materials-page h1 { font-size: 26px; }
  .materials-page .materials-heading-row { gap: 12px; }
  .materials-page .materials-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .materials-page .materials-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 860px) {
  .materials-page .materials-container { padding: 28px 28px 48px; }
  .materials-page .materials-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .materials-page .materials-filters { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .materials-page *, .materials-page *::before, .materials-page *::after { transition: none !important; animation: none !important; }
  .materials-page .materials-card.is-visible, .materials-page .materials-card.is-hidden-down, .materials-page .materials-card.is-hidden-up, .materials-page .materials-card.is-downloadable:hover { opacity: 1; transform: none !important; }
  .materials-page .materials-card:hover .materials-cover img { transform: none; }
  .materials-page .materials-card-title > span { width: auto; white-space: normal; }
}
`;

// Preserve the original scroll effects with full-width images and text below.
const AnimatedMaterialCard = ({ material, hasPdf, pdfUrl }) => {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [scrollDirection, setScrollDirection] = useState("down");
  const lastScrollY = useRef(window.scrollY);
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollDirection(currentScrollY > lastScrollY.current ? "down" : "up");
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
      },
    );
    if (cardRef.current) {
      observer.observe(cardRef.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);
  return (
    <article
      ref={cardRef}
      className={`materials-card ${isVisible ? "is-visible" : scrollDirection === "down" ? "is-hidden-down" : "is-hidden-up"} ${hasPdf && pdfUrl ? "is-downloadable" : ""}`}
    >
      <div
        className={`materials-cover ${material.thumbnailUrl ? "" : "materials-cover-placeholder"}`}
      >
        {material.thumbnailUrl ? (
          <img
            src={material.thumbnailUrl}
            alt={material.title}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <FiFileText size={36} aria-hidden="true" />
        )}
      </div>
      <div className="materials-card-content">
        <h2 className="materials-card-title">
          <span>{material.title}</span>
        </h2>
        <div className="materials-card-footer">
          <div className="materials-tags">
            {material.subject && (
              <span className="materials-tag materials-tag-subject">
                {material.subject}
              </span>
            )}
            {material.category && (
              <span className="materials-tag">{material.category}</span>
            )}
          </div>
          {hasPdf && pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${material.title}: PDF-i yüklə`}
              title="PDF-i yüklə"
              className="materials-download"
            >
              <FiDownload size={20} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

const Show = () => {
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;
  const verificationStatus = user?.verificationStatus;
  const [materials, setMaterials] = useState([]);
  const [previewUrls, setPreviewUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState("");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [accessFilter, setAccessFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const loadMaterials = async () => {
    try {
      setLoading(true);
      setError("");
      let response;
      if (role === "admin") {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Admin tokeni tapılmadı.");
        }
        response = await getPDFs(token);
      } else if (role === "student") {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Student tokeni tapılmadı.");
        }
        response = await getStudentPDFs(token);
      } else {
        response = await getPublicPDFs();
      }
      const data = response?.pdfs || response || [];
      const materialList = Array.isArray(data) ? data : [];
      setMaterials(materialList);
      await loadPreviewUrls(materialList);
    } catch (error) {
      console.error("Materials load error:", error);
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Materialları yükləmək mümkün olmadı.",
      );
      setMaterials([]);
      setPreviewUrls({});
    } finally {
      setLoading(false);
    }
  };
  const loadPreviewUrls = async (materialList) => {
    try {
      setPreviewLoading(true);
      const materialsWithPdf = materialList.filter(
        (material) => material?.fileKey || material?.fileName,
      );
      if (materialsWithPdf.length === 0) {
        setPreviewUrls({});
        return;
      }
      const token = localStorage.getItem("token");
      const results = await Promise.all(
        materialsWithPdf.map(async (material) => {
          try {
            let response;
            if (material.access === "private") {
              if (!token) {
                return {
                  id: material._id,
                  url: null,
                };
              }
              if (
                role !== "admin" &&
                !(role === "student" && verificationStatus === "verified")
              ) {
                return {
                  id: material._id,
                  url: null,
                };
              }
              response = await getPrivatePDFUrl(material._id, token);
            } else {
              response = await getPublicPDFUrl(material._id);
            }
            const url = response?.url || response?.signedUrl || response;
            return {
              id: material._id,
              url: typeof url === "string" ? url : null,
            };
          } catch (error) {
            console.error(`PDF preview URL error (${material._id}):`, error);
            return {
              id: material._id,
              url: null,
            };
          }
        }),
      );
      const urlMap = {};
      results.forEach(({ id, url }) => {
        if (url) {
          urlMap[id] = url;
        }
      });
      setPreviewUrls(urlMap);
    } finally {
      setPreviewLoading(false);
    }
  };
  useEffect(() => {
    loadMaterials();
  }, [role, verificationStatus]);
  const handleCloseVideo = () => {
    setSelectedVideo(null);
  };
  const handleClosePdf = () => {
    setSelectedPdf(null);
    setSelectedPdfUrl("");
  };
  useEffect(() => {
    if (!selectedPdf && !selectedVideo) {
      return;
    }
    const handleEscape = (event) => {
      if (event.key !== "Escape") {
        return;
      }
      if (selectedPdf) {
        handleClosePdf();
      }
      if (selectedVideo) {
        handleCloseVideo();
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selectedPdf, selectedVideo]);
  const subjects = useMemo(() => {
    return [
      ...new Set(materials.map((material) => material.subject).filter(Boolean)),
    ];
  }, [materials]);
  const categories = useMemo(() => {
    return [
      ...new Set(
        materials.map((material) => material.category).filter(Boolean),
      ),
    ];
  }, [materials]);
  const filteredMaterials = useMemo(() => {
    const query = search.trim().toLowerCase();
    return materials.filter((material) => {
      const matchesSearch =
        !query ||
        [
          material.title,
          material.description,
          material.subject,
          material.category,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const matchesSubject =
        subjectFilter === "all" || material.subject === subjectFilter;
      const matchesCategory =
        categoryFilter === "all" || material.category === categoryFilter;
      const matchesAccess =
        accessFilter === "all" || material.access === accessFilter;
      return (
        matchesSearch && matchesSubject && matchesCategory && matchesAccess
      );
    });
  }, [materials, search, subjectFilter, categoryFilter, accessFilter]);
  const totalPages = Math.ceil(filteredMaterials.length / itemsPerPage);
  const paginatedMaterials = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredMaterials.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredMaterials, currentPage]);
  useEffect(() => {
    setCurrentPage(1);
  }, [search, subjectFilter, categoryFilter, accessFilter]);
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);
  const clearFilters = () => {
    setSearch("");
    setSubjectFilter("all");
    setCategoryFilter("all");
    setAccessFilter("all");
    setCurrentPage(1);
  };
  const hasActiveFilters =
    Boolean(search) ||
    subjectFilter !== "all" ||
    categoryFilter !== "all" ||
    accessFilter !== "all";
  return (
    <>
      <Helmet>
        <title>Vəsaitlər</title>
      </Helmet>
      <style>{MATERIALS_STYLES}</style>
      <main className="materials-page" aria-busy={loading}>
        <section
          className="materials-container"
          aria-labelledby="materials-heading"
        >
          <div className="materials-heading-row">
            <span className="materials-heading-icon" aria-hidden="true">
              <FiFileText size={23} />
            </span>
            <h1 id="materials-heading">Vəsaitlər</h1>
            {!loading && !(error && !materials.length) && (
              <span className="materials-count" role="status">
                {filteredMaterials.length} vəsait
              </span>
            )}
          </div>

          {loading && (
            <div role="status" aria-label="Vəsaitlər yüklənir">
              <span className="materials-sr-only">Vəsaitlər yüklənir...</span>
              <div className="materials-skeleton-toolbar" aria-hidden="true" />
              <div className="materials-grid" aria-hidden="true">
                {Array.from({ length: itemsPerPage }, (_, index) => (
                  <div
                    className="materials-card materials-skeleton"
                    key={index}
                  >
                    <div className="materials-cover" />
                    <div className="materials-card-content">
                      <div className="materials-skeleton-line" />
                      <div className="materials-card-footer">
                        <div className="materials-skeleton-line materials-skeleton-short" />
                        <div className="materials-download" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && error && !materials.length && (
            <div className="materials-state materials-state-error" role="alert">
              <span className="materials-state-icon" aria-hidden="true">
                <FiAlertCircle size={26} />
              </span>
              <h2>Materialları yükləmək olmadı</h2>
              <p>{error}</p>
              <button
                type="button"
                onClick={loadMaterials}
                className="materials-button materials-button-primary"
              >
                <FiRefreshCw size={17} aria-hidden="true" />
                Yenidən yoxla
              </button>
            </div>
          )}

          {!loading && !(error && !materials.length) && (
            <>
              <div className="materials-toolbar">
                <div className="materials-search">
                  <FiSearch size={19} aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Vəsait axtar..."
                    aria-label="Vəsait axtar"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters((prev) => !prev)}
                  aria-expanded={showFilters}
                  aria-controls="materials-filters"
                  className={`materials-button materials-filter-toggle ${showFilters ? "is-open" : ""}`}
                >
                  <FiFilter size={18} aria-hidden="true" />
                  <span>Filtrlər</span>
                  {hasActiveFilters && (
                    <span
                      className="materials-filter-indicator"
                      aria-label="Aktiv filtr"
                    >
                      !
                    </span>
                  )}
                  <FiChevronDown
                    size={16}
                    className="materials-chevron"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {showFilters && (
                <div className="materials-filters" id="materials-filters">
                  <div className="materials-field">
                    <label htmlFor="materials-subject">Fənn</label>
                    <select
                      id="materials-subject"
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
                  <div className="materials-field">
                    <label htmlFor="materials-category">Kateqoriya</label>
                    <select
                      id="materials-category"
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
                  <div className="materials-field">
                    <label htmlFor="materials-access">Giriş</label>
                    <select
                      id="materials-access"
                      value={accessFilter}
                      onChange={(event) => setAccessFilter(event.target.value)}
                    >
                      <option value="all">Hamısı</option>
                      <option value="public">Açıq</option>
                      <option value="private">Gizli</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    disabled={!hasActiveFilters}
                    className="materials-button materials-clear"
                  >
                    Filtrləri təmizlə
                  </button>
                </div>
              )}

              {error && materials.length > 0 && (
                <div className="materials-error-banner" role="alert">
                  <FiAlertCircle size={18} aria-hidden="true" />
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => setError("")}
                    aria-label="Xəta bildirişini bağla"
                  >
                    <FiX size={18} aria-hidden="true" />
                  </button>
                </div>
              )}

              {hasActiveFilters && (
                <p className="materials-filter-note">Filtrlənmiş nəticələr</p>
              )}

              {filteredMaterials.length === 0 ? (
                <div className="materials-state">
                  <span className="materials-state-icon" aria-hidden="true">
                    <FiFileText size={26} />
                  </span>
                  <h2>Vəsait tapılmadı</h2>
                  <p>
                    Axtarış və ya filtr seçimlərinə uyğun vəsait mövcud deyil.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="materials-button materials-button-primary"
                    >
                      Filtrləri təmizlə
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="materials-grid">
                    {paginatedMaterials.map((material) => {
                      const pdfUrl = previewUrls[material._id];
                      const hasPdf = Boolean(
                        material.fileKey || material.fileName,
                      );
                      return (
                        <AnimatedMaterialCard
                          key={material._id}
                          material={material}
                          hasPdf={hasPdf}
                          pdfUrl={pdfUrl}
                        />
                      );
                    })}
                  </div>
                  {totalPages > 1 && (
                    <nav
                      className="materials-pagination"
                      aria-label="Vəsait səhifələri"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        disabled={currentPage === 1}
                        aria-label="Əvvəlki səhifə"
                      >
                        <span aria-hidden="true">‹</span>
                      </button>
                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1,
                      ).map((page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => setCurrentPage(page)}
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
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages),
                          )
                        }
                        disabled={currentPage === totalPages}
                        aria-label="Növbəti səhifə"
                      >
                        <span aria-hidden="true">›</span>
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
export default Show;
