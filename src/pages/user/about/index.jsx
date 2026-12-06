import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiBookOpen,
  FiCalendar,
  FiChevronRight,
  FiDownload,
  FiHome,
  FiMapPin,
  FiMonitor,
  FiPlay,
  FiShare2,
  FiUsers,
} from "react-icons/fi";
import {
  FaFacebookF,
  FaInstagram,
  FaTelegramPlane,
  FaWhatsapp,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa";

// Şəkilləri və keçidləri yalnız bu konfiqurasiyadan dəyişmək kifayətdir.
// portraitUrl: müəllifin real foto URL-i və ya /images/about/portrait.jpg kimi statik yol.
// covers / thumbnails: hər kitab və video üçün ayrıca statik şəkil URL-i.
// bookLinks: kitab üzlüyünə klik zamanı açılacaq ünvan; “Kitaba bax” mətni göstərilmir.
// Sosial keçidlərə şəxsi profilinizin tam https:// ünvanını yazın.
// Boş keçidlər deaktiv qalır. Nümunə portret real müəllifin fotosu deyil.
// Şəkil verilmədikdə təsdiqlənmiş dizayndakı nümunə vizual göstərilir.
export const ABOUT_CONFIG = {
  homeUrl: "/student",
  pdfUrl: "", // İzahlı Məntiq Kitabının PDF ünvanı və ya tətbiqdaxili yolu.
  mapUrl: "https://maps.app.goo.gl/q4DaUSZkZNFQJtcBA", // Magistr OL Gənclik–Nərimanov filialının dəqiq xəritə keçidi.
  facebookUrl: "https://www.facebook.com/Eli220394/",
  instagramUrl: "https://www.instagram.com/eli__elekberzade/",
  tiktokUrl: "https://www.tiktok.com/@eli_elekberzadee",
  youtubeUrl: "https://youtube.com/@magistroltm?si=C3BSRrF4xj-NmLgv",
  telegramUrl: "https://t.me/mentiq_informatika_1",
  whatsappUrl: "https://wa.me/994708565416",
  video7Url: "https://youtube.com/live/y3x4ki__5Ys",
  video12Url: "https://youtube.com/live/EITOwaIXnqs",
  portraitUrl: "",
  covers: {
    logic40: "/images/pdfs/40testforlogic.PNG",
    golden1000: "/images/pdfs/1000goldcover.PNG",
    explained: "/images/pdfs/explainedlogicbook.PNG",
    logic: "/images/pdfs/logicbookcover.PNG",
    informatics: "/images/pdfs/infobookcover.PNG",
  },
  thumbnails: { seven: "/images/videos/7.jpg.jpeg", twelve: "/images/videos/12.jpg.jpeg" },
  bookLinks: {
    logic40: "",
    golden1000: "",
    explained: "", // Boş olduqda pdfUrl istifadə edilir.
    logic: "",
    informatics: "",
  },
};

const authoredBooks = [
  {
    id: "logic40",
    title: "Məntiq 40 Sınaq",
    detail: "40 sınaq · 2 000 sual",
    note: "Magistratura və dövlət qulluğu",
    cover: (
      <>
        MƏNTİQ
        <br />
        40 SINAQ
      </>
    ),
    printing: true,
  },
  {
    id: "golden1000",
    title: "İnformatikadan 1000 Qızıl Qayda",
    detail: "Qaydalar və aydın izahlar",
    note: "Magistratura, dövlət qulluğu və abituriyentlər",
    cover: (
      <>
        İNFORMATİKADAN<strong>1000</strong>
        <em>QIZIL QAYDA</em>
      </>
    ),
  },
  {
    id: "explained",
    title: "İzahlı Məntiq Kitabı",
    detail: "6 mövzunun ətraflı izahı",
    cover: (
      <>
        İZAHLI
        <br />
        MƏNTİQ
        <br />
        KİTABI
      </>
    ),
    pdf: true,
  },
];

const coauthoredBooks = [
  {
    id: "logic",
    title: "Magistr OL Məntiq",
    detail: "3 000-dən çox test",
    note: "Mövzular, model testlər və cavablar",
    cover: (
      <>
        Magistr OL
        <br />
        MƏNTİQ
      </>
    ),
  },
  {
    id: "informatics",
    title: "Magistr OL İnformatika",
    detail: "2 000-dən çox test · 10+ model test",
    note: "Nəzəriyyə, testlər və cavablar",
    cover: (
      <>
        Magistr OL
        <br />
        İNFORMATİKA
      </>
    ),
  },
];

// Yalnız tətbiqdaxili yollar və HTTP(S) keçidləri qəbul edilir.
function safeHref(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (/^\/(?!\/)/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

function ActionLink({ href, className = "", children, label }) {
  const url = safeHref(href);
  if (!url) {
    return (
      <span
        className={`${className} ae-unavailable`}
        role="link"
        aria-disabled="true"
        aria-label={
          label ? `${label} — keçid tezliklə əlavə olunacaq` : undefined
        }
        title="Keçid tezliklə əlavə olunacaq"
      >
        {children}
      </span>
    );
  }
  if (url.startsWith("/"))
    return (
      <Link to={url} className={className} aria-label={label}>
        {children}
      </Link>
    );
  return (
    <a
      href={url}
      className={className}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

function OptionalImage({ src, alt, fallback }) {
  const [failedSrc, setFailedSrc] = useState(null);
  return src && failedSrc !== src ? (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  ) : (
    fallback
  );
}

function EducationIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m2 8 10-5 10 5-10 5L2 8Z" />
      <path d="M6 10v7c3.6 2.4 8.4 2.4 12 0v-7M22 8v7" />
    </svg>
  );
}

function VideoScreenIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="2" y="3" width="20" height="14" rx="1" />
      <path d="M8 21h8m-4-4v4" />
      <path d="m10 7 5 3-5 3z" fill="currentColor" strokeWidth="1" />
    </svg>
  );
}

function Section({ id, icon: Icon, title, note, children }) {
  return (
    <section className="ae-section" aria-labelledby={id}>
      <div className="ae-section-heading">
        <div className="ae-heading-label">
          <Icon aria-hidden="true" />
          <h2 id={id}>{title}</h2>
        </div>
        {note && <p>{note}</p>}
      </div>
      {children}
    </section>
  );
}

// Təsdiqlənmiş dizayndakı statik nümunələr. Real şəkillər ABOUT_CONFIG-dən verilir.
const ARTWORK_REGIONS = {
  portrait: [34, 77, 167, 168],
  logic40: [63, 747, 164, 192],
  golden1000: [298, 747, 152, 192],
  explained: [520, 747, 161, 192],
  logic: [46, 1117, 61, 90],
  informatics: [390, 1117, 81, 90],
  seven: [32, 1269, 334, 109],
  twelve: [382, 1269, 325, 109],
  sevenMobile: [753, 1212, 246, 74],
  twelveMobile: [753, 1323, 246, 71],
};

function ReferenceArtwork({ name, label, className = "" }) {
  const [x, y, width, height] = ARTWORK_REGIONS[name];
  return (
    <svg
      className={`ae-reference-art ${className}`}
      viewBox={`${x} ${y} ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <svg
        x={x}
        y={y}
        width={width}
        height={height}
        viewBox={`${x} ${y} ${width} ${height}`}
        overflow="hidden"
        preserveAspectRatio="none"
      >
        <image href={REFERENCE_IMAGE} x="0" y="0" width="1024" height="1536" />
      </svg>
    </svg>
  );
}

function BookCover({ book, src, href }) {
  return (
    <ActionLink
      href={href}
      className="ae-book-cover-link"
      label={`${book.title} — keçid`}
    >
      <div className={`ae-cover-slot ae-cover-slot--${book.id}`}>
        <OptionalImage
          src={src}
          alt={`${book.title} — kitab üzlüyü`}
          fallback={
            <ReferenceArtwork
              name={book.id}
              label={`${book.title} — kitab üzlüyü`}
            />
          }
        />
      </div>
    </ActionLink>
  );
}

function VideoArtwork({ video, src }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const custom = Boolean(src) && src !== failedSrc;

  return (
    <div className={custom ? "ae-video-preview" : "ae-video-art"}>
      <style>{`
        .ae-video-preview {
          position: relative;
          display: block;
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border-radius: 8px;
          background: #edf4f1;
        }
        .ae-video-preview > .ae-video-preview-image {
          position: static;
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          object-fit: contain;
          transition: transform .5s ease-out;
        }
        .ae-video-preview-shade {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(to top, rgba(0, 0, 0, .4), transparent 65%);
        }
        .ae-video-preview-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .ae-video-preview-play {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: rgba(255, 255, 255, .95);
          color: #152420;
          box-shadow: 0 10px 24px rgba(4, 38, 26, .16);
          transition: transform .3s ease, background-color .3s ease, color .3s ease;
        }
        .ae-video-preview-play > svg { margin-left: 3px; }
        .ae-video-preview-duration {
          position: absolute;
          right: 10px;
          bottom: 10px;
          padding: 3px 7px;
          border-radius: 5px;
          background: rgba(0, 0, 0, .8);
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.4;
          pointer-events: none;
        }
        @media (hover: hover) {
          .ae-video-link:hover .ae-video-preview-image { transform: scale(1.05); }
          .ae-video-link:hover .ae-video-preview-play {
            transform: scale(1.05);
            background: #ff0000;
            color: #fff;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ae-video-preview > .ae-video-preview-image,
          .ae-video-preview .ae-video-preview-play,
          .ae-video-link:hover .ae-video-preview-image,
          .ae-video-link:hover .ae-video-preview-play {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {custom ? (
        <>
          <img
            className="ae-video-preview-image"
            src={src}
            alt={video.title || "Video"}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(src)}
          />
          <span className="ae-video-preview-shade" aria-hidden="true" />
          <span className="ae-video-preview-overlay" aria-hidden="true">
            <span className="ae-video-preview-play">
              <FiPlay size={22} fill="currentColor" />
            </span>
          </span>
          <span className="ae-video-preview-duration">{video.duration}</span>
        </>
      ) : (
        <>
          <ReferenceArtwork name={video.id} className="ae-art-desktop" />
          <ReferenceArtwork
            name={`${video.id}Mobile`}
            className="ae-art-mobile"
          />
        </>
      )}
    </div>
  );
}


export default function About({ config = {} }) {
  const settings = {
    ...ABOUT_CONFIG,
    ...config,
    covers: { ...ABOUT_CONFIG.covers, ...config.covers },
    thumbnails: { ...ABOUT_CONFIG.thumbnails, ...config.thumbnails },
    bookLinks: { ...ABOUT_CONFIG.bookLinks, ...config.bookLinks },
  };
  const videos = [
    {
      id: "seven",
      headline: (
        <>
          7 SAAT
          <br />
          MƏNTİQ
        </>
      ),
      title: "7 saatlıq canlı dərs",
      duration: "7:00:00",
      href: settings.video7Url,
    },
    {
      id: "twelve",
      headline: (
        <>
          12 SAAT
          <br />
          CANLI DƏRS
        </>
      ),
      title: "12 saatlıq canlı dərs",
      duration: "12:00:00",
      href: settings.video12Url,
    },
  ];

  return (
    <div className="ae-about">
      <style>{ABOUT_STYLES}</style>
      <div className="ae-container">

        <header className="ae-intro">
          <div className="ae-avatar">
            <OptionalImage
              src={settings.portraitUrl}
              alt="Əli Ələkbərzadə"
              fallback={
                <ReferenceArtwork
                  name="portrait"
                  label="Nümunə portret — real foto konfiqurasiyadan əlavə edilir"
                />
              }
            />
          </div>
          <div className="ae-intro-title">
            <p className="ae-eyebrow">MÜƏLLİM VƏ MÜƏLLİF</p>
            <h1>Əli Ələkbərzadə</h1>
            <p className="ae-subtitle">Məntiq və informatika müəllimi</p>
          </div>
          <p className="ae-intro-description">
            Magistratura hazırlığı, dərs vəsaitləri və peşəkar ixtisas seçimi
            sahəsində fəaliyyət göstərir.
          </p>
          <div className="ae-tags" aria-label="Fəaliyyət sahələri">
            <span>Məntiq</span>
            <span>İnformatika</span>
            <span>İxtisas seçimi</span>
          </div>
          <p className="ae-since">
            <FiCalendar aria-hidden="true" />
            2016-cı ildən tədris fəaliyyəti
          </p>
        </header>

        <Section
          id="ae-education"
          icon={EducationIcon}
          title="Təhsil və pedaqoji fəaliyyət"
        >
          <div className="ae-education-grid">
            <article className="ae-education-item">
              <p className="ae-years">2013–2017</p>
              <h3>Bakalavr</h3>
              <p>Proseslərin avtomatlaşdırılması mühəndisliyi</p>
              <p>Azərbaycan Neft və Sənaye Universiteti</p>
            </article>
            <article className="ae-education-item">
              <p className="ae-years">2017–2019</p>
              <h3>Magistratura</h3>
              <p>Tətbiqi riyaziyyat</p>
              <p>Azərbaycan Neft və Sənaye Universiteti</p>
            </article>
          </div>
          <div className="ae-teaching">
            <FiBookOpen aria-hidden="true" />
            <div>
              <h3>2016-cı ildən Magistr OL Tədris Mərkəzində</h3>
              <p>Məntiq və informatika üzrə tədris fəaliyyəti.</p>
            </div>
          </div>
        </Section>

        <Section
          id="ae-formats"
          icon={VideoScreenIcon}
          title="Dərslər və tədris formatları"
        >
          <div className="ae-format-grid">
            <article className="ae-format-card">
              <FiMapPin className="ae-format-icon" aria-hidden="true" />
              <div>
                <h3>Əyani dərslər</h3>
                <p>Məntiq</p>
                <p>Magistr OL · Gənclik–Nərimanov filialı</p>
                <ActionLink
                  href={settings.mapUrl}
                  className="ae-button ae-button-outline"
                  label="Filiala xəritədə bax"
                >
                  Xəritədə bax <FiArrowUpRight aria-hidden="true" />
                </ActionLink>
              </div>
            </article>
            <article className="ae-format-card">
              <VideoScreenIcon className="ae-format-icon" aria-hidden="true" />
              <div>
                <h3>Onlayn dərslər</h3>
                <p>Məntiq və informatika</p>
                <div className="ae-tags ae-format-tags">
                  <span>Videodərslər</span>
                  <span>Zoom</span>
                </div>
              </div>
            </article>
          </div>
        </Section>

        <Section
          id="ae-books"
          icon={FiBookOpen}
          title="Müəllifi olduğu vəsaitlər"
        >
          <div className="ae-books-grid">
            {authoredBooks.map((book) => (
              <article className="ae-book-card" key={book.id}>
                <BookCover
                  book={book}
                  src={settings.covers[book.id]}
                  href={
                    settings.bookLinks[book.id] ||
                    (book.pdf ? settings.pdfUrl : "")
                  }
                />
                <div className="ae-book-info">
                  <h3>{book.title}</h3>
                  <p>{book.detail}</p>
                  {book.printing && (
                    <span className="ae-print-badge">Çap mərhələsində</span>
                  )}
                  {book.note && <p className="ae-book-note">{book.note}</p>}
                  {book.pdf && (
                    <ActionLink
                      href={settings.pdfUrl}
                      className="ae-button ae-button-primary"
                      label="İzahlı Məntiq Kitabının PDF-ni ödənişsiz əldə et"
                    >
                      <FiDownload aria-hidden="true" />
                      PDF-i ödənişsiz əldə et
                    </ActionLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="ae-coauthors"
          icon={FiUsers}
          title="Həmmüəllifi olduğu vəsaitlər"
          note="DİM proqramına uyğun hazırlanmış dərsliklər"
        >
          <div className="ae-coauthors-grid">
            {coauthoredBooks.map((book) => (
              <article className="ae-coauthor-card" key={book.id}>
                <BookCover
                  book={book}
                  src={settings.covers[book.id]}
                  href={
                    settings.bookLinks[book.id] ||
                    (book.pdf ? settings.pdfUrl : "")
                  }
                />
                <div>
                  <h3>{book.title}</h3>
                  <p>{book.detail}</p>
                  <p>{book.note}</p>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="ae-videos"
          icon={VideoScreenIcon}
          title="Videodərslər və canlı yayımlar"
          note="2017-ci ildən YouTube-da tələbələrlə"
        >
          <div className="ae-videos-grid">
            {videos.map((video) => (
              <article className="ae-video-card" key={video.id}>
                <ActionLink
                  href={video.href}
                  className="ae-video-link"
                  label={`${video.title} — YouTube-da izlə`}
                >
                  <VideoArtwork
                    video={video}
                    src={settings.thumbnails[video.id]}
                  />
                  <div className="ae-video-caption">
                    <h3>{video.title}</h3>
                  </div>
                </ActionLink>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="ae-social"
          icon={FiShare2}
          title="Sosial mediada izləyin"
          note="Təhsil yenilikləri və dərs prosesindən paylaşımlar."
        >
          <div className="ae-social-grid">
            <ActionLink
              href={settings.facebookUrl}
              className="ae-social-link"
              label="Facebook"
            >
              <FaFacebookF className="ae-facebook" aria-hidden="true" />
              Facebook
            </ActionLink>
            <ActionLink
              href={settings.instagramUrl}
              className="ae-social-link"
              label="Instagram"
            >
              <FaInstagram className="ae-instagram" aria-hidden="true" />
              Instagram
            </ActionLink>
            <ActionLink
              href={settings.tiktokUrl}
              className="ae-social-link"
              label="TikTok"
            >
              <FaTiktok className="ae-tiktok" aria-hidden="true" />
              TikTok
            </ActionLink>
            <ActionLink
              href={settings.youtubeUrl}
              className="ae-social-link"
              label="YouTube"
            >
              <FaYoutube className="ae-youtube" aria-hidden="true" />
              YouTube
            </ActionLink>
            <ActionLink
              href={settings.telegramUrl}
              className="ae-social-link"
              label="Telegram"
            >
              <FaTelegramPlane className="ae-telegram" aria-hidden="true" />
              Telegram
            </ActionLink>
            <ActionLink
              href={settings.whatsappUrl}
              className="ae-social-link"
              label="WhatsApp"
            >
              <FaWhatsapp className="ae-whatsapp" aria-hidden="true" />
              WhatsApp
            </ActionLink>
          </div>
        </Section>
      </div>
    </div>
  );
}

/* Embedded Inter font license:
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

const ABOUT_STYLES = String.raw`
@font-face {
  font-family: AliAboutInter;
  src: url("/fonts/inter-400.woff") format("woff");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: AliAboutInter;
  src: url("/fonts/inter-600.woff") format("woff");
  font-weight: 600;
  font-display: swap;
}
@font-face {
  font-family: AliAboutInter;
  src: url("/fonts/inter-700.woff") format("woff");
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: AliAboutInter;
  src: url("/fonts/inter-800.woff") format("woff");
  font-weight: 800;
  font-display: swap;
}
.ae-about {
  --ae-green: #008456;
  --ae-ink: #101718;
  --ae-muted: #515b6c;
  --ae-line: #e9edf0;
  --ae-mint: #eaf8f2;
  background: #fff !important;
  color: var(--ae-ink);
  font-family: AliAboutInter, Inter, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.55;
  min-width: 0;
  width: 100%;
  text-align: left;
}
.ae-about * {
  box-sizing: border-box;
}
.ae-about :where(h1, h2, h3, p) {
  margin: 0;
}
.ae-about a {
  color: inherit;
  text-decoration: none;
}
.ae-about :where(a, button):focus-visible {
  outline: 3px solid #008456;
  outline-offset: 5px;
  border-radius: 5px;
}
.ae-about svg {
  flex-shrink: 0;
}
.ae-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 22px 32px 32px;
}
.ae-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ae-muted);
  margin-bottom: 30px;
}
.ae-breadcrumb a {
  display: flex;
  padding: 4px;
}
.ae-breadcrumb svg {
  width: 15px;
  height: 15px;
}
.ae-intro {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  column-gap: 30px;
  row-gap: 10px;
  padding: 0 0 30px;
}
.ae-avatar {
  grid-column: 1;
  grid-row: 1/5;
  width: 174px;
  height: 174px;
  align-self: center;
  border: 9px solid #f3fbf7;
  border-radius: 50%;
  background: #e1f5ec;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: #005c43;
  font-size: 60px;
  font-weight: 600;
  letter-spacing: -5px;
}
.ae-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ae-intro-title {
  grid-column: 2;
  min-width: 0;
}
.ae-eyebrow {
  color: var(--ae-green);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  margin-bottom: 4px !important;
}
.ae-about h1 {
  font-size: clamp(28px, 3.2vw, 46px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -1.4px;
  overflow-wrap: anywhere;
}
.ae-subtitle {
  font-size: 21px;
  line-height: 1.4;
  margin-top: 5px !important;
}
.ae-intro-description {
  grid-column: 2;
  max-width: 650px;
  font-size: 15px;
  color: #354052;
}
.ae-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  grid-column: 2;
  align-items: center;
}
.ae-tags span {
  display: inline-flex;
  align-items: center;
  background: var(--ae-mint);
  color: #005c43;
  padding: 5px 14px;
  border-radius: 50px;
  font-size: 12px;
  line-height: 1.5;
}
.ae-since {
  grid-column: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ae-muted);
  font-size: 13px;
}
.ae-since svg {
  width: 18px;
  height: 18px;
}
.ae-section {
  border-top: 1px solid var(--ae-line);
  padding: 24px 0;
}
.ae-section:last-child {
  padding-bottom: 0;
}
.ae-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.ae-heading-label {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}
.ae-heading-label > svg {
  width: 26px;
  height: 26px;
  color: var(--ae-green);
  stroke-width: 2.1;
}
.ae-about h2 {
  font-size: 20px;
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: -0.5px;
}
.ae-section-heading > p {
  font-size: 12px;
  color: var(--ae-muted);
}
.ae-about h3 {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: -0.25px;
}
.ae-education-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  padding: 4px 8px 24px;
}
.ae-education-item {
  position: relative;
  border-left: 1px solid #9edbc1;
  padding: 0 0 0 25px;
  min-width: 0;
}
.ae-education-item:before {
  content: "";
  position: absolute;
  left: -6px;
  top: 7px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #009262;
}
.ae-education-item p {
  font-size: 14px;
  color: var(--ae-muted);
  margin-top: 3px;
}
.ae-education-item .ae-years {
  font-size: 15px;
  color: #273144;
  margin: 0 0 2px;
}
.ae-teaching {
  display: flex;
  gap: 17px;
  align-items: center;
  background: #eef9f4;
  border-radius: 8px;
  padding: 16px 20px;
}
.ae-teaching > svg {
  width: 28px;
  height: 28px;
  color: var(--ae-green);
}
.ae-teaching h3 {
  font-size: 15px;
  color: #005b3c;
}
.ae-teaching p {
  font-size: 13px;
  color: var(--ae-muted);
  margin-top: 3px;
}
.ae-format-grid,
.ae-coauthors-grid,
.ae-videos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.ae-format-card {
  display: flex;
  gap: 20px;
  border: 1px solid var(--ae-line);
  border-radius: 9px;
  padding: 22px;
  min-width: 0;
}
.ae-format-card > div {
  min-width: 0;
}
.ae-format-icon {
  width: 34px;
  height: 34px;
  color: var(--ae-green);
  margin-top: 1px;
}
.ae-format-card p {
  color: var(--ae-muted);
  font-size: 14px;
  margin-top: 3px;
}
.ae-format-tags {
  margin-top: 13px;
}
.ae-format-tags span {
  border-radius: 9px;
  font-size: 14px;
}
.ae-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 5px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  line-height: 1.45;
}
.ae-button svg {
  width: 16px;
  height: 16px;
}
.ae-button-outline {
  border: 1px solid var(--ae-green);
  color: #006c46 !important;
  margin-top: 10px;
}
.ae-button-primary {
  color: #fff !important;
  background: #008456;
  margin-top: 12px;
}
.ae-books-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.ae-book-card {
  border: 1px solid var(--ae-line);
  border-radius: 9px;
  overflow: hidden;
  background: #fff;
  min-width: 0;
  padding: 13px;
}
.ae-cover-slot {
  height: 235px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fbfa;
  border-radius: 4px;
  padding: 2px 10px 10px;
  margin-bottom: 12px;
}
.ae-cover-slot img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.ae-book-cover {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 152px;
  height: 215px;
  padding: 21px 12px 10px 20px;
  color: #005542;
  background: linear-gradient(100deg, #e3eae5, #f9faf6 48%, #e1e8e3);
  box-shadow: 3px 5px 9px #183d2420;
  border-radius: 2px 3px 3px 2px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.ae-book-cover:before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 12px;
  background: linear-gradient(
    90deg,
    #00422c,
    #00855b 35%,
    #51b190 70%,
    #005a3d
  );
  border-right: 1px solid #ffffff65;
  z-index: 2;
}
.ae-book-cover small {
  font-size: 7px;
  font-weight: 700;
  margin-bottom: 21px;
  position: relative;
  z-index: 1;
}
.ae-cover-title {
  font-size: 20px;
  line-height: 1.15;
  font-weight: 800;
  position: relative;
  z-index: 1;
  letter-spacing: -0.5px;
}
.ae-cover-shape {
  position: absolute;
  inset: 58% -1px -1px;
  background: linear-gradient(135deg, #8bd7b7, #087853 65%, #005e42);
  clip-path: polygon(0 0, 48% 50%, 100% 7%, 100% 100%, 0 100%);
  z-index: 0;
}
.ae-book-cover--golden1000 {
  background: linear-gradient(125deg, #005a49, #003b33);
  color: #fff;
}
.ae-book-cover--golden1000 .ae-cover-title {
  font-size: 10px;
  letter-spacing: 0;
}
.ae-cover-title strong {
  font-size: 43px;
  display: block;
  line-height: 1.15;
}
.ae-cover-title em {
  font-size: 17px;
  color: #f1ce75;
  font-style: normal;
}
.ae-book-cover--golden1000 .ae-cover-shape {
  opacity: 0.15;
}
.ae-cover-monitor {
  font-size: 39px;
  margin-top: 18px;
  color: #a1cdbd;
  z-index: 1;
}
.ae-book-cover--explained {
  color: #0c3932;
}
.ae-book-cover--explained:before {
  background: linear-gradient(90deg, #bac2bd, #f5f5f0, #aeb9b3);
}
.ae-book-cover--explained .ae-cover-title {
  font-family: Georgia, serif;
  font-size: 22px;
}
.ae-book-info p {
  color: var(--ae-muted);
  font-size: 13px;
  margin-top: 5px;
  line-height: 1.5;
}
.ae-book-info .ae-book-note {
  font-size: 12px;
  margin-top: 7px;
}
.ae-print-badge {
  display: inline-block;
  color: #895014;
  background: #fff2d1;
  border-radius: 30px;
  padding: 3px 10px;
  font-size: 12px;
  margin-top: 5px;
}
.ae-coauthor-card {
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid var(--ae-line);
  border-radius: 9px;
  padding: 14px;
  min-width: 0;
}
.ae-coauthor-card > div:last-child {
  min-width: 0;
}
.ae-coauthor-card p {
  font-size: 12px;
  color: var(--ae-muted);
  margin-top: 4px;
}
.ae-coauthor-card .ae-cover-slot {
  width: 65px;
  height: 88px;
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  background: transparent;
  overflow: hidden;
}
.ae-coauthor-card .ae-book-cover {
  width: 57px;
  height: 82px;
  padding: 12px 4px 3px 9px;
}
.ae-coauthor-card .ae-book-cover:before {
  width: 5px;
}
.ae-coauthor-card .ae-book-cover small {
  font-size: 4px;
  margin-bottom: 9px;
}
.ae-coauthor-card .ae-cover-title {
  font-size: 7px;
  letter-spacing: 0;
  line-height: 1.6;
}
.ae-book-cover--logic {
  background: linear-gradient(130deg, #064a63, #08709c);
  color: #fff;
}
.ae-book-cover--informatics {
  background: linear-gradient(130deg, #005543, #00775a);
  color: #fff;
}
.ae-video-link {
  display: block;
}
.ae-video-art {
  position: relative;
  aspect-ratio: 2.16;
  isolation: isolate;
  overflow: hidden;
  border-radius: 8px;
  background: linear-gradient(125deg, #006752, #279779 58%, #bce4ce);
  display: flex;
  align-items: center;
  padding: 20px;
}
.ae-video-art:before {
  content: "";
  position: absolute;
  inset: -30% 12% -40% 58%;
  background: #d7f2df88;
  transform: rotate(28deg);
  z-index: -1;
}
.ae-video-art--twelve {
  background: linear-gradient(135deg, #003d32, #007958 58%, #a4dbc0);
}
.ae-video-art > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}
.ae-video-headline {
  font-size: clamp(24px, 3vw, 39px);
  line-height: 1.06;
  font-weight: 800;
  letter-spacing: -0.8px;
  color: #fff;
  text-shadow: 0 2px 4px #002c2740;
  z-index: 1;
}
.ae-video-illustration {
  margin-left: auto;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #b1e2cbb0;
  color: #006047;
  width: 100px;
  height: 100px;
  font-size: 75px;
  flex-shrink: 0;
}
.ae-video-illustration > svg {
  width: 70px;
  height: 70px;
}
.ae-play {
  position: absolute;
  left: 58%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #fff;
  color: #005c43;
  box-shadow: 0 2px 9px #003c3529;
  z-index: 2;
}
.ae-play svg {
  width: 22px;
  height: 22px;
  fill: currentColor;
  margin-left: 3px;
}
.ae-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: #003b31e8;
  border-radius: 4px;
  padding: 1px 5px;
  color: #fff;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  z-index: 2;
}
.ae-video-caption {
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ae-video-caption span {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #00734b;
}
.ae-social-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.ae-social-link {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 13px;
  border: 1px solid #a6dcc9;
  border-radius: 6px;
  min-height: 45px;
  font-size: 14px;
  font-weight: 600;
  color: #006341 !important;
}
.ae-social-link svg {
  width: 24px;
  height: 24px;
}
.ae-youtube {
  color: #f01727;
}
.ae-instagram {
  color: #dc2386;
}
.ae-tiktok {
  color: #101718;
}
.ae-unavailable {
  cursor: default;
}
@media (hover: hover) {
  .ae-about a.ae-button-outline:hover,
  .ae-about a.ae-social-link:hover {
    background: #effaf5;
  }
  .ae-about a.ae-button-primary:hover {
    background: #006d48;
  }
  .ae-about a.ae-video-link:hover h3 {
    color: #008456;
  }
}
@container ae-about (min-width: 601px) and (max-width: 900px) {
  .ae-container {
    padding: 20px 24px;
  }
  .ae-intro {
    grid-template-columns: 145px minmax(0, 1fr);
    column-gap: 24px;
  }
  .ae-avatar {
    width: 140px;
    height: 140px;
    font-size: 50px;
  }
  .ae-about h1 {
    font-size: 34px;
  }
  .ae-subtitle {
    font-size: 18px;
  }
  .ae-format-card {
    padding: 17px;
    gap: 13px;
  }
  .ae-books-grid {
    gap: 14px;
  }
  .ae-book-card {
    padding: 10px;
  }
  .ae-cover-slot {
    height: 213px;
    padding: 2px 0 10px;
  }
  .ae-book-cover {
    height: 198px;
    width: 139px;
  }
  .ae-video-art {
    padding: 15px;
  }
  .ae-video-headline {
    font-size: 28px;
  }
  .ae-video-illustration {
    width: 72px;
    height: 72px;
    font-size: 58px;
  }
  .ae-video-illustration > svg {
    width: 55px;
    height: 55px;
  }
  .ae-section-heading > p {
    padding-left: 39px;
  }
}
@container ae-about (max-width: 600px) {
  .ae-container {
    padding: 17px 18px 24px;
  }
  .ae-breadcrumb {
    font-size: 11px;
    margin-bottom: 22px;
  }
  .ae-intro {
    grid-template-columns: 82px minmax(0, 1fr);
    column-gap: 15px;
    row-gap: 12px;
    padding-bottom: 20px;
  }
  .ae-avatar {
    grid-row: 1;
    width: 82px;
    height: 82px;
    border-width: 6px;
    font-size: 32px;
    letter-spacing: -3px;
  }
  .ae-intro-title {
    align-self: center;
  }
  .ae-eyebrow {
    font-size: 9px;
  }
  .ae-about h1 {
    font-size: clamp(21px, 5.7vw, 32px);
    letter-spacing: -0.8px;
  }
  .ae-subtitle {
    font-size: 12px;
    margin-top: 5px !important;
  }
  .ae-intro-description,
  .ae-intro > .ae-tags,
  .ae-since {
    grid-column: 1/-1;
  }
  .ae-intro-description {
    font-size: 13px;
  }
  .ae-tags {
    gap: 7px;
  }
  .ae-tags span {
    font-size: 11px;
    padding: 4px 12px;
  }
  .ae-since {
    font-size: 12px;
    gap: 9px;
  }
  .ae-since svg {
    width: 16px;
    height: 16px;
  }
  .ae-section {
    padding: 19px 0;
  }
  .ae-section-heading {
    gap: 4px;
    margin-bottom: 14px;
  }
  .ae-heading-label {
    gap: 10px;
  }
  .ae-heading-label > svg {
    width: 22px;
    height: 22px;
  }
  .ae-about h2 {
    font-size: 17px;
    letter-spacing: -0.4px;
  }
  .ae-section-heading > p {
    padding-left: 32px;
    font-size: 11px;
  }
  .ae-education-grid {
    grid-template-columns: 1fr;
    gap: 22px;
    padding: 0 6px 18px;
  }
  .ae-education-item {
    padding-left: 22px;
  }
  .ae-education-item p {
    font-size: 12px;
  }
  .ae-education-item .ae-years {
    font-size: 13px;
  }
  .ae-about h3 {
    font-size: 14px;
  }
  .ae-teaching {
    padding: 12px;
    gap: 12px;
  }
  .ae-teaching > svg {
    width: 23px;
    height: 23px;
  }
  .ae-teaching h3 {
    font-size: 12px;
  }
  .ae-teaching p {
    font-size: 11px;
  }
  .ae-format-grid,
  .ae-coauthors-grid,
  .ae-videos-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .ae-format-card {
    padding: 16px;
    gap: 15px;
  }
  .ae-format-icon {
    width: 29px;
    height: 29px;
  }
  .ae-format-card p {
    font-size: 12px;
  }
  .ae-button {
    font-size: 11px;
    min-height: 36px;
    padding: 7px 12px;
  }
  .ae-format-tags {
    margin-top: 10px;
  }
  .ae-format-tags span {
    font-size: 12px;
    padding: 5px 12px;
  }
  .ae-books-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .ae-book-card {
    display: grid;
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 12px;
    padding: 10px;
    align-items: center;
  }
  .ae-cover-slot {
    height: 119px;
    margin: 0;
    padding: 0;
    background: transparent;
  }
  .ae-book-cover {
    width: 78px;
    height: 110px;
    padding: 13px 6px 6px 12px;
  }
  .ae-book-cover:before {
    width: 7px;
  }
  .ae-book-cover small {
    font-size: 4px;
    margin-bottom: 12px;
  }
  .ae-cover-title {
    font-size: 11px;
    letter-spacing: -0.2px;
  }
  .ae-book-cover--golden1000 .ae-cover-title {
    font-size: 5px;
  }
  .ae-cover-title strong {
    font-size: 25px;
  }
  .ae-cover-title em {
    font-size: 9px;
  }
  .ae-cover-monitor {
    font-size: 23px;
    margin-top: 8px;
  }
  .ae-book-cover--explained .ae-cover-title {
    font-size: 13px;
  }
  .ae-book-info p {
    font-size: 12px;
    margin-top: 3px;
  }
  .ae-book-info .ae-book-note {
    font-size: 11px;
    line-height: 1.4;
    margin-top: 5px;
  }
  .ae-book-info .ae-button {
    margin-top: 7px;
    width: 100%;
    gap: 5px;
  }
  .ae-print-badge {
    font-size: 11px;
    padding: 2px 9px;
  }
  .ae-coauthor-card {
    padding: 10px;
    gap: 13px;
  }
  .ae-coauthor-card p {
    font-size: 11px;
  }
  .ae-coauthor-card .ae-cover-slot {
    width: 53px;
    height: 73px;
  }
  .ae-coauthor-card .ae-book-cover {
    width: 48px;
    height: 69px;
  }
  .ae-coauthor-card .ae-cover-title {
    font-size: 6px;
  }
  .ae-video-art {
    aspect-ratio: 2.65;
    padding: 16px;
  }
  .ae-video-headline {
    font-size: clamp(26px, 7.8vw, 42px);
  }
  .ae-video-illustration {
    width: 76px;
    height: 76px;
    font-size: 60px;
  }
  .ae-video-illustration > svg {
    width: 57px;
    height: 57px;
  }
  .ae-play {
    width: 41px;
    height: 41px;
  }
  .ae-duration {
    font-size: 11px;
    bottom: 6px;
    right: 6px;
  }
  .ae-video-caption {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
    padding-top: 7px;
  }
  .ae-video-caption h3 {
    font-size: 12px;
  }
  .ae-video-caption span {
    font-size: 11px;
  }
  .ae-social-grid {
    gap: 9px;
  }
  .ae-social-link {
    min-height: 42px;
    gap: 7px;
    font-size: 11px;
  }
  .ae-social-link svg {
    width: 19px;
    height: 19px;
  }
}
@container ae-about (max-width: 360px) {
  .ae-container {
    padding-left: 13px;
    padding-right: 13px;
  }
  .ae-intro {
    grid-template-columns: 70px minmax(0, 1fr);
    gap: 11px;
  }
  .ae-avatar {
    width: 70px;
    height: 70px;
    font-size: 29px;
  }
  .ae-about h1 {
    font-size: 20px;
  }
  .ae-subtitle {
    font-size: 11px;
  }
  .ae-book-card {
    grid-template-columns: 75px minmax(0, 1fr);
    gap: 9px;
    padding: 8px;
  }
  .ae-book-info .ae-button {
    font-size: 10px;
    padding: 7px 6px;
  }
  .ae-social-grid {
    gap: 6px;
  }
  .ae-social-link {
    gap: 5px;
    font-size: 10px;
  }
  .ae-social-link svg {
    width: 17px;
    height: 17px;
  }
}

@container ae-about (max-width: 600px) {
  .ae-video-headline { font-size: clamp(22px, 6.5vw, 34px); }
  .ae-play { left: 62%; }
}

.ae-about{container-type:inline-size;container-name:ae-about;background:#fff;--ae-ink:#080b0d;--ae-muted:#50586b}
.ae-container{max-width:1100px;padding:20px 32px 24px}
.ae-about h1{font-size:clamp(40px,5.1cqw,58px);letter-spacing:-1.8px;line-height:1.1}
.ae-intro{grid-template-columns:24% minmax(0,1fr);column-gap:26px;row-gap:10px;padding-bottom:28px}
.ae-avatar{width:100%;height:auto;aspect-ratio:1;max-width:215px;font-size:70px;border-width:10px}
.ae-subtitle{font-size:23px;line-height:1.35}
.ae-intro-description{font-size:16px;line-height:1.5}
.ae-about h2{font-size:21px;line-height:1.35;letter-spacing:-.55px}
.ae-section{padding:22px 0}
.ae-section-heading{margin-bottom:17px}
.ae-about h3{font-size:16px}
.ae-education-item p{font-size:14px}
.ae-education-grid{padding-bottom:22px}
.ae-format-card{padding:21px 22px;min-height:154px;gap:20px}
.ae-format-icon{width:36px;height:36px}
.ae-book-card{padding:11px 13px 14px;background:linear-gradient(150deg,#fafbfd,#fff 78%)}
.ae-cover-slot{padding:0;margin:0 0 10px;height:auto;aspect-ratio:1.07;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:3px}
.ae-reference-art{display:block;overflow:hidden;width:100%;height:100%;flex-shrink:0}
.ae-cover-slot>.ae-reference-art,.ae-cover-slot>img{width:88%;height:100%;object-fit:contain}
.ae-book-info h3{font-size:16px;line-height:1.4;letter-spacing:-.35px}
.ae-book-info p{font-size:14px;line-height:1.45;margin-top:5px}
.ae-book-info .ae-book-note{font-size:13px}
.ae-book-info .ae-button-primary{width:100%;margin-top:12px;min-height:42px;font-size:12px;padding:8px 6px}
.ae-coauthor-card{padding:13px 14px;gap:16px;background:linear-gradient(130deg,#fcfdfe,#fff)}
.ae-coauthor-card .ae-cover-slot{width:76px;height:98px;aspect-ratio:auto}
.ae-coauthor-card .ae-cover-slot>.ae-reference-art,.ae-coauthor-card .ae-cover-slot>img{width:100%;height:100%}
.ae-coauthor-card p{font-size:13px;line-height:1.45}
.ae-video-art{padding:0;aspect-ratio:266/122;background:transparent;display:block;border-radius:8px;isolation:isolate}
.ae-video-art:before{display:none}
.ae-video-art>.ae-reference-art{position:absolute;inset:0}
.ae-art-mobile{display:none}
.ae-video-caption{gap:3px;padding-top:8px}
.ae-video-caption h3{font-size:15px}
.ae-video-caption span{font-size:14px}
.ae-social-link{min-height:46px;border-color:#abdccf}
@container ae-about (min-width:601px) and (max-width:900px){
 .ae-container{padding:16px 23px 24px}
 .ae-intro{grid-template-columns:24% minmax(0,1fr);column-gap:23px}
 .ae-avatar{width:100%;height:auto;font-size:58px;border-width:9px}
 .ae-about h1{font-size:clamp(36px,5.5cqw,49px)}
 .ae-subtitle{font-size:20px}
 .ae-intro-description{font-size:14px}
 .ae-about h2{font-size:19px}
 .ae-about h3{font-size:15px}
 .ae-format-card{padding:18px;gap:15px;min-height:145px}
 .ae-format-icon{width:29px;height:29px}
 .ae-format-card p{font-size:13px}
 .ae-section-heading>p{padding-left:0}
 .ae-books-grid{gap:17px}
 .ae-book-card{padding:10px 12px 13px}
 .ae-book-info h3{font-size:15px}
 .ae-book-info p{font-size:13px}
 .ae-book-info .ae-book-note{font-size:12px}
 .ae-book-info .ae-button-primary{font-size:11px;padding:8px 4px}
 .ae-coauthor-card{gap:12px;padding:12px}
 .ae-coauthor-card p{font-size:12px}
 .ae-coauthor-card .ae-cover-slot{width:65px;height:85px}
 .ae-video-caption h3{font-size:14px}
 .ae-video-caption span{font-size:13px}
}
@container ae-about (max-width:600px){
 .ae-container{padding:15px 19px 20px}
 .ae-breadcrumb{font-size:11px;margin-bottom:21px}
 .ae-intro{grid-template-columns:84px minmax(0,1fr);column-gap:14px;row-gap:10px;padding-bottom:18px}
 .ae-avatar{width:84px;height:84px;border-width:7px;font-size:38px;letter-spacing:-3px;grid-row:1}
 .ae-about h1{font-size:clamp(23px,7.2cqw,30px);letter-spacing:-1px;line-height:1.13}
 .ae-eyebrow{font-size:9px;margin-bottom:4px!important;letter-spacing:0}
 .ae-subtitle{font-size:13px;line-height:1.4;margin-top:5px!important}
 .ae-intro-description{font-size:14px;line-height:1.5}
 .ae-tags{gap:8px}
 .ae-tags span{font-size:12px;padding:4px 13px}
 .ae-since{font-size:12px;gap:9px}
 .ae-section{padding:15px 0}
 .ae-section-heading{margin-bottom:12px;gap:3px}
 .ae-about h2{font-size:18px;line-height:1.35;letter-spacing:-.55px}
 .ae-heading-label{gap:11px}
 .ae-heading-label>svg{width:23px;height:23px}
 .ae-section-heading>p{font-size:12px;padding-left:34px;line-height:1.45}
 .ae-about h3{font-size:15px;line-height:1.35}
 .ae-education-grid{padding:1px 7px 15px;gap:19px}
 .ae-education-item{padding-left:23px}
 .ae-education-item p{font-size:13px;line-height:1.45;margin-top:3px}
 .ae-education-item .ae-years{font-size:14px}
 .ae-teaching{padding:11px 12px;gap:12px;border-radius:6px}
 .ae-teaching h3{font-size:12px;line-height:1.4}
 .ae-teaching p{font-size:12px;line-height:1.4;margin-top:3px}
 .ae-format-grid{gap:12px}
 .ae-format-card{padding:15px 16px;gap:15px;min-height:0}
 .ae-format-icon{width:29px;height:29px}
 .ae-format-card p{font-size:13px;line-height:1.45}
 .ae-button-outline{min-height:34px;padding:6px 15px;margin-top:9px;font-size:12px}
 .ae-format-tags{margin-top:10px}
 .ae-format-tags span{font-size:13px}
 .ae-books-grid{gap:10px}
 .ae-book-card{grid-template-columns:82px minmax(0,1fr);gap:12px;padding:8px 10px;border-radius:7px}
 .ae-cover-slot{width:82px;height:105px;aspect-ratio:auto;margin:0;padding:0;background:transparent}
 .ae-cover-slot>.ae-reference-art,.ae-cover-slot>img{width:100%;height:100%}
 .ae-book-info h3{font-size:14px;line-height:1.35;letter-spacing:-.5px}
 .ae-book-info p{font-size:13px;line-height:1.4;margin-top:3px}
 .ae-book-info .ae-book-note{font-size:12px;line-height:1.4;margin-top:4px}
 .ae-print-badge{font-size:12px;line-height:1.4;padding:2px 10px;margin-top:4px}
 .ae-book-info .ae-button-primary{margin-top:7px;font-size:11px;min-height:38px;padding:7px 5px;gap:5px}
 .ae-coauthor-card{padding:8px 10px;gap:13px;border-radius:7px}
 .ae-coauthor-card .ae-cover-slot{width:62px;height:78px}
 .ae-coauthor-card h3{font-size:14px}
 .ae-coauthor-card p{font-size:12px;line-height:1.4;margin-top:4px}
 .ae-video-art{aspect-ratio:228/67;border-radius:6px}
 .ae-art-desktop{display:none}
 .ae-art-mobile{display:block}
 .ae-video-caption{gap:5px;padding-top:7px}
 .ae-video-caption h3{font-size:12px;letter-spacing:-.2px}
 .ae-video-caption span{font-size:11px}
 .ae-videos-grid{gap:17px}
 .ae-social-grid{gap:10px}
 .ae-social-link{min-height:40px;gap:7px;font-size:11px}
 .ae-social-link svg{width:21px;height:21px}
}
@container ae-about (max-width:360px){
 .ae-container{padding-left:14px;padding-right:14px}
 .ae-intro{grid-template-columns:73px minmax(0,1fr);column-gap:11px}
 .ae-avatar{width:73px;height:73px;font-size:33px}
 .ae-about h1{font-size:23px;letter-spacing:-1.1px}
 .ae-subtitle{font-size:11px}
 .ae-about h2{font-size:16px}
 .ae-intro-description{font-size:13px}
 .ae-book-card{grid-template-columns:71px minmax(0,1fr);gap:9px;padding:7px 8px}
 .ae-cover-slot{width:71px;height:96px}
 .ae-book-info h3{font-size:13px}
 .ae-book-info p{font-size:12px}
 .ae-book-info .ae-book-note{font-size:11px}
 .ae-book-info .ae-button-primary{font-size:10px}
 .ae-teaching h3{font-size:11px}
 .ae-teaching p{font-size:11px}
 .ae-social-grid{gap:7px}
 .ae-social-link{font-size:10px;gap:5px}
 .ae-social-link svg{width:18px;height:18px}
}

/* Final approved layout; scoped to the About component. */
.ae-about { background: #ffffff; min-height: 100vh; }
.ae-about .ae-container { max-width: 1100px; }
.ae-about .ae-avatar {
  border: 0;
  background: #edf0ef;
  max-width: 215px;
  aspect-ratio: 1;
}
.ae-about .ae-avatar > .ae-reference-art { width: 100%; height: 100%; }
.ae-about .ae-book-card,
.ae-about .ae-coauthor-card { background: #ffffff; }
.ae-about .ae-book-cover-link {
  display: block;
  min-width: 0;
  width: 100%;
  border-radius: 5px;
}
.ae-about .ae-book-cover-link .ae-cover-slot { margin-bottom: 10px; }
.ae-about .ae-coauthor-card > .ae-book-cover-link {
  flex: 0 0 76px;
  width: 76px;
}
.ae-about .ae-coauthor-card .ae-book-cover-link .ae-cover-slot { margin: 0; }
.ae-about .ae-book-cover-link .ae-reference-art { width: 100%; height: 100%; }
.ae-about .ae-book-info .ae-book-note { color: var(--ae-muted); }
.ae-about .ae-video-art > img { object-fit: contain; background: #ffffff; }
.ae-about .ae-video-art { aspect-ratio: 334 / 109; }
.ae-about .ae-social-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
.ae-about .ae-social-link {
  min-width: 0;
  min-height: 45px;
  padding: 8px 7px;
  gap: 8px;
  border-color: #b9ddd2;
  background: #ffffff;
  color: #17352f !important;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}
.ae-about .ae-social-link svg { width: 21px; height: 21px; }
.ae-about .ae-facebook { color: #1877f2; }
.ae-about .ae-instagram { color: #e1306c; }
.ae-about .ae-tiktok { color: #101010; }
.ae-about .ae-youtube { color: #ff0033; }
.ae-about .ae-telegram { color: #229ed9; }
.ae-about .ae-whatsapp { color: #16b85a; }
@container ae-about (min-width: 601px) and (max-width: 900px) {
  .ae-about .ae-coauthor-card > .ae-book-cover-link { flex-basis: 65px; width: 65px; }
  .ae-about .ae-social-grid { gap: 7px; }
  .ae-about .ae-social-link { gap: 5px; padding: 8px 4px; font-size: 10px; }
  .ae-about .ae-social-link svg { width: 18px; height: 18px; }
}
@container ae-about (max-width: 600px) {
  .ae-about .ae-video-art { aspect-ratio: 246 / 74; }
  .ae-about .ae-avatar { border: 0; }
  .ae-about .ae-book-cover-link .ae-cover-slot { margin: 0; }
  .ae-about .ae-coauthor-card > .ae-book-cover-link { flex-basis: 62px; width: 62px; }
  .ae-about .ae-social-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .ae-about .ae-social-link { min-height: 44px; gap: 6px; padding: 8px 5px; font-size: 11px; }
  .ae-about .ae-social-link svg { width: 19px; height: 19px; }
}
@container ae-about (max-width: 360px) {
  .ae-about .ae-social-grid { gap: 6px; }
  .ae-about .ae-social-link { gap: 4px; padding: 8px 3px; font-size: 10px; }
  .ae-about .ae-social-link svg { width: 17px; height: 17px; }
}
.ae-about .ae-video-art.ae-video-art--custom { aspect-ratio: 16 / 9; }

`;

// Təsdiqlənmiş dizaynın nümunə vizualları; real foto və üzlüklər ABOUT_CONFIG ilə dəyişdirilir.
const REFERENCE_IMAGE =
  "/images/pages/about.png";
