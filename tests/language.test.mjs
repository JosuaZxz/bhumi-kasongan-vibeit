import test from "node:test";
import assert from "node:assert/strict";
import { english, categories } from "../src/data/english.ts";
import { BUYER_FAQS, MODEL_ORDER, CATALOG_ENTRIES, POTTERY_MODELS } from "../src/data/kasongan.ts";
import { buildWhatsAppOrderText, calculateOrderEstimate, formatRupiahRange } from "../src/lib/estimator.ts";

test("English covers every model, catalog item, process step and FAQ without changing order data", () => {
  for (const id of MODEL_ORDER) {
    const model = english.models[id];
    assert.ok(model.intro && model.name && model.description);
    assert.deepEqual(model.layers.map(layer => layer.id), ["top", "body", "base"]);
    for (const size of Object.values(model.sizes)) {
      const source = POTTERY_MODELS[id].sizes[size.id];
      assert.equal(size.basePriceMin, source.basePriceMin);
      assert.equal(size.weightKg, source.weightKg);
      assert.doesNotMatch(size.dimensionsCm, /\bT /);
    }
  }
  for (const [index, item] of english.catalog.entries()) {
    const source = CATALOG_ENTRIES[index];
    assert.equal(item.id, source.id);
    assert.equal(item.silhouetteType, source.silhouetteType);
    assert.ok(categories[item.category]);
    assert.notEqual(item.name, source.name);
  }
  for (const step of english.stages) assert.ok(step.shortLabel && step.imgAlt && step.detail);
  for (const [i, faq] of english.faqs.entries()) {
    assert.notEqual(faq.question, BUYER_FAQS[i].question);
    assert.notEqual(faq.answer, BUYER_FAQS[i].answer);
  }
});

test("order drafts default to Indonesian and keep the same totals in English", () => {
  const input = {
    modelId: "pot-tatakan", sizeId: "M", finishId: "arang", quantity: 23,
    packagingMode: "peti-kayu", buyerName: "Studio Test", destinationCity: "Semarang",
  };
  const estimate = calculateOrderEstimate(input);
  const id = buildWhatsAppOrderText(input, estimate);
  const en = buildWhatsAppOrderText(input, estimate, "en");
  assert.match(id, /Pot Terakota Bertatakan/);
  assert.match(en, /Terracotta Pot with Saucer/);
  assert.match(en, /8 wooden crates/);
  assert.match(en, /wholesale pricing/);
  assert.ok(id.includes(formatRupiahRange(estimate.totalMin, estimate.totalMax)));
  assert.ok(en.includes("Rp2,362,000 - Rp2,562,000"));
  for (const draft of [id, en]) {
    assert.ok(draft.includes(input.buyerName) && draft.includes(input.destinationCity));
  }
});
