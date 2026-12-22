import type { FinishId, CatalogModelId } from "@/data/kasongan";

export interface StudioWorldPalette {
  rimGlow: number;
  roughness: number;
  clearcoat: number;
  envIntensity: number;
  normalScale: number;
}

export const STUDIO_WORLD_PALETTES: Record<FinishId, StudioWorldPalette> = {
  terakota: {
    rimGlow: 0xffdfba,
    roughness: 0.9,
    clearcoat: 0.0,
    envIntensity: 0.44,
    normalScale: 0.34,
  },
  arang: {
    rimGlow: 0xffe3c7,
    roughness: 0.88,
    clearcoat: 0.05,
    envIntensity: 0.48,
    normalScale: 0.32,
  },
  kapur: {
    rimGlow: 0xfff8ed,
    roughness: 0.92,
    clearcoat: 0.0,
    envIntensity: 0.46,
    normalScale: 0.34,
  },
  glasir: {
    rimGlow: 0xffe8bf,
    roughness: 0.2,
    clearcoat: 0.88,
    envIntensity: 1.05,
    normalScale: 0.2,
  },
};

export const BASE_MODEL_YAW: Record<CatalogModelId, number> = {
  anggrek: 0,
  anglo: -0.24,
  kuali: 0.12,
  "guci-ukir": 0.14,
  "vas-minimalis": 0.2,
  "pot-tatakan": 0.26,
  "kendi-tradisional": -0.44,
};

export interface ModelFrameBounds {
  foot: number;
  height: number;
  width: number;
  base: number;
}

export const MODEL_FRAME_BOUNDS: Record<CatalogModelId, ModelFrameBounds> = {
  anggrek: { foot: 0.53, height: 1.06, width: 1.36, base: 0.82 },
  anglo: { foot: 0.6925, height: 1.385, width: 1.4, base: 1.18 },
  kuali: { foot: 0.775, height: 1.55, width: 1.86, base: 0.82 },
  "guci-ukir": { foot: 0.873, height: 1.833, width: 1.48, base: 0.68 },
  "vas-minimalis": { foot: 0.873, height: 1.663, width: 0.92, base: 0.55 },
  "pot-tatakan": { foot: 0.783, height: 1.428, width: 1.31, base: 0.89 },
  "kendi-tradisional": { foot: 0.783, height: 1.683, width: 1.66, base: 0.54 },
};
