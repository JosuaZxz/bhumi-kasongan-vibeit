"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { BUYER_FAQS, CATALOG_ENTRIES, CRAFT_STAGES, POTTERY_FINISHES, POTTERY_MODELS } from "@/data/kasongan";
import { english, type Language } from "@/data/english";
import { translateEnglish, translateIndonesian } from "@/data/messages";

const storageKey = "bhumi-kasongan.language";
const LanguageContext = createContext<{
  language: Language;
  changeLanguage: (language: Language) => void;
} | null>(null);

const indonesian = {
  models: POTTERY_MODELS, finishes: POTTERY_FINISHES, catalog: CATALOG_ENTRIES,
  stages: CRAFT_STAGES, faqs: BUYER_FAQS,
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is missing");
  const en = context.language === "en";
  return {
    ...context, en,
    t: en ? translateEnglish : translateIndonesian,
    data: en ? english : indonesian,
    locale: en ? "en-US" : "id-ID",
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("id");
  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey) === "en") setLanguage("en");
    } catch { /* Storage is optional in private browsing. */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function changeLanguage(next: Language) {
    setLanguage(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch { /* Keep the selection for this visit. */ }
  }

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      <title>{language === "en"
        ? "Bhumi Kasongan | 3D Studio and Pottery Archive of Bantul"
        : "Bhumi Kasongan | Studio 3D dan Arsip Gerabah Bantul"}</title>
      <meta name="description" content={language === "en"
        ? "Explore Kasongan pottery from Bantul in 3D. Rotate each piece, see how it fits together, choose a finish and estimate delivery costs."
        : "Jelajahi gerabah Kasongan, Bantul dalam 3D. Putar bentuknya, lihat susunan tiap bagian, pilih warna, dan hitung perkiraan ongkir."} />
      <a href="#main-content" className="skip-link">
        {language === "en" ? "Skip to main content" : "Langsung ke konten utama"}
      </a>
      {children}
    </LanguageContext.Provider>
  );
}
