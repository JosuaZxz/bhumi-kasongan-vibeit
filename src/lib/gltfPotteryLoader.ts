import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { assetPath, type CatalogModelId } from "@/data/kasongan";

export interface GlbVesselRig {
  modelId: CatalogModelId;
  root: THREE.Group;
  spinGroup: THREE.Group;
  bodyGroup: THREE.Group;
  topGroup: THREE.Group;
  baseGroup: THREE.Group;
  rattanMeshes: THREE.Mesh[];
  coreGlowMesh: THREE.Mesh;
  coreGlowMat: THREE.ShaderMaterial;
}

export function createConfiguredGltfLoader(): {
  gltfLoader: GLTFLoader;
  dracoLoader: DRACOLoader;
} {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(assetPath("/draco/"));
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  return { gltfLoader, dracoLoader };
}

export async function loadPotteryGlbRig(
  gltfLoader: GLTFLoader,
  modelId: CatalogModelId,
  finishMat: THREE.MeshPhysicalMaterial,
  rattanMat: THREE.MeshStandardMaterial,
  disposables: Array<{ dispose: () => void }>
): Promise<GlbVesselRig> {
  const gltf = await gltfLoader.loadAsync(assetPath(`/models/${modelId}.glb`));

  const root = new THREE.Group();
  const spinGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const topGroup = new THREE.Group();
  const baseGroup = new THREE.Group();
  const rattanMeshes: THREE.Mesh[] = [];

  spinGroup.add(baseGroup, bodyGroup, topGroup);
  root.add(spinGroup);

  const attachMeshRecursive = (
    node: THREE.Object3D,
    targetGroup: THREE.Group,
    defaultMat: THREE.Material
  ) => {
    node.traverse((sub) => {
      if ((sub as THREE.Mesh).isMesh) {
        const m = sub as THREE.Mesh;
        disposables.push(m.geometry);
        m.castShadow = false;
        m.receiveShadow = false;
        if (m.name.includes("rattan")) {
          m.material = rattanMat;
          rattanMeshes.push(m);
        } else {
          m.material = defaultMat;
        }
      }
    });
    targetGroup.add(node);
  };

  const children = [...gltf.scene.children];
  children.forEach((child) => {
    const n = child.name;
    if (n.includes("layer_top")) {
      attachMeshRecursive(child, topGroup, finishMat);
    } else if (n.includes("layer_base")) {
      attachMeshRecursive(child, baseGroup, finishMat);
    } else {
      attachMeshRecursive(child, bodyGroup, finishMat);
    }
  });

  // Soft edge-free radial kiln ember aura hovering subtly inside uncovered mouth rim
  const glowGeom = new THREE.SphereGeometry(0.28, 16, 12);
  const coreGlowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(0xff8e42) },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        float facing = max(0.0, dot(normalize(vNorm), normalize(vView)));
        float soft = pow(facing, 3.2);
        gl_FragColor = vec4(uColor, soft * uOpacity);
      }
    `,
  });
  disposables.push(glowGeom, coreGlowMat);
  const coreGlowMesh = new THREE.Mesh(glowGeom, coreGlowMat);
  coreGlowMesh.position.y = modelId === "pot-tatakan" ? 0.36 : 0.62;
  coreGlowMesh.visible = false;
  bodyGroup.add(coreGlowMesh);

  return {
    modelId,
    root,
    spinGroup,
    bodyGroup,
    topGroup,
    baseGroup,
    rattanMeshes,
    coreGlowMesh,
    coreGlowMat,
  };
}

/**
 * Apply balanced vertical Organic Explode separation: keeps floating lid and dropped
 * plinth cleanly framed inside desktop & mobile viewports without clipping headers.
 */
export function applyGlbExplodeProgress(
  rig: GlbVesselRig,
  progress: number,
  baseTravel = 0.22,
  withGlow = true
): void {
  const clamped = Math.max(0, Math.min(1, progress));
  rig.baseGroup.position.y = -clamped * baseTravel;
  rig.bodyGroup.position.y = -clamped * 0.04;
  rig.topGroup.position.y = clamped * 0.48;
  rig.topGroup.rotation.x = -clamped * 0.07;
  rig.topGroup.rotation.z = clamped * 0.075;

  const showGlow = withGlow && clamped > 0.08;
  rig.coreGlowMesh.visible = showGlow;
  if (showGlow) {
    rig.coreGlowMat.uniforms.uOpacity.value = Math.min(0.68, (clamped - 0.08) * 0.72);
    rig.coreGlowMesh.scale.setScalar(0.85 + clamped * 0.45);
  }
}
