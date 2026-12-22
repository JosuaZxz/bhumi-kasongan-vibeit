import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWhatsAppOrderText,
  calculateDiyShippingEstimate,
  calculateOrderEstimate,
  formatRupiahRange,
  shouldRecommendCrate,
} from "../src/lib/estimator.ts";

test("calculateOrderEstimate computes fixed unit price for natural terracotta pot without crate inside DIY", () => {
  const result = calculateOrderEstimate({
    modelId: "pot-tatakan",
    finishId: "terakota",
    sizeId: "S",
    quantity: 2,
    zoneId: "diy",
    packagingMode: "kardus",
    buyerName: "Raka",
    destinationCity: "Sleman",
  });

  assert.equal(result.unitPriceMin, 25000);
  assert.equal(result.unitPriceMax, 25000);
  assert.equal(result.subtotalMin, 50000);
  assert.equal(result.subtotalMax, 50000);
  assert.equal(formatRupiahRange(result.unitPriceMin, result.unitPriceMax), "Rp25.000");
  assert.equal(result.cratesNeeded, 0);
  assert.equal(result.crateRecommended, false);
  assert.equal(result.totalMin, 50000);
  assert.equal(result.totalMax, 50000);
  assert.equal(result.isWholesaleBatch, false);
});

test("calculateOrderEstimate applies glaze multiplier and volumetric crate packing for outer island", () => {
  const result = calculateOrderEstimate({
    modelId: "guci-ukir",
    finishId: "glasir",
    sizeId: "L",
    quantity: 2,
    zoneId: "luar-jawa",
    packagingMode: "peti-kayu",
    buyerName: "Sinta",
    destinationCity: "Balikpapan",
  });

  assert.equal(result.unitPriceMin, 481000);
  assert.equal(result.unitPriceMax, 481000);
  assert.equal(result.cratesNeeded, 2);
  assert.equal(result.packagingCostMin, 100000);
  assert.equal(result.packagingCostMax, 150000);
  assert.equal(result.totalMin, 1062000);
  assert.equal(result.totalMax, 1112000);
  assert.equal(result.crateRecommended, true);
});

test("calculateOrderEstimate flags wholesale batch at >= 20 pcs and shouldRecommendCrate works", () => {
  assert.equal(shouldRecommendCrate("diy", "L"), true);
  assert.equal(shouldRecommendCrate("jawa", "S"), true);
  assert.equal(shouldRecommendCrate("diy", "M"), false);

  const input = {
    modelId: "kendi-tradisional",
    finishId: "kapur",
    sizeId: "S",
    quantity: 20,
    zoneId: "jawa",
    packagingMode: "peti-kayu",
    buyerName: "Kafe Senja",
    destinationCity: "Semarang",
  };
  const result = calculateOrderEstimate(input);
  assert.equal(result.isWholesaleBatch, true);
  assert.equal(result.cratesNeeded, 4);

  const text = buildWhatsAppOrderText(input, result);
  assert.match(text, /batch suvenir\/kafe/);
  assert.match(text, /Kendi Air Tradisional/);
  assert.match(text, /Semarang/);
  assert.equal(text.includes("—"), false);
});

