import { english, type Language } from "../data/english.ts";
import type {
  FinishId,
  ModelId,
  PackagingMode,
  ShippingZoneId,
  SizeId,
} from "../data/kasongan.ts";
import { POTTERY_FINISHES, POTTERY_MODELS } from "../data/kasongan.ts";

export type DeliveryMethod = "antar" | "ambil-langsung";
export type DiyDistanceId = "dekat" | "kota" | "menengah" | "jauh";

export interface DiyDistanceTier {
  id: DiyDistanceId;
  areaLabel: string;
  englishLabel: string;
  areasHint: string;
  distanceLabel: string;
  baseFee: number;
}

export const DIY_DISTANCE_TIERS: DiyDistanceTier[] = [
  {
    id: "dekat",
    englishLabel: "Kasongan & Bantul",
    areaLabel: "Sekitar Kasongan & Bantul",
    areasHint: "Kasihan, Sewon, Bantul Kota, Pajangan",
    distanceLabel: "0 - 10 km",
    baseFee: 20000,
  },
  {
    id: "kota",
    englishLabel: "Yogyakarta City & Ring Road",
    areaLabel: "Kota Yogyakarta & Ringroad",
    areasHint: "Kota Jogja, Gamping, Banguntapan, Depok",
    distanceLabel: "10 - 20 km",
    baseFee: 35000,
  },
  {
    id: "menengah",
    englishLabel: "North Sleman & Kulon Progo",
    areaLabel: "Sleman Utara & Kulon Progo",
    areasHint: "Ngaglik, Kalasan, Pakem, Sentolo, Wates",
    distanceLabel: "20 - 35 km",
    baseFee: 60000,
  },
  {
    id: "jauh",
    englishLabel: "Gunungkidul & DIY border",
    areaLabel: "Gunungkidul & Perbatasan DIY",
    areasHint: "Patuk, Playen, Wonosari, Temon, Prambanan",
    distanceLabel: "> 35 km",
    baseFee: 100000,
  },
];

export interface DiyShippingEstimate {
  tier: DiyDistanceTier;
  shippingFee: number;
  heavyLoad: boolean;
}

export interface OrderEstimateInput {
  modelId: ModelId;
  finishId: FinishId;
  sizeId: SizeId;
  quantity: number;
  zoneId?: ShippingZoneId;
  packagingMode: PackagingMode;
  buyerName: string;
  destinationCity: string;
  buyerPhone?: string;
  buyerEmail?: string;
  fullAddress?: string;
  deliveryMethod?: DeliveryMethod;
  diyDistanceId?: DiyDistanceId;
  pickupNote?: string;
}

export interface OrderEstimateResult {
  quantity: number;
  unitPriceMin: number;
  unitPriceMax: number;
  subtotalMin: number;
  subtotalMax: number;
  cratesNeeded: number;
  crateRecommended: boolean;
  packagingCostMin: number;
  packagingCostMax: number;
  totalMin: number;
  totalMax: number;
  totalWeightKg: number;
  isWholesaleBatch: boolean;
  packagingSummary: string;
  diyShipping: DiyShippingEstimate | null;
}

function roundToThousand(value: number): number {
  return Math.round(value / 1000) * 1000;
}

export function formatRupiah(amount: number, language: Language = "id"): string {
  return `Rp${amount.toLocaleString(language === "en" ? "en-US" : "id-ID")}`;
}

export function formatRupiahRange(min: number, max: number, language: Language = "id"): string {
  if (min === max) {
    return formatRupiah(min, language);
  }
  return `${formatRupiah(min, language)} - ${formatRupiah(max, language)}`;
}

export function shouldRecommendCrate(
  zoneId: ShippingZoneId,
  sizeId: SizeId
): boolean {
  return zoneId !== "diy" || sizeId === "L";
}

export function calculateDiyShippingEstimate(
  distanceId: DiyDistanceId,
  totalWeightKg: number
): DiyShippingEstimate {
  const tier =
    DIY_DISTANCE_TIERS.find((item) => item.id === distanceId) ??
    DIY_DISTANCE_TIERS[0];

  const heavyLoad = totalWeightKg > 25;
  const multiplier = totalWeightKg > 80 ? 1.8 : heavyLoad ? 1.4 : 1;

  return {
    tier,
    shippingFee: roundToThousand(tier.baseFee * multiplier),
    heavyLoad,
  };
}

