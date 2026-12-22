"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  FinishId,
  MODEL_ORDER,
  ModelId,
  POTTERY_MODELS,
  SizeId,
} from "@/data/kasongan";
import { AnatomyExplodeSection } from "./AnatomyExplodeSection";
import { CatalogSection } from "./CatalogSection";
import { CraftProcessSection } from "./CraftProcessSection";
import { GalleryStageSection } from "./GalleryStageSection";
import { LocationFaqFooter } from "./LocationFaqFooter";
import { OrderEstimatorSection } from "./OrderEstimatorSection";
import { PotteryStageCanvas, StageMotionState } from "./PotteryStageCanvas";
import { SiteHeader } from "./SiteHeader";
import { TopScrollbar } from "./TopScrollbar";

export function StudioApp() {
  const [modelId, setModelId] = useState<ModelId>("guci-ukir");
  const [finishId, setFinishId] = useState<FinishId>("glasir");
  const [sizeId, setSizeId] = useState<SizeId>("M");
  const [isSeparated, setIsSeparated] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);
  const [activeChapter, setActiveChapter] = useState<string>("galeri-3d");

  const stageMotionRef = useRef<StageMotionState>({
    scrollSlot: 0,
    stageBlend: 0,
    explodeProgress: 0,
    canvasVisible: true,
    canvasOpacity: 1,
  });
  const manualSepLockRef = useRef<"open" | "closed" | null>(null);
  const isSeparatedRef = useRef<boolean>(false);
  const modelIdRef = useRef<ModelId>("guci-ukir");
  const manualOverrideModelRef = useRef<ModelId | null>(null);
  const yawOffsetRef = useRef<number>(0);
  const yawVelocityRef = useRef<number>(0);
  const wakeCanvasRef = useRef<(() => void) | null>(null);
  const hostWrapRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<HTMLSpanElement | null>(null);

  const lastChapterRef = useRef<string>("galeri-3d");

  const handleReady = useCallback(() => setWebglReady(true), []);
  const handleFallback = useCallback(() => {
    setWebglFallback(true);
    setWebglReady(true);
  }, []);

  const syncModelState = useCallback((nextId: ModelId) => {
    modelIdRef.current = nextId;
    setModelId(nextId);
    setSizeId(POTTERY_MODELS[nextId].defaultSize);
    yawOffsetRef.current = 0;
    yawVelocityRef.current = 0;
  }, []);

  const scrollToModelSlot = useCallback(
    (targetId: ModelId) => {
      if (modelIdRef.current !== targetId) syncModelState(targetId);

      const runway = document.getElementById("galeri-3d");
      if (!runway) return;
      const idx = Math.max(0, MODEL_ORDER.indexOf(targetId));
      const rect = runway.getBoundingClientRect();
      const absTop = rect.top + window.scrollY;
      const travel = Math.max(0, runway.offsetHeight - window.innerHeight);
      const targetY =
        travel > 20 ? absTop + (idx / Math.max(1, MODEL_ORDER.length - 1)) * travel : absTop;

      stageMotionRef.current.scrollSlot = idx;
      manualOverrideModelRef.current = targetId;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, {
          duration: .72,
          immediate: rect.bottom >= window.innerHeight - 1,
          onComplete: () => { manualOverrideModelRef.current = null; },
        });
      } else {
        manualOverrideModelRef.current = null;
        window.scrollTo({ top: targetY, behavior: "instant" });
      }
    },
    [syncModelState]
  );

  const handleCalculatorSelectModel = useCallback(
    (nextId: ModelId) => {
      manualOverrideModelRef.current = nextId;
      stageMotionRef.current.scrollSlot = MODEL_ORDER.indexOf(nextId);
      syncModelState(nextId);
    },
    [syncModelState]
  );

  const handleNavigateSection = useCallback((hash: string) => {
    const id = hash.startsWith("#") ? hash.slice(1) : hash;
    const el = document.getElementById(id);
    if (!el) return;
    if (id === "galeri-3d") {
      scrollToModelSlot(MODEL_ORDER[0]);
      return;
    }
    manualOverrideModelRef.current = modelIdRef.current;
    stageMotionRef.current.scrollSlot = MODEL_ORDER.indexOf(modelIdRef.current);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 0.85, offset: 0 });
    } else {
      el.scrollIntoView({ behavior: "instant" });
    }
  }, [scrollToModelSlot]);

  const handleCatalogModalOpenChange = useCallback((open: boolean) => {
    const overflow = open ? "hidden" : "";
    document.documentElement.style.overflow = overflow;
    document.body.style.overflow = overflow;
    if (open) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, []);

  const handleCatalogEstimateOrder = useCallback(
    (nextModelId: ModelId, nextFinishId: FinishId, nextSizeId: SizeId) => {
      handleCatalogModalOpenChange(false);
      handleCalculatorSelectModel(nextModelId);
      setFinishId(nextFinishId);
      setSizeId(nextSizeId);
      handleNavigateSection("#pesan");
    },
    [handleCalculatorSelectModel, handleCatalogModalOpenChange, handleNavigateSection]
  );

  const handleToggleSeparate = useCallback(() => {
    const next = !isSeparatedRef.current;
    isSeparatedRef.current = next;
    manualSepLockRef.current = next ? "open" : "closed";
    stageMotionRef.current.explodeProgress = next ? 1 : 0;
    setIsSeparated(next);
  }, []);

  const handleDragRotate = useCallback((deltaRad: number) => {
    yawOffsetRef.current += deltaRad;
    yawVelocityRef.current = Math.max(-0.18, Math.min(0.18, deltaRad * 0.48));
  }, []);

  const scrollToTargetY = useCallback(
    (targetY: number, options?: { immediate?: boolean }) => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 0) return;

      const clampedY = Math.max(0, Math.min(maxScroll, targetY));
      manualOverrideModelRef.current = null;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(clampedY, {
          immediate: Boolean(options?.immediate),
        });
      } else {
        window.scrollTo({ top: clampedY, behavior: "instant" });
      }
    },
    []
  );

  const handleScrubToFraction = useCallback(
    (fraction: number, options?: { immediate?: boolean }) => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 0) return;
      const clampedFraction = Math.max(0, Math.min(1, fraction));
      scrollToTargetY(clampedFraction * maxScroll, options);
    },
    [scrollToTargetY]
  );

  const handleStepScroll = useCallback(
    (deltaY: number) => {
      scrollToTargetY(window.scrollY + deltaY);
    },
    [scrollToTargetY]
  );

  useEffect(() => {
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    let lastY = window.scrollY;
    const updateFromScroll = () => {
      const previousY = lastY;
      const y = lastY = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const scrollFraction = maxScroll > 0 ? clamp01(y / maxScroll) : 0;
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${scrollFraction})`;
      }
      if (scrollTrackRef.current) {
        scrollTrackRef.current.setAttribute(
          "aria-valuenow",
          String(Math.round(scrollFraction * 100))
        );
      }

      const probeY = window.innerWidth < 900 ? 29 : 38;
      const sectionIds = ["galeri-3d", "anatomi", "proses", "katalog", "pesan", "lokasi"];
      let currentChapter = sectionIds[0];
      let matched = false;
      for (let i = sectionIds.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sectionIds[i]);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY + 2 && rect.bottom >= probeY - 2) {
          currentChapter = sectionIds[i];
          matched = true;
          break;
        }
      }
      if (!matched) {
        let bestDist = Number.POSITIVE_INFINITY;
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const dist = Math.abs(rect.top - probeY);
          if (dist < bestDist) {
            bestDist = dist;
            currentChapter = id;
          }
        }
      }
      const anatEl = document.getElementById("anatomi");
      const anatTop = anatEl?.getBoundingClientRect().top ?? vh;
      const blend = clamp01((vh * 0.86 - anatTop) / (vh * 0.62));
      if (currentChapter === "galeri-3d" && blend >= 0.4) currentChapter = "anatomi";
      if (window.scrollY + vh >= document.documentElement.scrollHeight - 1) {
        currentChapter = "lokasi";
      }
      if (lastChapterRef.current !== currentChapter) {
        lastChapterRef.current = currentChapter;
        setActiveChapter(currentChapter);
      }

      const runwayEl = document.getElementById("galeri-3d");
      if (runwayEl) {
        const runwayRect = runwayEl.getBoundingClientRect();
        const travel = Math.max(1, runwayEl.offsetHeight - vh);
        const frac = clamp01(-runwayRect.top / travel);

        if (manualOverrideModelRef.current) {
          stageMotionRef.current.scrollSlot = MODEL_ORDER.indexOf(
            manualOverrideModelRef.current
          );
          if (runwayRect.bottom > vh && y < previousY) {
            manualOverrideModelRef.current = null;
          }
        } else if (runwayRect.bottom > vh * 0.15) {
          const nextSlot = frac * (MODEL_ORDER.length - 1);
          stageMotionRef.current.scrollSlot = nextSlot;
          const discreteSlot = Math.max(
            0,
            Math.min(MODEL_ORDER.length - 1, Math.round(nextSlot))
          );
          if (MODEL_ORDER[discreteSlot] !== modelIdRef.current) {
            syncModelState(MODEL_ORDER[discreteSlot]);
          }
        }
      }

      if (anatEl) {
        stageMotionRef.current.stageBlend = blend;
        hostWrapRef.current?.style.setProperty("--blend", String(blend));
        if (runwayEl) {
          runwayEl.style.setProperty("--exit", String(clamp01(1 - blend * 2.5)));
          runwayEl.toggleAttribute("inert", blend >= .4);
        }

        if (blend < 0.08 && manualSepLockRef.current !== null) {
          manualSepLockRef.current = null;
        }
        const targetExplode =
          manualSepLockRef.current === "open"
            ? 1
            : manualSepLockRef.current === "closed"
              ? 0
              : blend;
        stageMotionRef.current.explodeProgress = targetExplode;
        const separatedNow = targetExplode >= 0.45;
        if (isSeparatedRef.current !== separatedNow) {
          isSeparatedRef.current = separatedNow;
          setIsSeparated(separatedNow);
        }
      }

      const prosesEl = document.getElementById("proses");
      let vis = 1;
      if (prosesEl) {
        const prosesTop = prosesEl.getBoundingClientRect().top;
        vis = clamp01((prosesTop - vh * 0.4) / (vh * 0.45));
      }
      const wasVisible = stageMotionRef.current.canvasVisible;
      const nowVisible = vis > 0.01;
      stageMotionRef.current.canvasOpacity = vis;
      stageMotionRef.current.canvasVisible = nowVisible;

      if (hostWrapRef.current) {
        hostWrapRef.current.style.opacity = String(vis);
      }
      if (!wasVisible && nowVisible) {
        wakeCanvasRef.current?.();
      }
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      lenisRef.current = lenis;

      const tickLenis = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(tickLenis);
      };
      rafId = window.requestAnimationFrame(tickLenis);
    }

    updateFromScroll();
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateFromScroll())
        : null;
    resizeObserver?.observe(document.body);
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [syncModelState]);

  const darkHeaderSurface =
    activeChapter === "anatomi" ||
    activeChapter === "pesan" ||
    activeChapter === "lokasi";

  return (
    <>
      <TopScrollbar
        darkSurface={darkHeaderSurface}
        trackRef={scrollTrackRef}
        fillRef={scrollProgressRef}
        onScrubToFraction={handleScrubToFraction}
        onStepScroll={handleStepScroll}
      />

      <PotteryStageCanvas
        ready={webglReady && !webglFallback}
        modelId={modelId}
        finishId={finishId}
        sizeId={sizeId}
        stageMotionRef={stageMotionRef}
        yawOffsetRef={yawOffsetRef}
        yawVelocityRef={yawVelocityRef}
        wakeCanvasRef={wakeCanvasRef}
        hostWrapRef={hostWrapRef}
        onReady={handleReady}
        onFallback={handleFallback}
      />

      <SiteHeader
        activeChapter={activeChapter}
        darkSurface={darkHeaderSurface}
        onNavigateSection={handleNavigateSection}
      />

      <main id="main-content">
        <GalleryStageSection
          modelId={modelId}
          onJumpToModel={scrollToModelSlot}
          finishId={finishId}
          onChangeFinish={setFinishId}
          onDragRotate={handleDragRotate}
          onGoToStructure={() => handleNavigateSection("#anatomi")}
          webglFallback={webglFallback}
          ready={webglReady}
        />

        <AnatomyExplodeSection
          modelId={modelId}
          finishId={finishId}
          webglFallback={webglFallback}
          sizeId={sizeId}
          manualSeparated={isSeparated}
          onToggleSeparate={handleToggleSeparate}
          onProceedToOrder={() => handleNavigateSection("#pesan")}
        />

        <CraftProcessSection />

        <CatalogSection
          initialFinishId={finishId}
          onEstimateOrder={handleCatalogEstimateOrder}
          onGoToLocation={() => {
            handleCatalogModalOpenChange(false);
            handleNavigateSection("#lokasi");
          }}
          onModalOpenChange={handleCatalogModalOpenChange}
        />

        <OrderEstimatorSection
          modelId={modelId}
          onChangeModel={handleCalculatorSelectModel}
          finishId={finishId}
          onChangeFinish={setFinishId}
          sizeId={sizeId}
          onChangeSize={setSizeId}
        />
      </main>

      <LocationFaqFooter />
    </>
  );
}
