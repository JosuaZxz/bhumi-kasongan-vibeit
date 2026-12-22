"use client";

import { useLanguage } from "./LanguageProvider";
import { ArrowDownToLine, Layers, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  assetPath,
  FinishId,
  CatalogModelId,
  POTTERY_FINISHES,
} from "@/data/kasongan";
import {
  buildClayPbrBundle,
  ClayShaderUniforms,
  patchCeramicShader,
} from "@/lib/clayMaterials";
import {
  applyGlbExplodeProgress,
  createConfiguredGltfLoader,
  GlbVesselRig,
  loadPotteryGlbRig,
} from "@/lib/gltfPotteryLoader";
import {
  BASE_MODEL_YAW,
  MODEL_FRAME_BOUNDS,
  STUDIO_WORLD_PALETTES,
} from "@/lib/studioStageConfig";

interface CatalogModelViewerProps {
  modelId: CatalogModelId;
  finishId: FinishId;
  fallbackImageSrc: string;
  fallbackImageAlt: string;
}

export function CatalogModelViewer({
  modelId,
  finishId,
  fallbackImageSrc,
  fallbackImageAlt,
}: CatalogModelViewerProps) {
  const { t } = useLanguage();
  const [overhead, setOverhead] = useState(false);
  const overheadRef = useRef(false);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const finishIdRef = useRef<FinishId>(finishId);
  const materialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const texturesRef = useRef<Map<FinishId, THREE.Texture> | null>(null);
  const envIntensityRef = useRef<number>(finishId === "glasir" ? 1.05 : 0.38);

  const yawOffsetRef = useRef<number>(0);
  const yawVelocityRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const lastPointerXRef = useRef<number | null>(null);
  const explodedRef = useRef<boolean>(false);
  const autoSpinRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);

  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [dragging, setDragging] = useState<boolean>(false);
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    reducedMotionRef.current = prefersReduced;
    setReducedMotion(prefersReduced);
    if (prefersReduced) {
      autoSpinRef.current = false;
      setAutoSpin(false);
    }
  }, []);

  useEffect(() => {
    finishIdRef.current = finishId;
    envIntensityRef.current = finishId === "glasir" ? 1.05 : 0.38;
    const texMap = texturesRef.current;
    if (!texMap) return;
    const palette = STUDIO_WORLD_PALETTES[finishId];
    for (const material of materialsRef.current) {
      material.map = texMap.get(finishId) || null;
      material.roughness = palette.roughness;
      material.clearcoat = palette.clearcoat;
      material.envMapIntensity = palette.envIntensity;
      material.normalScale.setScalar(palette.normalScale);
      material.needsUpdate = true;
    }
  }, [finishId]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    overheadRef.current = overhead;
  }, [overhead]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    setStatus("loading");
    yawOffsetRef.current = 0;
    yawVelocityRef.current = 0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      });
    } catch {
      setStatus("fallback");
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const initW = Math.max(1, host.clientWidth);
    const initH = Math.max(1, host.clientHeight);
    let currentPixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);

    renderer.setPixelRatio(currentPixelRatio);
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.17;
    renderer.shadowMap.enabled = false;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];
    let disposed = false;
    let failed = false;
    let presented = false;
    let texturesReady = false;

    const triggerFallback = () => {
      if (disposed || failed) return;
      failed = true;
      setStatus("fallback");
    };

    const sharedLoader = new THREE.TextureLoader(
      new THREE.LoadingManager(
        () => {
          texturesReady = true;
        },
        undefined,
        triggerFallback
      )
    );
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const pbr = buildClayPbrBundle(maxAnisotropy, sharedLoader);
    disposables.push(pbr);

    const scene = new THREE.Scene();
    const initPal = STUDIO_WORLD_PALETTES[finishIdRef.current];
    scene.environment = pbr.studioEnvMap;
    scene.environmentIntensity = envIntensityRef.current;

    let viewportW = initW;
    let viewportH = initH;
    const aspect = Math.max(0.5, viewportW / viewportH);
    const camera = new THREE.OrthographicCamera(
      -aspect / 2,
      aspect / 2,
      0.5,
      -0.5,
      0.01,
      20
    );
    camera.position.z = 4;

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 3.6);
    keyLight.position.set(-4, 4, 2.1);
    const fillLight = new THREE.HemisphereLight(0xffeddc, 0xd4906a, 0.54);
    const rimLight = new THREE.DirectionalLight(initPal.rimGlow, 1.35);
    rimLight.position.set(2.6, 2.4, -4.0);
    scene.add(keyLight, fillLight, rimLight);

    // A soft contact patch on the same ground plane as the model's foot.
    const shape = MODEL_FRAME_BOUNDS[modelId];
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(shape.base * 2.15, shape.base * 2.15),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 offset;
          void main() {
            offset = uv - .5;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }`,
        fragmentShader: `
          varying vec2 offset;
          void main() {
            float r = length(offset);
            float contact = 1. - smoothstep(.19, .27, r);
            float soft = 1. - smoothstep(.12, .5, r);
            gl_FragColor = vec4(.18, .085, .04, contact * .48 + soft * .24);
          }`,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    disposables.push(shadow.geometry, shadow.material);

    const texLoader = new THREE.TextureLoader();
    const textureMap = new Map<FinishId, THREE.Texture>();
    const failedFinishes = new Set<FinishId>();
    (Object.keys(POTTERY_FINISHES) as FinishId[]).forEach((fId) => {
      const tex = texLoader.load(
        POTTERY_FINISHES[fId].texturePath,
        undefined,
        undefined,
        () => {
          failedFinishes.add(fId);
        }
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = maxAnisotropy;
      textureMap.set(fId, tex);
      disposables.push(tex);
    });
    texturesRef.current = textureMap;

    const mineral = sharedLoader.load(assetPath("/textures/mineral.webp"));
    const relief = sharedLoader.load(assetPath("/textures/padasan.png"));
    mineral.wrapS = mineral.wrapT = relief.wrapS = THREE.RepeatWrapping;
    relief.anisotropy = mineral.anisotropy = maxAnisotropy;
    disposables.push(mineral, relief);

    const shaderUniforms: ClayShaderUniforms = {
      uRimColor: { value: new THREE.Color(initPal.rimGlow) },
      uRimStrength: { value: 0.04 },
      mineral: { value: mineral },
      relief: { value: relief },
    };

    const finishMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xfff5e9),
      map: textureMap.get(finishIdRef.current) || null,
      normalMap: pbr.clayNormalMap,
      normalScale: new THREE.Vector2(initPal.normalScale, initPal.normalScale),
      roughnessMap: pbr.clayRoughnessMap,
      roughness: initPal.roughness,
      metalness: 0,
      clearcoat: initPal.clearcoat,
      clearcoatRoughness: 0.14,
      envMapIntensity: initPal.envIntensity,
      vertexColors: true,
      side: THREE.FrontSide,
    });
    const carvedMaterial = finishMaterial.clone();
    patchCeramicShader(finishMaterial, shaderUniforms);
    patchCeramicShader(carvedMaterial, shaderUniforms, true);
    materialsRef.current = [finishMaterial, carvedMaterial];
    disposables.push(finishMaterial, carvedMaterial);

    const rattanMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xc59b67),
      roughness: 0.86,
      metalness: 0.0,
      vertexColors: true,
      side: THREE.FrontSide,
    });
    disposables.push(rattanMaterial);

    const { gltfLoader, dracoLoader } = createConfiguredGltfLoader();
    disposables.push(dracoLoader);

    let rig: GlbVesselRig | null = null;
    loadPotteryGlbRig(
      gltfLoader,
      modelId,
      finishMaterial,
      rattanMaterial,
      disposables
    )
      .then((loadedRig) => {
        if (disposed || failed) return;
        if (modelId === "guci-ukir") {
          loadedRig.bodyGroup.traverse((node) => {
            if (node instanceof THREE.Mesh && node.name.includes("layer_seamless")) {
              node.material = carvedMaterial;
            }
          });
        }
        loadedRig.root.add(shadow);
        scene.add(loadedRig.root);
        rig = loadedRig;
      })
      .catch(() => {
        triggerFallback();
      });

    const syncSize = () => {
      if (!host) return;
      viewportW = Math.max(1, host.clientWidth);
      viewportH = Math.max(1, host.clientHeight);
      const nextAspect = Math.max(0.5, viewportW / viewportH);
      camera.right = nextAspect / 2;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      currentPixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(currentPixelRatio);
      renderer.setSize(viewportW, viewportH);
    };

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(host);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      triggerFallback();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const tmpColor = new THREE.Color();
    const timer = new THREE.Timer();
    timer.connect(document);

    let currentExplode = 0;
    let currentYaw = 0;
    let idleSpin = 0;
    const wideMouth = modelId === "anggrek" || modelId === "anglo";
    let elevation = 0;
    let frameId = 0;
    const baseTravel = .42;
    const midOffset = shape.height * 0.5 - shape.foot;

    const animate = () => {
      if (disposed || failed) return;
      frameId = window.requestAnimationFrame(animate);

      if (failedFinishes.has(finishIdRef.current)) {
        triggerFallback();
        return;
      }

      if (!texturesReady || !finishMaterial.map?.image || !rig) return;

      timer.update();
      const rawDt = timer.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const k = 1 - Math.exp(-8.5 * Math.max(dt, 0.016));
      const kFast = 1 - Math.exp(-11.0 * Math.max(dt, 0.016));

      const targetExplode = explodedRef.current ? 1 : 0;
      currentExplode += (targetExplode - currentExplode) * (prefersReduced ? 1 : kFast);

      if (Math.abs(yawVelocityRef.current) > 0.0004) {
        yawOffsetRef.current += yawVelocityRef.current * dt * 60;
        yawVelocityRef.current *= Math.exp(-3.4 * dt);
      } else {
        yawVelocityRef.current = 0;
      }
      currentYaw += (yawOffsetRef.current - currentYaw) * k;

      if (!prefersReduced && autoSpinRef.current && !draggingRef.current) {
        idleSpin += dt * 0.42;
      }

      const activePal = STUDIO_WORLD_PALETTES[finishIdRef.current];
      tmpColor.setHex(activePal.rimGlow);
      shaderUniforms.uRimColor.value.lerp(tmpColor, kFast);
      rimLight.color.lerp(tmpColor, kFast);
      scene.environmentIntensity = envIntensityRef.current;

      const ratio = Math.max(0.5, viewportW / viewportH);
      elevation += (Number(overheadRef.current) - elevation) * (prefersReduced ? 1 : k);
      const tilt = (wideMouth ? 0.23 : 0.12) - 0.04 * currentExplode + elevation * 0.89;
      const upright = shape.height + currentExplode * (0.48 + baseTravel);
      const projected = upright * Math.cos(tilt) + shape.width * Math.sin(tilt);
      const effectiveHeight = Math.max(upright + (wideMouth ? .17 : 0), projected - .18);
      const fitH = 0.78 / effectiveHeight;
      const fitW = (ratio * 0.74) / shape.width;
      const scale = Math.min(fitH, fitW);
      const center = midOffset + currentExplode * (0.48 - baseTravel) / 2;
      rig.root.position.set(0, -center * scale * Math.cos(tilt), 0);
      rig.root.scale.setScalar(scale);
      rig.root.rotation.x = tilt;
      rig.spinGroup.rotation.y =
        BASE_MODEL_YAW[modelId] + currentYaw + idleSpin;

      applyGlbExplodeProgress(rig, currentExplode, baseTravel, false);
      shadow.position.y = rig.baseGroup.position.y - shape.foot - .001;

      renderer.render(scene, camera);
      if (!presented) {
        presented = true;
        setStatus("ready");
      }
    };

    frameId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      timer.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.dispose();
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore shared disposal
        }
      });
      materialsRef.current = [];
      texturesRef.current = null;
    };
  }, [modelId]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (status !== "ready") return;
    if ((event.target as HTMLElement).closest("button")) return;
    lastPointerXRef.current = event.clientX;
    draggingRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || lastPointerXRef.current === null) return;
    const dx = event.clientX - lastPointerXRef.current;
    lastPointerXRef.current = event.clientX;
    const deltaRad = dx * 0.011;
    yawOffsetRef.current += deltaRad;
    yawVelocityRef.current = Math.max(-0.18, Math.min(0.18, deltaRad * 0.48));
  }

  function handlePointerEnd() {
    lastPointerXRef.current = null;
    draggingRef.current = false;
    setDragging(false);
  }

  function nudgeRotation(deltaRad: number) {
    yawOffsetRef.current += deltaRad;
    yawVelocityRef.current = 0;
  }

  return (
    <div className="catalog-modal-stage-wrap">
      <div
        className={`catalog-modal-stage ${status === "ready" ? "is-3d-ready" : ""}`}
        data-finish={finishId}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        style={{
          cursor:
            status === "ready" ? (dragging ? "grabbing" : "grab") : "default",
        }}
      >
        {status === "fallback" ? (
          <img
            src={fallbackImageSrc}
            alt={fallbackImageAlt}
            width={800}
            height={880}
            className="catalog-modal-image"
          />
        ) : (
          <div ref={canvasHostRef} className="catalog-modal-canvas-host" />
        )}

        {status === "loading" && (
          <span className="catalog-modal-stage-status" role="status">
            {t("Memuat model 3D...")}
          </span>
        )}

        {status === "fallback" && (
          <span className="catalog-modal-stage-note">
            {t("Pratinjau 3D tidak tersedia. Menampilkan ilustrasi produk.")}
          </span>
        )}
      </div>

      {status === "ready" && (
        <div
          className="catalog-modal-viewer-bar"
          role="group"
          aria-label={t("Kontrol pratinjau 3D")}
        >
          <button
            type="button"
            className="catalog-viewer-btn"
            aria-label={t("Putar ke kiri")}
            onClick={() => nudgeRotation(-Math.PI / 4)}
          >
            <RotateCcw aria-hidden="true" size={16} />
            <span>{t("Kiri")}</span>
          </button>
          <button
            type="button"
            className="catalog-viewer-btn"
            aria-label={t("Putar ke kanan")}
            onClick={() => nudgeRotation(Math.PI / 4)}
          >
            <RotateCw aria-hidden="true" size={16} />
            <span>{t("Kanan")}</span>
          </button>
          <button
            type="button"
            className="catalog-viewer-btn"
            aria-label={t("Lihat dari atas")}
            aria-pressed={overhead}
            onClick={() => setOverhead(value => !value)}
          >
            <ArrowDownToLine size={16} aria-hidden="true" />
            <span>{t("Atas")}</span>
          </button>
          <button
            type="button"
            className="catalog-viewer-btn"
            aria-label={exploded ? t("Rapatkan bagian") : t("Pisah bagian")}
            aria-pressed={exploded}
            onClick={() => setExploded((prev) => !prev)}
          >
            <Layers aria-hidden="true" size={16} />
            <span>{exploded ? t("Rapat") : t("Pisah")}</span>
          </button>
          {!reducedMotion && (
            <button
              type="button"
              className="catalog-viewer-btn"
              aria-label={autoSpin ? t("Jeda putar otomatis") : t("Putar otomatis")}
              aria-pressed={!autoSpin}
              onClick={() => setAutoSpin((prev) => !prev)}
            >
              {autoSpin ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
              <span>{autoSpin ? t("Jeda") : t("Putar")}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