export function calculateOrderEstimate(
  input: OrderEstimateInput
): OrderEstimateResult {
  const model = POTTERY_MODELS[input.modelId];
  const finish = POTTERY_FINISHES[input.finishId];
  const sizeSpec = model.sizes[input.sizeId];
  const safeQuantity = Math.max(1, Math.min(500, Math.floor(input.quantity || 1)));

  const unitPriceMin = roundToThousand(
    sizeSpec.basePriceMin * finish.priceMultiplier
  );
  const unitPriceMax = roundToThousand(
    sizeSpec.basePriceMax * finish.priceMultiplier
  );

  const subtotalMin = unitPriceMin * safeQuantity;
  const subtotalMax = unitPriceMax * safeQuantity;
  const totalWeightKg = Number((sizeSpec.weightKg * safeQuantity).toFixed(1));

  const crateRecommended = input.zoneId
    ? shouldRecommendCrate(input.zoneId, input.sizeId)
    : input.sizeId === "L";
  const useCrate = !input.deliveryMethod && input.packagingMode === "peti-kayu";
  const cratesNeeded =
    useCrate
      ? Math.ceil(safeQuantity / sizeSpec.unitsPerCrate)
      : 0;

  const packagingCostMin =
    useCrate
      ? cratesNeeded * sizeSpec.crateCostMin
      : 0;
  const packagingCostMax =
    useCrate
      ? cratesNeeded * sizeSpec.crateCostMax
      : 0;

  const diyShipping = input.deliveryMethod === "antar" && input.zoneId === "diy" && input.diyDistanceId
    ? calculateDiyShippingEstimate(input.diyDistanceId, totalWeightKg)
    : null;
  const totalMin = subtotalMin + packagingCostMin + (diyShipping?.shippingFee ?? 0);
  const totalMax = subtotalMax + packagingCostMax + (diyShipping?.shippingFee ?? 0);
  const isWholesaleBatch = safeQuantity >= 20;

  const packagingSummary =
    useCrate
      ? `${cratesNeeded} peti kayu + serabut pengaman (${sizeSpec.unitsPerCrate} unit/peti untuk ukuran ${sizeSpec.id})`
      : "Kardus tebal + lapisan jerami/kertas (disarankan untuk pengambilan langsung atau kiriman dalam area DIY)";

  return {
    quantity: safeQuantity,
    unitPriceMin,
    unitPriceMax,
    subtotalMin,
    subtotalMax,
    cratesNeeded,
    crateRecommended,
    packagingCostMin,
    packagingCostMax,
    totalMin,
    totalMax,
    totalWeightKg,
    isWholesaleBatch,
    packagingSummary,
    diyShipping,
  };
}

export function formatCrates(count: number, language: Language) {
  if (language === "id") return `${count} peti kayu`;
  return `${count} wooden ${count === 1 ? "crate" : "crates"}`;
}