test("buildWhatsAppOrderText formats antar (with single DIY distance fee, phone, address) and ambil-langsung delivery modes", () => {
  const diyShippingNear = calculateDiyShippingEstimate("dekat", 15.6);
  const diyShippingFar = calculateDiyShippingEstimate("jauh", 30);
  assert.equal(diyShippingNear.shippingFee, 20000);
  assert.equal(diyShippingNear.heavyLoad, false);
  assert.equal(diyShippingFar.shippingFee, 140000);
  assert.equal(diyShippingFar.heavyLoad, true);

  const antarInput = {
    modelId: "guci-ukir",
    finishId: "glasir",
    sizeId: "M",
    quantity: 2,
    zoneId: "diy",
    packagingMode: "kardus",
    buyerName: "Raka",
    buyerPhone: "081234567890",
    buyerEmail: "raka@example.com",
    destinationCity: "",
    fullAddress: "Jl. Kaliurang Km 9, Ngaglik, Sleman",
    deliveryMethod: "antar",
    diyDistanceId: "kota",
  };
  const antarResult = calculateOrderEstimate(antarInput);
  assert.equal(antarResult.unitPriceMin, 363000);
  assert.equal(antarResult.unitPriceMax, 363000);
  const antarText = buildWhatsAppOrderText(antarInput, antarResult);
  assert.match(antarText, /No\. Telepon\/WA: 081234567890/);
  assert.match(antarText, /Email: raka@example\.com/);
  assert.match(antarText, /Antar ke alamat \(Kota Yogyakarta & Ringroad, 10 - 20 km, DIY\)/);
  assert.match(antarText, /Alamat lengkap: Jl\. Kaliurang Km 9, Ngaglik, Sleman/);
  assert.match(antarText, /Harga produk: Rp726\.000\n/);
  assert.match(antarText, /Ongkir DIY \(Kota Yogyakarta & Ringroad, 10 - 20 km\): Rp35\.000/);
  assert.match(antarText, /Total produk \+ ongkir: Rp761\.000\n/);
  assert.equal(antarText.includes("Kemasan:"), false);
  assert.equal(antarText.includes("—"), false);

  const outerInput = {
    modelId: "guci-ukir",
    finishId: "glasir",
    sizeId: "M",
    quantity: 1,
    zoneId: "jawa",
    packagingMode: "kardus",
    buyerName: "Bima",
    buyerPhone: "081298765432",
    destinationCity: "Surabaya",
    fullAddress: "Jl. Darmo No. 10, Surabaya",
    deliveryMethod: "antar",
  };
  const outerText = buildWhatsAppOrderText(
    outerInput,
    calculateOrderEstimate(outerInput)
  );
  assert.match(outerText, /Antar ke alamat \(Surabaya, Luar Kota Pulau Jawa\)/);
  assert.match(outerText, /Total harga produk: Rp363\.000 \(ongkos kirim dikonfirmasi pengrajin\)/);

  const pickupInput = {
    modelId: "vas-minimalis",
    finishId: "terakota",
    sizeId: "S",
    quantity: 1,
    zoneId: "diy",
    packagingMode: "kardus",
    buyerName: "Sinta",
    destinationCity: "",
    deliveryMethod: "ambil-langsung",
    pickupNote: "Sabtu pagi",
  };
  const pickupResult = calculateOrderEstimate(pickupInput);
  const pickupText = buildWhatsAppOrderText(pickupInput, pickupResult);
  assert.match(pickupText, /Ambil langsung di Studio Bhumi Kasongan, Bantul/);
  assert.match(pickupText, /Rencana ambil: Sabtu pagi/);
  assert.match(pickupText, /Total harga produk: Rp45\.000\n/);
  assert.equal(pickupText.includes("Email:"), false);
  assert.equal(pickupText.includes("Kemasan:"), false);
  assert.equal(pickupText.includes("—"), false);
});

test("DIY freight uses the correct weight bracket at each threshold", () => {
  for (const [weight, fee] of [[25, 35000], [25.1, 49000], [80, 49000], [80.1, 63000]]) {
    assert.equal(calculateDiyShippingEstimate("kota", weight).shippingFee, fee);
  }
});

test("changing delivery mode keeps bilingual drafts and totals in sync without stale address data", () => {
  const input = {
    modelId: "guci-ukir", finishId: "glasir", sizeId: "M", quantity: 20,
    packagingMode: "kardus", zoneId: "diy", diyDistanceId: "jauh",
    deliveryMethod: "antar", buyerName: "Studio Test", buyerPhone: "0800000000",
    fullAddress: "Alamat uji", destinationCity: "Surabaya", pickupNote: "Saturday",
  };
  const local = calculateOrderEstimate(input);
  assert.equal(local.totalMin, 7440000);
  assert.equal(local.totalMax, local.totalMin);
  const draft = buildWhatsAppOrderText(input, local, "en");
  assert.match(draft, /Total including delivery: Rp7,440,000/);
  assert.match(draft, /Full address: Alamat uji/);
  assert.doesNotMatch(draft, /Surabaya|Saturday/);
  for (const change of [{ zoneId: "jawa" }, { deliveryMethod: "ambil-langsung" }]) {
    const order = { ...input, ...change };
    const estimate = calculateOrderEstimate(order);
    assert.equal(estimate.diyShipping, null);
    assert.equal(estimate.totalMin, 7260000);
    for (const language of ["id", "en"]) {
      const text = buildWhatsAppOrderText(order, estimate, language);
      assert.ok(text.includes(formatRupiahRange(7260000, 7260000, language)));
      assert.match(text, change.zoneId ? /Surabaya/ : /Saturday/);
      assert.doesNotMatch(text, change.zoneId ? /Saturday/ : /Alamat uji|Surabaya/);
    }
  }
});
