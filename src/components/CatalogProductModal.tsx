"use client";

import { categories } from "@/data/english";
import { useLanguage } from "./LanguageProvider";
import { X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  assetPath,
  CatalogEntry,
  FinishId,
  ModelId,
  SizeId,
} from "@/data/kasongan";
import { formatRupiahRange } from "@/lib/estimator";
import { CatalogModelViewer } from "./CatalogModelViewer";

interface CatalogProductModalProps {
  item: CatalogEntry;
  initialFinishId: FinishId;
  onClose: () => void;
  onEstimateOrder: (modelId: ModelId, finishId: FinishId, sizeId: SizeId) => void;
  onGoToLocation: () => void;
}

export function CatalogProductModal({
  item,
  initialFinishId,
  onClose,
  onEstimateOrder,
  onGoToLocation,
}: CatalogProductModalProps) {
  const { t, data, en, language, locale } = useLanguage();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [finishId, setFinishId] = useState<FinishId>(initialFinishId);
  const modelSpec = item.studioModelId ? data.models[item.studioModelId] : null;
  const [sizeId, setSizeId] = useState<SizeId>(modelSpec?.defaultSize ?? "M");

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const activeFinish = data.finishes[finishId];
  const activeSizeSpec = modelSpec ? modelSpec.sizes[sizeId] : null;
  const imageSrc = assetPath(`/images/collection/${item.silhouetteType}.webp`);
  const imageAlt = `${t("Ilustrasi 3D")} ${item.name}`;

  const adjustedMin = activeSizeSpec
    ? Math.round((activeSizeSpec.basePriceMin * activeFinish.priceMultiplier) / 1000) * 1000
    : 0;
  const adjustedMax = activeSizeSpec
    ? Math.round((activeSizeSpec.basePriceMax * activeFinish.priceMultiplier) / 1000) * 1000
    : 0;

  return createPortal(
    <div
      className="catalog-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="catalog-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-modal-title"
        data-lenis-prevent
      >
        <div className="catalog-modal-visual" data-lenis-prevent>
          <CatalogModelViewer
            modelId={item.silhouetteType}
            finishId={finishId}
            fallbackImageSrc={imageSrc}
            fallbackImageAlt={imageAlt}
          />
        </div>

        <div className="catalog-modal-body">
          <div className="catalog-modal-top">
            <button
              ref={closeBtnRef}
              type="button"
              className="catalog-modal-close"
              aria-label={t("Tutup detail produk")}
              onClick={onClose}
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>

          <div className="catalog-modal-scroll" data-lenis-prevent>
            <span className="section-kicker catalog-modal-kicker">
              {en ? categories[item.category] : item.category}
            </span>

            <h2 id="catalog-modal-title" className="catalog-modal-title">
              {item.name}
            </h2>

            <p className="catalog-modal-price tabular-nums">
              {modelSpec && t("Harga dasar") + " · "}{item.priceRangeLabel}
            </p>

            <p className="catalog-modal-desc">
              {modelSpec ? modelSpec.description : item.note}
            </p>

            <dl className="catalog-modal-specs">
              <div className="catalog-modal-spec-row">
                <dt>{t("Ukuran")}</dt>
                <dd className="tabular-nums">{item.sizeRangeLabel}</dd>
              </div>
              <div className="catalog-modal-spec-row">
                <dt>{t("Penempatan")}</dt>
                <dd>{item.placement}</dd>
              </div>
              {modelSpec && activeSizeSpec && (
                <div className="catalog-modal-spec-row">
                  <dt>{t("Berat & dimensi")} ({sizeId})</dt>
                  <dd className="tabular-nums">
                    {activeSizeSpec.dimensionsCm} · {activeSizeSpec.weightKg.toLocaleString(locale)} kg
                  </dd>
                </div>
              )}
            </dl>

            <div className="catalog-modal-group">
              <div className="catalog-modal-group-head">
                <span className="catalog-modal-group-label">{modelSpec ? t("Finishing") : t("Pratinjau warna")}</span>
                <span className="catalog-modal-group-value">{activeFinish.name}</span>
              </div>
              <div
                className="swatches catalog-modal-swatches"
                role="group"
                aria-label={t("Pilih finishing model 3D")}
              >
                {Object.values(data.finishes).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={f.name}
                    aria-pressed={f.id === finishId}
                    title={f.name}
                    onClick={() => setFinishId(f.id)}
                  >
                    <span style={{ backgroundColor: f.swatchHex }} />
                  </button>
                ))}
              </div>
              {modelSpec && <p className="catalog-modal-care-note">{activeFinish.careNote}</p>}
            </div>

            {modelSpec && activeSizeSpec ? (
              <>
                <div className="catalog-modal-group">
                  <div className="catalog-modal-group-head">
                    <span className="catalog-modal-group-label">{t("Pilih ukuran")}</span>
                    <span className="catalog-modal-group-value tabular-nums">
                      {formatRupiahRange(adjustedMin, adjustedMax, language)}
                    </span>
                  </div>
                  <div
                    className="catalog-modal-size-tabs"
                    role="group"
                    aria-label={t("Pilih ukuran produk")}
                  >
                    {(["S", "M", "L"] as SizeId[]).map((sId) => {
                      const spec = modelSpec.sizes[sId];
                      return (
                        <button
                          key={sId}
                          type="button"
                          className="catalog-size-btn"
                          aria-pressed={sizeId === sId}
                          onClick={() => setSizeId(sId)}
                        >
                          <strong>{sId}</strong>
                          <span className="tabular-nums">
                            {spec.measureLabel.replace("Tinggi ", "T ").replace("Height ", "H ").replace("Diameter ", "Ø ")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="catalog-modal-actions">
                  <button
                    type="button"
                    className="catalog-modal-primary-btn"
                    onClick={() => onEstimateOrder(modelSpec.id, finishId, sizeId)}
                  >
                    {t("Hitung estimasi pesanan")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="catalog-modal-reference-note">
                  {t("Konfirmasi pilihan warna, ukuran, dan harga langsung dengan perajin di Kasongan.")}
                </div>
                <div className="catalog-modal-actions">
                  <button
                    type="button"
                    className="catalog-modal-primary-btn"
                    onClick={onGoToLocation}
                  >
                    {t("Lihat lokasi sentra")}
                  </button>
                  <button
                    type="button"
                    className="catalog-modal-secondary-btn"
                    onClick={onClose}
                  >
                    {t("Tutup")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
