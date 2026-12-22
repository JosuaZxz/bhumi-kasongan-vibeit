"use client";

import { useLanguage } from "./LanguageProvider";
import React, { useCallback, useRef, useState } from "react";

interface TopScrollbarProps {
  darkSurface: boolean;
  trackRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLSpanElement | null>;
  onScrubToFraction: (fraction: number, options?: { immediate?: boolean }) => void;
  onStepScroll: (deltaY: number) => void;
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

function isPageScrollLocked(): boolean {
  const htmlOverflow = document.documentElement.style.overflow;
  const bodyOverflow = document.body.style.overflow;
  return (
    htmlOverflow === "hidden" ||
    bodyOverflow === "hidden" ||
    document.documentElement.scrollHeight <= window.innerHeight
  );
}

/** Interactive top-edge horizontal scrollbar styled as a full-width progress bar. */
export function TopScrollbar({
  darkSurface,
  trackRef,
  fillRef,
  onScrubToFraction,
  onStepScroll,
}: TopScrollbarProps) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const activePointerIdRef = useRef<number | null>(null);

  const getFractionFromClientX = useCallback(
    (clientX: number, target: HTMLDivElement) => {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0) return 0;
      return clamp01((clientX - rect.left) / rect.width);
    },
    []
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isPageScrollLocked()) return;

      event.preventDefault();
      activePointerIdRef.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);

      const fraction = getFractionFromClientX(event.clientX, event.currentTarget);
      onScrubToFraction(fraction, { immediate: true });
    },
    [getFractionFromClientX, onScrubToFraction]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId) return;
      const fraction = getFractionFromClientX(event.clientX, event.currentTarget);
      onScrubToFraction(fraction, { immediate: true });
    },
    [getFractionFromClientX, onScrubToFraction]
  );

  const finishDrag = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    activePointerIdRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (isPageScrollLocked()) return;
      const vh = Math.max(1, window.innerHeight);
      const smallStep = Math.max(120, Math.round(vh * 0.15));
      const pageStep = Math.round(vh * 0.85);

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          event.preventDefault();
          onStepScroll(smallStep);
          break;
        case "ArrowLeft":
        case "ArrowUp":
          event.preventDefault();
          onStepScroll(-smallStep);
          break;
        case "PageDown":
          event.preventDefault();
          onStepScroll(pageStep);
          break;
        case "PageUp":
          event.preventDefault();
          onStepScroll(-pageStep);
          break;
        case "Home":
          event.preventDefault();
          onScrubToFraction(0);
          break;
        case "End":
          event.preventDefault();
          onScrubToFraction(1);
          break;
        default:
          break;
      }
    },
    [onScrubToFraction, onStepScroll]
  );

  return (
    <div
      ref={trackRef}
      role="scrollbar"
      aria-label={t("Penggulir halaman")}
      aria-controls="main-content"
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      tabIndex={0}
      className={`page-scroll-progress ${darkSurface ? "is-dark-surface" : ""} ${isDragging ? "is-dragging" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
    >
      <span className="page-scroll-progress-track" aria-hidden="true">
        <span ref={fillRef} className="page-scroll-progress-fill" />
      </span>
    </div>
  );
}
