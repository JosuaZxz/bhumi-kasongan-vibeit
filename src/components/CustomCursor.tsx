"use client";

import React, { useEffect, useRef } from "react";

export function CustomCursor() {
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canTrack = () =>
      window.innerWidth >= 900 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const el = reticleRef.current;
    const labelEl = labelRef.current;
    if (!el || !canTrack()) return;

    let mx = -100;
    let my = -100;
    let cx = -100;
    let cy = -100;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !canTrack()) {
        el.classList.remove("is-visible");
        return;
      }
      mx = e.clientX;
      my = e.clientY;
      el.classList.add("is-visible");

      const target = e.target as HTMLElement | null;
      const inInteractiveBtn = Boolean(
        target?.closest("button, a, input, select, .hero-bottom-hud, .anatomy-clean-copy")
      );
      const inStage =
        Boolean(target?.closest("#galeri-3d, .anatomy-open-stage")) &&
        !inInteractiveBtn;

      el.classList.toggle("is-pointer", inInteractiveBtn);
      el.classList.toggle("is-stage-drag", inStage);
      if (labelEl) {
        labelEl.textContent = inStage ? "PUTAR 360°" : "";
      }
    };

    const onLeave = () => el.classList.remove("is-visible");
    const onResize = () => {
      if (!canTrack()) {
        el.classList.remove("is-visible");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      cx += (mx - cx) * 0.24;
      cy += (my - cy) * 0.24;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={reticleRef} className="awwwards-cursor-reticle" aria-hidden="true">
      <span className="reticle-ring" />
      <span className="reticle-dot" />
      <span ref={labelRef} className="reticle-label" />
    </div>
  );
}
