"use client";

import { useLanguage } from "./LanguageProvider";
import { ChevronDown, MapPin } from "lucide-react";
import React, { useState } from "react";
import { STUDIO_SITE_INFO } from "@/data/kasongan";

export function LocationFaqFooter() {
  const { t, data, en } = useLanguage();
  const [openFaqId, setOpenFaqId] = useState<string>(data.faqs[0].id);

  return (
    <footer className="footer-obsidian-section" id="lokasi">
      <div className="container">
        <div className="faq-ledger-grid">
          <div>
            <h2 className="editorial-display-dark">
              {t("Tanya jawab")}
            </h2>
            <div className="faq-hairline-list">
              {data.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="faq-hairline-item">
                    <button
                      type="button"
                      className="faq-hairline-trigger"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === faq.id ? "" : faq.id))
                      }
                    >
                      <span>{faq.question}</span>
                      <ChevronDown aria-hidden="true" size={16} />
                    </button>
                    <div
                      id={`faq-panel-${faq.id}`}
                      className={`faq-hairline-answer-shell${isOpen ? " is-open" : ""}`}
                      aria-hidden={!isOpen}
                    >
                      <div className="faq-hairline-answer-inner">
                        <p className="faq-hairline-answer">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside
            className="location-hairline-panel"
            aria-label={t("Informasi Sentra Kasongan dan Purwarupa")}
          >
            <div className="location-panel-top">
              <h3>{t("Sentra Gerabah Kasongan")}</h3>
              <span className="location-coords tabular-nums">
                7°50&apos;42&quot;S 110°20&apos;10&quot;E
              </span>
            </div>
            <p className="location-address-line">
              <MapPin aria-hidden="true" size={18} />
              <span>
                {en ? "Kasongan, Bangunjiwo, Kasihan, Bantul, Yogyakarta, Indonesia." : STUDIO_SITE_INFO.heritageFacts.village + ", DI Yogyakarta."}
              </span>
            </p>
            <p>
              <strong>{t("Jam buka showroom umum:")}</strong> {en ? "· Daily, 8 am–4 pm (UTC+7)" : STUDIO_SITE_INFO.openHours}
            </p>
            <p>
              {STUDIO_SITE_INFO.brandName} {t("adalah purwarupa untuk VibeIT UII 2026. Informasi sentra berasal dari sumber publik. Harga yang tercantum merupakan perkiraan.")}
            </p>
            <div>
              <a
                href={STUDIO_SITE_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-obsidian-line"
              >
                {t("Lihat Peta Sentra Kasongan")}
              </a>
            </div>
          </aside>
        </div>

        <div className="studio-footer-bar">
          <div>
            <strong>{STUDIO_SITE_INFO.brandName}</strong> · {t("Arsip 3D Gerabah Kasongan, Bantul")}
          </div>
          <nav className="studio-footer-links" aria-label={t("Tautan bawah halaman")}>
            <a href="#galeri-3d">{t("Panggung 3D")}</a>
            <a href="#anatomi">{t("Anatomi")}</a>
            <a href="#proses">{t("Proses 5 Tahap")}</a>
            <a href="#katalog">{t("Katalog")}</a>
            <a href="#pesan">{t("Hitung Pesanan")}</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
