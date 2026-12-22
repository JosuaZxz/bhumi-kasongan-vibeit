"use client";

import { useLanguage } from "./LanguageProvider";
import React, { useEffect, useState } from "react";

interface CraftPreloaderProps {
  ready: boolean;
}

const CLAY_SHARD_POS = [
  { angle: 12, radius: 132, size: 11 },
  { angle: 72, radius: 152, size: 14 },
  { angle: 132, radius: 124, size: 11 },
  { angle: 192, radius: 146, size: 13 },
  { angle: 252, radius: 156, size: 14 },
  { angle: 312, radius: 130, size: 12 },
];

export function CraftPreloader({ ready }: CraftPreloaderProps) {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<"loading" | "burst" | "gone">("loading");
  const [progress, setProgress] = useState<number>(20);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("gone");
      return;
    }

    const start = performance.now();
    const duration = 280;
    let rafId = 0;
    let goneTimer = 0;
    let triggered = false;

    const triggerLeave = () => {
      if (triggered) return;
      triggered = true;
      setPhase("burst");
      goneTimer = window.setTimeout(() => setPhase("gone"), 300);
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.max(20, Math.round(eased * 100)));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (ready) {
        window.setTimeout(triggerLeave, 20);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const safetyTimer = window.setTimeout(triggerLeave, 720);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(goneTimer);
    };
  }, [ready]);

  if (phase === "gone") return null;

  const convergeScale = 1 - (progress / 100) * 0.72;

  return (
    <div
      className={`craft-preloader ${phase === "burst" ? "is-bursting" : ""}`}
      role="status"
      aria-label={t("Memuat studio 3D Bhumi Kasongan")}
    >
      <div className="preloader-top-bar">
        <span>BHUMI KASONGAN</span>
        <span className="tabular-nums">BANTUL, DIY</span>
        <button
          type="button"
          className="preloader-skip-btn"
          onClick={() => setPhase("gone")}
        >
          Lewati
        </button>
      </div>

      <div className="preloader-iris-wrap" aria-hidden="true">
        <div className="preloader-sunburst-ring" />
        <div
          className="preloader-shards-cluster"
          style={{
            transform: `scale(${convergeScale}) rotate(${(progress / 100) * 60}deg)`,
          }}
        >
          {CLAY_SHARD_POS.map((s) => (
            <span
              key={s.angle}
              className="preloader-shard-chip"
              style={{
                width: `${s.size}px`,
                height: `${Math.round(s.size * 1.3)}px`,
                transform: `rotate(${s.angle}deg) translateY(-${s.radius}px)`,
              }}
            />
          ))}
        </div>
        <div className="preloader-core-seal">
          <span className="preloader-seal-mark">BK</span>
        </div>
      </div>

      <div className="preloader-bottom-hud">
        <span className="preloader-caption">{t("Menyiapkan panggung 3D & tanah liat...")}</span>
        <div className="preloader-counter-group">
          <span className="preloader-counter tabular-nums">
            {String(progress).padStart(3, "0")}
          </span>
          <div className="preloader-hairline-track" aria-hidden="true">
            <div
              className="preloader-hairline-fill"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
