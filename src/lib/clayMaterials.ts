import { assetPath } from "@/data/kasongan";
import * as THREE from "three";

export interface ClayShaderUniforms {
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
  mineral: { value: THREE.Texture };
  relief: { value: THREE.Texture };
}

export interface ClayPbrBundle {
  clayNormalMap: THREE.Texture;
  clayRoughnessMap: THREE.Texture;
  studioEnvMap: THREE.Texture;

  dispose: () => void;
}


export function buildClayPbrBundle(anisotropy: number, loader: THREE.TextureLoader): ClayPbrBundle {
  const safeAniso = Math.max(1, Math.min(8, anisotropy));

  const clayNormalMap = loader.load(assetPath("/textures/clay-normal.webp"));
  clayNormalMap.wrapS = THREE.RepeatWrapping;
  clayNormalMap.wrapT = THREE.RepeatWrapping;
  clayNormalMap.repeat.set(3, 3);
  clayNormalMap.anisotropy = safeAniso;

  const clayRoughnessMap = loader.load(assetPath("/textures/clay-roughness.webp"));
  clayRoughnessMap.wrapS = THREE.RepeatWrapping;
  clayRoughnessMap.wrapT = THREE.RepeatWrapping;
  clayRoughnessMap.repeat.set(3, 3);
  clayRoughnessMap.anisotropy = safeAniso;

  const studioEnvMap = loader.load(assetPath("/textures/studio-env.webp"));
  studioEnvMap.mapping = THREE.EquirectangularReflectionMapping;
  studioEnvMap.colorSpace = THREE.SRGBColorSpace;

  return {
    clayNormalMap,
    clayRoughnessMap,
    studioEnvMap,
    dispose: () => {
      clayNormalMap.dispose();
      clayRoughnessMap.dispose();
      studioEnvMap.dispose();
    },
  };
}

/**
 * Lightweight 3D kiln vertical shading + clean ceramic Fresnel silhouette highlight.
 */
export function patchCeramicShader(
  material: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
  sharedUniforms: ClayShaderUniforms,
  carved = false
): void {
  material.customProgramCacheKey = () => carved ? "padasan" : "earthenware";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = sharedUniforms.uRimColor;
    shader.uniforms.uRimStrength = sharedUniforms.uRimStrength;
    shader.uniforms.mineral = sharedUniforms.mineral;
    shader.uniforms.relief = sharedUniforms.relief;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vClayPos;
varying vec3 vClayTangent;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vClayPos = position;
vClayTangent = normalMatrix * vec3(position.z, 0., -position.x);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform sampler2D mineral;
uniform sampler2D relief;
${carved ? "#define CARVED" : ""}
varying vec3 vClayPos;
varying vec3 vClayTangent;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
vec2 clayUv = vec2(atan(vClayPos.x, vClayPos.z) / 6.283185 + .5, vClayPos.y);
vec2 rock = vec2(clayUv.x*4., clayUv.y*1.2);
float grit = texture2D(mineral, rock).r - 0.60;
float flecks = texture2D(mineral, rock*.25).r - 0.60;
float dust = texture2D(mineral, rock*.5).r - 0.60;
diffuseColor.rgb *= 1. + grit * 1.55 + flecks * .55 + dust * .85;
diffuseColor.rgb *= mix(0.63, 1.0, smoothstep(-.89,-.56,vClayPos.y));
#ifdef CARVED
  vec3 band = texture2D(relief, vec2(clayUv.x*6., (clayUv.y + .072)*2.77)).rgb;
  diffuseColor.rgb *= .90 + .42*band.b;
  diffuseColor.rgb *= 1. - .32 * smoothstep(.48, .67, vClayPos.y);
#endif`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
vec3 tangentClay = normalize(vClayTangent + vec3(0.000001));
vec3 verticalClay = normalize(cross(normal,tangentClay));
vec2 delta = vec2(grit, dust) * .65;
#ifdef CARVED
  delta += (band.rg - .502) * 1.95;
#endif
normal = normalize(normal + tangentClay * delta.x + verticalClay * delta.y);`
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
float ceramicNdv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
float ceramicFresnel = pow(1.0 - ceramicNdv, 3.4);
gl_FragColor.rgb += uRimColor * (ceramicFresnel * uRimStrength * 0.42);`
      );
  };
  material.needsUpdate = true;
}
