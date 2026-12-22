"use client";

import { english } from "@/data/english";
import { useLanguage } from "./LanguageProvider";
import { ArrowDown, Layers, Rotate3d } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
  assetPath,
  FinishId,
  MODEL_ORDER,
  ModelId,
} from "@/data/kasongan";

const descriptions: Record<ModelId, string> = {
  "guci-ukir": "Relief bunga melingkari badan guci. Dua pegangan melengkung membingkai tutupnya yang meruncing.",
  "vas-minimalis": "Lilit rotan menghiasi leher vas yang ramping. Mulutnya yang sempit menahan satu atau dua tangkai bunga.",
  "pot-tatakan": "Bibir lebar memudahkan pot diangkat. Tatakan di bawahnya menampung air sehabis menyiram tanaman.",
  "kendi-tradisional": "Badan membulat dan leher ramping membuat kendi mudah digenggam saat menuang air lewat ceratnya.",
};

interface GalleryStageSectionProps {
  modelId: ModelId;
  onJumpToModel: (id: ModelId) => void;
  finishId: FinishId;
  onChangeFinish: (id: FinishId) => void;
  onDragRotate: (deltaRad: number) => void;
  onGoToStructure: () => void;
  ready: boolean;
  webglFallback: boolean;
}

export function GalleryStageSection({
  modelId,
  onJumpToModel,
  finishId,
  onChangeFinish,
  onDragRotate,
  onGoToStructure,
  webglFallback, ready,
}: GalleryStageSectionProps) {
  const { t, data, en } = useLanguage();
  const [dragging, setDragging] = useState<boolean>(false);
  const lastPointerXRef = useRef<number | null>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const previousModel = useRef(modelId);

  useEffect(() => {
    if (previousModel.current === modelId) return;
    previousModel.current = modelId;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = introRef.current?.animate(
      [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
      { duration: 500, easing: "cubic-bezier(.22,.68,.25,1)" }
    );
    return () => animation?.cancel();
  }, [modelId]);

  const model = data.models[modelId];
  const finish = data.finishes[finishId];
  const currentIdx = MODEL_ORDER.indexOf(modelId);
  const words = model.name.split(" ");
  const breakAt = en ? english.models[modelId].titleBreak : words.length - 1;

  function stepModel(direction: -1 | 1) {
    const nextIdx = (currentIdx + direction + MODEL_ORDER.length) % MODEL_ORDER.length;
    onJumpToModel(MODEL_ORDER[nextIdx]);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button, a, input")) return;
    lastPointerXRef.current = event.clientX;
    if (!ready || webglFallback) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || lastPointerXRef.current === null) return;
    const dx = event.clientX - lastPointerXRef.current;
    lastPointerXRef.current = event.clientX;
    onDragRotate(dx * 0.009);
  }

  function handlePointerEnd() {
    lastPointerXRef.current = null;
    setDragging(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("input, select, textarea")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepModel(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepModel(1);
    }
  }

  return (
    <section id="galeri-3d" className="scroll-stage-runway" aria-labelledby="gallery-vessel-title">
      <div className="scroll-stage-sticky" onKeyDown={handleKeyDown}>
        <div
          className="turntable"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onLostPointerCapture={handlePointerEnd}
          style={{ cursor: !ready || webglFallback ? "auto" : dragging ? "grabbing" : "grab" }}
        >
          {!ready && <span className="stage-loading" role="status">{t("Memuat gerabah…")}</span>}
          {webglFallback && (
            <img className="fallback-art" src={assetPath(`/images/collection/${modelId}.webp`)} alt={model.name} />
          )}
        </div>
        <div className="hero-copy">
          <div className="provenance">Kasongan, Bantul</div>
          <div ref={introRef} className="hero-intro" aria-live="polite">
            <h1 id="gallery-vessel-title" data-model={modelId}>
              {words.slice(0, breakAt).join(" ")} <em>{words.slice(breakAt).join(" ")}</em>
            </h1>
            <p>{en ? english.models[modelId].intro : descriptions[modelId]}</p>
          </div>
          <div className="swatches" role="group" aria-label={t("Pilih permukaan gerabah")}>
            {Object.values(data.finishes).map(f => (
              <button key={f.id} aria-label={f.name} aria-pressed={f.id === finishId}
                title={f.name} onClick={() => onChangeFinish(f.id)}>
                <span style={{ backgroundColor: f.swatchHex }} />
              </button>
            ))}
            <span className="finish-caption" aria-live="polite">{finish.shortName}</span>
          </div>
          <button className="structure-link" onClick={onGoToStructure}>
            <Layers aria-hidden="true" size={20} /> {t("Lihat struktur")}
          </button>
        </div>
        <div className="model-strip" role="group" aria-label={t("Koleksi gerabah")}>
          {MODEL_ORDER.map(id => (
            <button key={id} aria-pressed={modelId === id} aria-label={`${t("Lompat ke")} ${data.models[id].name}`}
              title={data.models[id].name} onClick={() => onJumpToModel(id)}>
              <img src={assetPath(`/images/collection/${id}.webp`)} alt="" draggable="false" />
            </button>
          ))}
        </div>
        {ready && !webglFallback && (
          <span className="turn-hint" aria-hidden="true">
            <Rotate3d size={22} />
            {t("Seret untuk memutar")}
          </span>
        )}
        <div className="gallery-base">
          <button className="scroll-cue" onClick={() => currentIdx === MODEL_ORDER.length - 1 ? onGoToStructure() : stepModel(1)}>
            <ArrowDown size={22} aria-hidden="true" />
            {t("Gulir untuk menjelajah")}
          </button>
          <div className="folio tabular-nums">
            <span>{model.indexLabel}</span>
            <div><i style={{ transform: `scaleX(${(currentIdx + 1) / MODEL_ORDER.length})` }} /></div>
            04
          </div>
        </div>
      </div>
    </section>
  );
}
