"use client";

import { useLanguage } from "./LanguageProvider";
import { ArrowUpRight } from "lucide-react";
import React from "react";
import {
  assetPath,
  FinishId,
  ModelId,
  SizeId,
} from "@/data/kasongan";

import { formatRupiah } from "@/lib/estimator";

interface AnatomyExplodeSectionProps {
  modelId: ModelId;
  sizeId: SizeId;
  finishId: FinishId;
  manualSeparated: boolean;
  webglFallback: boolean;
  onToggleSeparate: () => void;
  onProceedToOrder: () => void;
}

export function AnatomyExplodeSection({
  modelId,
  finishId,
  sizeId,
  manualSeparated,
  webglFallback,
  onToggleSeparate,
  onProceedToOrder,
}: AnatomyExplodeSectionProps) {
  const { t, data, language } = useLanguage();
  const model = data.models[modelId];
  const finish = data.finishes[finishId];

  const price = Math.round(model.sizes[sizeId].basePriceMin * finish.priceMultiplier / 1000) * 1000;

  const keyParts = model.layers.filter(
    (layer) => layer.id === "top" || layer.id === "body" || layer.id === "base"
  );

  return (
    <section
      id="anatomi"
      className="anatomy-section"
      aria-labelledby="anatomi-heading"
    >
      <div className="container anatomy-grid">
        <div className="anatomy-open-stage" aria-hidden="true">{webglFallback && <img src={assetPath(`/images/collection/${modelId}.webp`)} alt="" />}</div>

        <div className="anatomy-clean-copy">
          <span className="anatomy-chapter-tag tabular-nums">
            {model.indexLabel} · {t("STRUKTUR GERABAH")}
          </span>
          <h2 id="anatomi-heading" className="anatomy-title">
            {model.name}
          </h2>
          <p className="anatomy-lead">
            {finish.processNote}
          </p>

          <div className="anatomy-cta-row">
            {!webglFallback && <button
              type="button"
              className="anatomy-explode-pill"
              aria-pressed={manualSeparated}
              onClick={onToggleSeparate}
            >
              {manualSeparated ? t("Rapatkan kembali") : t("Pisahkan bagian")}
            </button>}
            <button
              type="button"
              className="hero-minimal-link"
              onClick={onProceedToOrder}
            >
              {sizeId} · {formatRupiah(price, language)} <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="anatomy-ledger-list">
            {keyParts.map((layer, idx) => (
              <div key={layer.id} className="anatomy-ledger-row">
                <div className="anatomy-story-head">
                  <span className="anatomy-row-num tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <strong className="anatomy-row-title">{layer.title}</strong>
                </div>
                <p className="anatomy-row-detail">{layer.summary}</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
