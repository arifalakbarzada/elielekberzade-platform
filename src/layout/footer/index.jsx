import React from "react";

import {
    FaWhatsapp,
    FaFacebookF,
    FaInstagram,
    FaTiktok,
    FaTelegramPlane,
    FaYoutube
} from "react-icons/fa";

const socialLinks = [
    {
        href: "https://wa.me/994708565416",
        label: "WhatsApp",
        Icon: FaWhatsapp
    },
    {
        href: "https://www.facebook.com/Eli220394/",
        label: "Facebook",
        Icon: FaFacebookF
    },
    {
        href: "https://www.instagram.com/eli__elekberzade/",
        label: "Instagram",
        Icon: FaInstagram
    },
    {
        href: "https://www.tiktok.com/@eli_elekberzadee",
        label: "TikTok",
        Icon: FaTiktok
    },
    {
        href: "https://t.me/mentiq_informatika_1",
        label: "Telegram",
        Icon: FaTelegramPlane
    },
    {
        href: "https://youtube.com/@magistroltm?si=C3BSRrF4xj-NmLgv",
        label: "YouTube",
        Icon: FaYoutube
    }
];

export default function Footer() {
    return (
        <footer className="mt-auto border-t border-solid border-green-100 bg-[#14a34a]">
            <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
                <div className="grid grid-cols-2 items-center gap-x-3 gap-y-1 lg:grid-cols-[1fr_auto_1fr]">

                    {/* Brend */}
                    <div className="flex min-w-0 items-center gap-2">
                        <p className="m-0 text-xs text-white">
                            © {new Date().getFullYear()}{" "}
                            <span className="font-semibold tracking-tight text-[#ffffff]">
                                Magistr OL
                            </span>
                        </p>
                    </div>

                    {/* Sosial şəbəkələr */}
                    <nav
                        aria-label="Sosial şəbəkələr"
                        className="col-span-2 row-start-2 flex flex-wrap items-center justify-center gap-1 lg:col-span-1 lg:col-start-2 lg:row-start-1"
                    >
                        {socialLinks.map(({ href, label, Icon }) => (
                            <a
                                key={label}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                title={label}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#ffffff]! no-underline transition-colors hover:bg-[#86efac]/30 hover:text-[#16a34a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] motion-reduce:transition-none"
                            >
                                <Icon
                                    size={16}
                                    aria-hidden="true"
                                />
                            </a>
                        ))}
                    </nav>

                    {/* Müəllif */}
                    <a
                        href="https://github.com/arifalakbarzada"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="col-start-2 row-start-1 min-w-0 justify-self-end rounded-md py-2 text-right text-[11px] leading-4 text-gray-500 no-underline transition-colors hover:text-[#16a34a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] lg:col-start-3"
                    >
                        <span className="text-white">
                            Developed by{" "}
                        </span>

                        <span className=" font-semibold text-[#ffffff]">
                            Arif Alakbarzada
                        </span>
                    </a>
                </div>
            </div>
        </footer>
    );
}