"use client";

import { categories } from "@/data/english";
import { useLanguage } from "./LanguageProvider";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  assetPath,
  CatalogEntry,
  FinishId,
  ModelId,
  SizeId,
} from "@/data/kasongan";
import { CatalogProductModal } from "./CatalogProductModal";

interface CatalogSectionProps {
  initialFinishId: FinishId;
  onEstimateOrder: (modelId: ModelId, finishId: FinishId, sizeId: SizeId) => void;
  onGoToLocation: () => void;
  onModalOpenChange?: (open: boolean) => void;
}

const CATEGORIES: Array<"Semua" | CatalogEntry["category"]> = [
  "Semua",
  "Dekorasi & Vas",
  "Pot & Taman",
  "Perabot Tradisional",
];

function SpecimenPosterCard({
  item,
  onSelect,
}: {
  item: CatalogEntry;
  onSelect: (item: CatalogEntry, triggerEl: HTMLButtonElement) => void;
}) {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const el = cardRef.current;
    if (
      !el ||
      window.innerWidth < 900 ||
      e.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = ((0.5 - py) * 4).toFixed(2);
    const ry = ((px - 0.5) * 5).toFixed(2);
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  function handlePointerLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  }

  return (
    <article className="collection-item">
      <div
        className="collection-photo"
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <img
          src={assetPath(`/images/collection/${item.silhouetteType}.webp`)}
          alt={`${t("Ilustrasi 3D")} ${item.name}`}
          width={800}
          height={880}
          loading="lazy"
        />
        <button
          type="button"
          aria-label={`${t("Buka model 3D dan detail")} ${item.name}`}
          onClick={(event) => onSelect(item, event.currentTarget)}
        >
          <span>{t("Lihat 3D")}</span>
        </button>
      </div>
      <h3>{item.name}</h3>
      <strong className="tabular-nums">{item.priceRangeLabel}</strong>
      <p>
        {item.sizeRangeLabel} · {item.placement}
      </p>
    </article>
  );
}

export function CatalogSection({
  initialFinishId,
  onEstimateOrder,
  onGoToLocation,
  onModalOpenChange,
}: CatalogSectionProps) {
  const { t, data, en } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | CatalogEntry["category"]
  >("Semua");
  const [activeItem, setActiveItem] = useState<CatalogEntry | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const filteredItems = useMemo(() => {
    return data.catalog.filter(
      (item) => selectedCategory === "Semua" || item.category === selectedCategory
    );
  }, [selectedCategory, data.catalog]);

  useEffect(() => {
    onModalOpenChange?.(Boolean(activeItem));
  }, [activeItem, onModalOpenChange]);

  const handleOpenItem = useCallback(
    (item: CatalogEntry, triggerEl: HTMLButtonElement) => {
      lastTriggerRef.current = triggerEl;
      setActiveItem(item);
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setActiveItem(null);
    const triggerEl = lastTriggerRef.current;
    if (triggerEl) {
      window.requestAnimationFrame(() => triggerEl.focus());
    }
  }, []);

  const handleEstimateOrder = useCallback(
    (modelId: ModelId, finishId: FinishId, sizeId: SizeId) => {
      setActiveItem(null);
      onEstimateOrder(modelId, finishId, sizeId);
    },
    [onEstimateOrder]
  );

  const handleGoToLocation = useCallback(() => {
    setActiveItem(null);
    onGoToLocation();
  }, [onGoToLocation]);

  return (
    <section
      id="katalog"
      className="catalog-stone-section"
      aria-labelledby="katalog-heading"
    >
      <div className="container">
        <div className="catalog-head-split">
          <div>
            <span className="section-kicker">{t("Katalog Kasongan")}</span>
            <h2 id="katalog-heading" className="poster-section-heading">
              {t("Koleksi gerabah")}
            </h2>
          </div>

          <div
            className="filter-tabs"
            role="group"
            aria-label={t("Filter kategori gerabah")}
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className="filter-tab-btn"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {en ? categories[category] : category}
              </button>
            ))}
          </div>
        </div>

        <div className="specimen-poster-grid">
          {filteredItems.map((item) => (
            <SpecimenPosterCard
              key={item.id}
              item={item}
              onSelect={handleOpenItem}
            />
          ))}
        </div>
      </div>

      {activeItem && (
        <CatalogProductModal
          item={activeItem}
          initialFinishId={activeItem.previewFinish ?? initialFinishId}
          onClose={handleCloseModal}
          onEstimateOrder={handleEstimateOrder}
          onGoToLocation={handleGoToLocation}
        />
      )}
    </section>
  );
}