export function buildWhatsAppOrderText(
  input: OrderEstimateInput,
  estimate: OrderEstimateResult,
  language: Language = "id"
): string {
  const en = language === "en";
  const model = (en ? english.models : POTTERY_MODELS)[input.modelId];
  const finish = (en ? english.finishes : POTTERY_FINISHES)[input.finishId];
  const size = model.sizes[input.sizeId];
  const missing = en ? "(not provided)" : "(Belum diisi)";
  const zoneLabels: Record<ShippingZoneId, string> = en
    ? { diy: "Yogyakarta area", jawa: "Elsewhere in Java", "luar-jawa": "Outside Java" }
    : { diy: "DIY & Sekitarnya", jawa: "Luar Kota Pulau Jawa", "luar-jawa": "Luar Pulau Jawa" };
  const zone = input.zoneId && zoneLabels[input.zoneId];
  const city = input.destinationCity.trim() || missing;
  const lines = [
    en ? "Hello Bhumi Kasongan, could you confirm availability and pricing for this order?"
      : "Halo pengrajin Bhumi Kasongan, saya ingin menanyakan ketersediaan dan konfirmasi pesanan berikut:",
    "",
    `${en ? "Name" : "Nama"}: ${input.buyerName.trim() || missing}`,
  ];

  if (input.buyerPhone?.trim()) {
    lines.push(`${en ? "Phone/WhatsApp" : "No. Telepon/WA"}: ${input.buyerPhone.trim()}`);
  }
  if (input.buyerEmail?.trim()) lines.push(`Email: ${input.buyerEmail.trim()}`);

  const { diyShipping } = estimate;
  const area = diyShipping
    ? `${en ? diyShipping.tier.englishLabel : diyShipping.tier.areaLabel}, ${diyShipping.tier.distanceLabel}`
    : "";
  if (input.deliveryMethod === "ambil-langsung") {
    lines.push(en ? "Pickup at Bhumi Kasongan Studio, Bantul" : "Pengambilan: Ambil langsung di Studio Bhumi Kasongan, Bantul");
    if (input.pickupNote?.trim()) {
      lines.push(`${en ? "Pickup plan" : "Rencana ambil"}: ${input.pickupNote.trim()}`);
    }
  } else if (input.deliveryMethod === "antar") {
    const destination = area ? `${area}, DIY` : [city, zone].filter(Boolean).join(", ");
    lines.push(
      `${en ? "Delivery to address" : "Pengambilan: Antar ke alamat"} (${destination})`,
      `${en ? "Full address" : "Alamat lengkap"}: ${input.fullAddress?.trim() || missing}`
    );
  } else {
    lines.push(`${en ? "Destination" : "Kota tujuan"}: ${city}${zone ? " (" + zone + ")" : ""}`);
  }

  const weight = estimate.totalWeightKg.toLocaleString(en ? "en-US" : "id-ID");
  lines.push(
    `${en ? "Product" : "Produk"}: ${model.name}`,
    `${en ? "Size" : "Ukuran"}: ${size.label} (${size.dimensionsCm})`,
    `${en ? "Finish" : "Finishing"}: ${finish.name}`,
    en ? `Quantity: ${estimate.quantity} (estimated weight: ${weight} kg)`
      : `Jumlah: ${estimate.quantity} pcs (estimasi berat ${weight} kg)`
  );

  const products = formatRupiahRange(estimate.subtotalMin, estimate.subtotalMax, language);
  const total = formatRupiahRange(estimate.totalMin, estimate.totalMax, language);
  if (diyShipping) {
    lines.push(
      `${en ? "Products" : "Harga produk"}: ${products}`,
      `${en ? "DIY delivery" : "Ongkir DIY"} (${area}): ${formatRupiah(diyShipping.shippingFee, language)}`,
      `${en ? "Total including delivery" : "Total produk + ongkir"}: ${total}`
    );
  } else if (input.deliveryMethod) {
    const note = input.deliveryMethod === "antar"
      ? (en ? " (shipping to be confirmed by the potter)" : " (ongkos kirim dikonfirmasi pengrajin)")
      : "";
    lines.push(`${en ? "Product total" : "Total harga produk"}: ${products}${note}`);
  } else if (en) {
    const packing = input.packagingMode === "peti-kayu"
      ? `${formatCrates(estimate.cratesNeeded, language)} with protective padding (capacity per crate: ${size.unitsPerCrate})`
      : "Cardboard box with straw or paper padding for pickup or delivery within Yogyakarta";
    lines.push(`Packaging: ${packing}`, `Estimated total including packaging: ${total} (shipping excluded)`);
  } else {
    lines.push(
      `Kemasan: ${estimate.packagingSummary}`,
      `Estimasi rentang produk + kemasan: ${total} (belum termasuk ongkos kirim ekspedisi)`
    );
  }
  if (estimate.isWholesaleBatch) {
    lines.push(en ? "Could you also confirm wholesale pricing and the production time for this bulk order?"
      : "Catatan: Permintaan masuk kategori batch suvenir/kafe (>= 20 pcs), mohon informasi harga grosir dan estimasi waktu produksi.");
  }
  return [...lines, en ? "Thank you." : "Terima kasih."].join("\n");
}