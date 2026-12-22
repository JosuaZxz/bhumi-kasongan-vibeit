"use client";

import React, { useEffect, useRef } from "react";
import { preload } from "react-dom";
import * as THREE from "three";
import {
  assetPath,
  FinishId,
  MODEL_ORDER,
  ModelId,
  POTTERY_FINISHES,
  POTTERY_MODELS,
  SizeId,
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

export interface StageMotionState {
  scrollSlot: number;
  stageBlend: number;
  explodeProgress: number;
  canvasVisible: boolean;
  canvasOpacity: number;
}

interface PotteryStageCanvasProps {
  ready: boolean;
  modelId: ModelId;
  finishId: FinishId;
  sizeId: SizeId;
  stageMotionRef: React.MutableRefObject<StageMotionState>;
  yawOffsetRef: React.MutableRefObject<number>;
  yawVelocityRef: React.MutableRefObject<number>;
  wakeCanvasRef: React.MutableRefObject<(() => void) | null>;
  hostWrapRef: React.MutableRefObject<HTMLDivElement | null>;
  onReady: () => void;
  onFallback: () => void;
}

export function PotteryStageCanvas({
  ready,
  modelId,
  finishId,
  sizeId,
  stageMotionRef,
  yawOffsetRef,
  yawVelocityRef,
  wakeCanvasRef,
  hostWrapRef,
  onReady,
  onFallback,
}: PotteryStageCanvasProps) {
  // Fetch the first model and its decoder in parallel with the app bundle.
  preload(assetPath("/models/guci-ukir.glb"), { as: "fetch", crossOrigin: "anonymous" });
  preload(assetPath("/draco/draco_decoder.wasm"), { as: "fetch", crossOrigin: "anonymous" });
  preload(assetPath("/draco/draco_wasm_wrapper.js"), { as: "fetch", crossOrigin: "anonymous" });

  const hostRef = useRef<HTMLDivElement | null>(null);
  const modelIdRef = useRef<ModelId>(modelId);
  const finishIdRef = useRef<FinishId>(finishId);
  const sizeIdRef = useRef<SizeId>(sizeId);

  const materialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const texturesRef = useRef<Map<FinishId, THREE.Texture> | null>(null);

  useEffect(() => {
    modelIdRef.current = modelId;
    wakeCanvasRef.current?.();
  }, [modelId, wakeCanvasRef]);

  useEffect(() => {
    finishIdRef.current = finishId;
    const texMap = texturesRef.current;
    if (!texMap) return;
    const p = STUDIO_WORLD_PALETTES[finishId];
    for (const material of materialsRef.current) {
      material.map = texMap.get(finishId) || null;
      material.roughness = p.roughness;
      material.clearcoat = p.clearcoat;
      material.envMapIntensity = p.envIntensity;
      material.normalScale.setScalar(p.normalScale);
      material.needsUpdate = true;
    }
    wakeCanvasRef.current?.();
  }, [finishId, wakeCanvasRef]);

  useEffect(() => {
    sizeIdRef.current = sizeId;
  }, [sizeId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      });
    } catch {
      onFallback();
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isNarrow = window.innerWidth < 900;

    let currentPixelRatio = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 1.75);
    const initW = Math.max(1, host.clientWidth);
    const initH = Math.max(1, host.clientHeight);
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
    const showFallback = () => {
      if (disposed || failed) return;
      failed = true;
      onFallback();
    };
    const wake = () => {
      if (!disposed && !failed) wakeCanvasRef.current?.();
    };
    const sharedLoader = new THREE.TextureLoader(new THREE.LoadingManager(() => {
      texturesReady = true;
      wake();
    }, undefined, showFallback));
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const pbr = buildClayPbrBundle(maxAnisotropy, sharedLoader);
    disposables.push(pbr);

    const scene = new THREE.Scene();
    const initPal = STUDIO_WORLD_PALETTES[finishIdRef.current];
    scene.environment = pbr.studioEnvMap;
    scene.environmentIntensity = 0.38;

    // One world unit spans the viewport height. Keep the foot on the same plane
    // as each silhouette changes, including when a phone changes orientation.
    const aspect = initW / initH;
    const camera = new THREE.OrthographicCamera(-aspect/2, aspect/2, .5, -.5, .01, 20);
    camera.position.z = 4;
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 3.6);
    keyLight.position.set(-4, 4, 2.1);
    const fillLight = new THREE.HemisphereLight(0xffeddc, 0xd4906a, .54);
    const rimLight = new THREE.DirectionalLight(initPal.rimGlow, 1.35);
    rimLight.position.set(2.6, 2.4, -4.0);
    scene.add(keyLight, fillLight, rimLight);

    const furnaceLight = new THREE.PointLight(0xff6b2c, 0, .5, 2);
    furnaceLight.position.set(0, 0.3, 0);
    scene.add(furnaceLight);

    // Load Seamless Isotropic Clay Textures
    const texLoader = new THREE.TextureLoader();
    const textureMap = new Map<FinishId, THREE.Texture>();
    const failedFinishes = new Set<FinishId>();
    (Object.keys(POTTERY_FINISHES) as FinishId[]).forEach((fId) => {
      const tex = texLoader.load(POTTERY_FINISHES[fId].texturePath, wake, undefined, () => {
        failedFinishes.add(fId);
        wake();
      });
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

    const vesselRigs = new Map<ModelId, GlbVesselRig>();
    const failedModels = new Set<ModelId>();
    const addRig = (mId: ModelId, rig: GlbVesselRig) => {
      if (mId === "guci-ukir") {
        rig.bodyGroup.traverse((node) => {
          if (node instanceof THREE.Mesh && node.name.includes("layer_seamless")) {
            node.material = carvedMaterial;
          }
        });
      }
      scene.add(rig.root);
      vesselRigs.set(mId, rig);
      wake();
    };

    const loadAllModels = async () => {
      const firstId = modelIdRef.current;
      for (const mId of [firstId, ...MODEL_ORDER.filter(id => id !== firstId)]) {
        if (mId !== firstId) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 45));
        }
        if (disposed || failed) return;
        try {
          const rig = await loadPotteryGlbRig(
            gltfLoader,
            mId,
            finishMaterial,
            rattanMaterial,
            disposables
          );
          if (disposed || failed) return;
          addRig(mId, rig);
        } catch {
          failedModels.add(mId);
          wake();
        }
      }
    };
    loadAllModels();

    let viewportW = initW;
    let viewportH = initH;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || viewportW < 900 || !stageMotionRef.current.canvasVisible) {
        return;
      }
      pointerTargetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.36;
      pointerTargetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.14;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!host) return;
      viewportW = Math.max(1, host.clientWidth);
      viewportH = Math.max(1, host.clientHeight);
      camera.right = viewportW / viewportH / 2;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      currentPixelRatio = Math.min(
        window.devicePixelRatio || 1,
        viewportW < 900 ? 1.5 : 1.75
      );
      renderer.setPixelRatio(currentPixelRatio);
      renderer.setSize(viewportW, viewportH);
    };
    window.addEventListener("resize", handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      showFallback();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const tmpColor = new THREE.Color();
    const timer = new THREE.Timer();
    timer.connect(document);

    let currentExplode = stageMotionRef.current.explodeProgress;
    let currentYaw = yawOffsetRef.current;
    let shownId = modelIdRef.current;
    let change = 0;
    const frame = MODEL_FRAME_BOUNDS;
    const mix = THREE.MathUtils.lerp;
    let idleSpin = 0;
    let frameId = 0;
    let slowFrames = 0;

    const scheduleFrame = () => {
      if (!disposed && frameId === 0) {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    wakeCanvasRef.current = () => {
      if (!disposed && stageMotionRef.current.canvasVisible && frameId === 0) {
        timer.update();
        scheduleFrame();
      }
    };

    const animate = () => {
      frameId = 0;
      const motion = stageMotionRef.current;
      if (failed || !motion.canvasVisible || motion.canvasOpacity <= 0.01) {
        return;
      }

      const focusId = modelIdRef.current;
      if (failedModels.has(focusId) || failedFinishes.has(finishIdRef.current)) {
        showFallback();
        return;
      }
      // Asset callbacks wake the loop. Never draw an untextured frame or
      // wait for unrelated finishes and models before revealing this one.
      if (!texturesReady || !finishMaterial.map?.image || !vesselRigs.has(focusId)) return;

      timer.update();
      const rawDt = timer.getDelta();
      const dt = Math.min(rawDt, 0.05);

      if (rawDt > 0.048) {
        slowFrames += 1;
        if (slowFrames > 24 && currentPixelRatio > 1.0) {
          currentPixelRatio = Math.max(1.0, currentPixelRatio - 0.25);
          renderer.setPixelRatio(currentPixelRatio);
          slowFrames = 0;
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      const k = 1 - Math.exp(-8.5 * Math.max(dt, 0.016));
      const kFast = 1 - Math.exp(-11.0 * Math.min(Math.max(rawDt, 0.016), 0.22));
      const blend = motion.stageBlend;
      currentExplode += (motion.explodeProgress - currentExplode) * kFast;

      if (Math.abs(yawVelocityRef.current) > 0.0004) {
        yawOffsetRef.current += yawVelocityRef.current * dt * 60;
        yawVelocityRef.current *= Math.exp(-3.4 * dt);
      } else {
        yawVelocityRef.current = 0;
      }
      currentYaw += (yawOffsetRef.current - currentYaw) * k;

      pointerX += (pointerTargetX - pointerX) * k;
      pointerY += (pointerTargetY - pointerY) * k;

      if (!prefersReducedMotion) idleSpin += dt * .46;

      const activePal = STUDIO_WORLD_PALETTES[finishIdRef.current];
      tmpColor.setHex(activePal.rimGlow);
      shaderUniforms.uRimColor.value.lerp(tmpColor, kFast);
      rimLight.color.lerp(tmpColor, kFast);
      scene.environmentIntensity = finishIdRef.current === "glasir" ? 1.05 : .38;
      furnaceLight.intensity = currentExplode * .078;

      if (shownId !== focusId) {
        if (presented && !prefersReducedMotion) {
          change = 1;
          host.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 360, easing: "ease-out" });
        }
        shownId = focusId;
        currentYaw = 0;
      }
      change *= Math.exp(-7 * dt);
      const ratio = viewportW / viewportH;
      const mobile = window.innerWidth <= 680 && window.innerHeight > 525;
      const shape = frame[shownId];
      const modelSize = POTTERY_MODELS[shownId].sizes[sizeIdRef.current].scale3d;
      const fitWidth = ratio * (mobile ? .64 : .378) / shape.width;
      const height = mobile ? Math.min(.414, .54 - 82 / viewportH) : Math.min(.642, .775 - 96 / viewportH);
      const heroScale = Math.min(height / shape.height, fitWidth);
      // Reserve clearance for the spout through a full turn, including size L.
      const structureWidth = shownId === "kendi-tradisional" ? .342 : .38;
      const structureScale = Math.min((mobile ? Math.min(.37, .5 - 92 / viewportH) : .71)/(shape.height + .7), ratio * (mobile ? .72 : structureWidth) / shape.width);
      const scale = mix(heroScale, structureScale, blend) * (1 + (modelSize-1)*.24) * (1 - change * .1);
      const structureX = window.innerWidth <= 930 ? .237 : .263;
      const centerX = mix(mobile ? .448 : .648, mobile ? .5 : structureX, blend);
      const ground = mobile ? .548 : Math.min(.79, .49 + shape.height * heroScale * .5);
      const x = (centerX - .5) * ratio;
      // Keep the centre of the base on the ground when the viewing angle changes.
      const tilt = .108 + pointerY * .26 + .082 * blend;
      const y = mix(.5 - ground + Math.cos(tilt) * shape.foot * scale,
        (mobile ? .19 : -.03) - (.5 * shape.height - shape.foot + currentExplode*.13) * scale, blend);

      for (const [id, rig] of vesselRigs) {
        rig.root.visible = id === shownId;
        if (!rig.root.visible) continue;
        rig.root.position.set(x, y, 0);
        rig.root.scale.setScalar(scale);
        rig.root.rotation.x = tilt;
        const travel = prefersReducedMotion ? 0 : (motion.scrollSlot - MODEL_ORDER.indexOf(id)) * .94;
        rig.spinGroup.rotation.y = BASE_MODEL_YAW[id] + currentYaw +
          Math.sin(idleSpin)*.19 + pointerX*.46 + travel - change * .9;
        applyGlbExplodeProgress(rig, currentExplode);
        furnaceLight.position.set(x, y + .64 * scale, .016);
      }
      const wrap = hostWrapRef.current;
      if (wrap) {
        const groundPos = (ground * 100).toFixed(2) + "%";
        if (wrap.style.getPropertyValue("--ground") !== groundPos) wrap.style.setProperty("--ground", groundPos);
        const diameter = Math.round(scale * shape.base * viewportH) + "px";
        const depth = Math.round(scale * shape.base * Math.sin(tilt) * viewportH) + "px";
        if (wrap.style.getPropertyValue("--depth") !== depth) wrap.style.setProperty("--depth", depth);
        if (wrap.style.getPropertyValue("--foot") !== diameter) wrap.style.setProperty("--foot", diameter);
      }
      renderer.render(scene, camera);
      if (!presented) {
        presented = true;
        onReady();
      }
      scheduleFrame();
    };

    scheduleFrame();

    return () => {
      disposed = true;
      wakeCanvasRef.current = null;
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      timer.dispose();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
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
  }, [hostWrapRef, onFallback, onReady, stageMotionRef, wakeCanvasRef, yawOffsetRef, yawVelocityRef]);

  return (
    <div
      ref={hostWrapRef}
      className="studio-webgl-host"
      data-ready={ready}
      style={{ opacity: 1 }}
      aria-hidden="true"
    >
      <div className="sunroom" data-finish={finishId}>
        <div className="vessel-shadow" />
      </div>
      <div ref={hostRef} className="studio-webgl-canvas-wrap" />
    </div>
  );
}
