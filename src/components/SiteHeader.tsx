"use client";

import { useLanguage } from "./LanguageProvider";
import { ArrowUpRight, Menu, X } from "lucide-react";
import React, { useState } from "react";
import { STUDIO_SITE_INFO } from "@/data/kasongan";

interface SiteHeaderProps {
  darkSurface: boolean;
  activeChapter: string;
  onNavigateSection: (hash: string) => void;
}

const chapters = [
  ["galeri-3d", "Galeri"],
  ["anatomi", "Struktur"],
  ["proses", "Proses"],
  ["katalog", "Katalog"],
  ["lokasi", "Lokasi"],
] as const;

export function SiteHeader({ darkSurface, activeChapter, onNavigateSection }: SiteHeaderProps) {
  const { t, language, changeLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const go = (id: string) => {
    setOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`studio-topbar ${activeChapter === "galeri-3d" ? "is-gallery" : "is-scrolled"} ${darkSurface ? "is-dark-surface" : ""}`}
      onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <div className="studio-topbar-inner">
        <button className="wordmark" onClick={() => go("galeri-3d")}>
          <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M62 46C58 14 193 5 195 32Q195 42 175 52C159 71 195 84 212 111C155 74 86 153 42 110C59 82 92 80 79 62Q63 57 62 46ZM89 43C90 53 168 44 168 34C168 24 88 33 89 43ZM37 130C91 177 189 71 220 134C226 165 183 205 160 214H93Q36 183 37 130ZM69 232Q128 217 187 232Q128 247 69 232Z"/>
          </svg>
          {STUDIO_SITE_INFO.brandName}
        </button>
        <nav id="main-nav" className={open ? "is-open" : ""} aria-label={t("Navigasi utama")}>
          {chapters.map(([id, label]) => (
            <button key={id} aria-current={activeChapter === id ? "location" : undefined} onClick={() => go(id)}>
              {t(label)}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={t("Bahasa")}>
            <button type="button" lang="id" aria-label="Bahasa Indonesia" title="Bahasa Indonesia"
              aria-pressed={language === "id"} onClick={() => changeLanguage("id")}>ID</button>
            <span aria-hidden="true">/</span>
            <button type="button" lang="en" aria-label="English" title="English"
              aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
          </div>
          <button className="studio-header-cta" onClick={() => go("pesan")}>
            {t("Pesan")}
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        </div>
        <button className="menu-toggle" aria-label={open ? t("Tutup menu") : t("Buka menu")} aria-controls="main-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
