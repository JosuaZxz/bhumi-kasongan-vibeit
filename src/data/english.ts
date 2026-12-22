import {
  BUYER_FAQS, CATALOG_ENTRIES, CRAFT_STAGES, POTTERY_FINISHES, POTTERY_MODELS,
  type CatalogEntry, type CatalogModelId, type FinishId, type ModelId,
  type PotteryFinishSpec, type PotteryModelSpec, type PotterySizeSpec,
} from "./kasongan.ts";

export type Language = "id" | "en";

export const categories = {
  "Semua": "All",
  "Dekorasi & Vas": "Decor & Vases",
  "Pot & Taman": "Pots & Garden",
  "Perabot Tradisional": "Traditional Homeware",
} satisfies Record<CatalogEntry["category"] | "Semua", string>;

const products = {
  "guci-ukir": {
    name: "Carved Padasan Jar", placement: "Indoors & outdoors",
    titleBreak: 1, intro: "A band of flowers wraps around the jar. Two curved handles frame its pointed lid.",
    description: "The potter throws the body on a wheel, then adds raised motifs by hand around the shoulder. A striking piece for a lobby, a Javanese veranda or a dry garden.",
    top: ["Lid and finial", "The sculpted lid lifts off and echoes the tall, tapered shape of the jar."],
    body: ["Thick clay walls", "Extra thickness helps the hollow body stand up to a meter tall."],
    base: ["Wide foot", "The broad foot spreads the weight evenly across the floor or garden soil."],
  },
  "vas-minimalis": {
    name: "Minimalist Clay Vase", placement: "Indoors & covered patios",
    titleBreak: 1, intro: "Rattan wraps around the slender neck. The narrow opening holds one or two stems in place.",
    description: "The potter draws the clay up on the wheel, tapering the shoulders into a narrow neck. Display it on its own in a café corner or on a living room shelf.",
    top: ["Rim and neck", "A thick, rounded lip protects the rim from small knocks as you arrange branches."],
    body: ["Fired clay walls", "The potter screens pebbles out of the local Kasongan clay before shaping the body."],
    base: ["Foot ring", "A level ring keeps the vase steady on a flat surface."],
  },
  "pot-tatakan": {
    name: "Terracotta Pot with Saucer", placement: "Patios, gardens & cafés",
    titleBreak: 2, intro: "The wide rim makes the pot easy to lift. The saucer catches excess water after watering.",
    description: "Porous clay helps regulate soil moisture and keeps roots from sitting in water. Designed for ornamental plants indoors and out.",
    top: ["Reinforced rim", "The wide rim gives you a firm grip even when the pot is full of soil."],
    body: ["Porous walls", "Air passes through the clay and excess moisture evaporates."],
    base: ["Drainage hole and saucer", "Water drains through a central hole into the saucer, keeping the floor dry."],
  },
  "kendi-tradisional": {
    name: "Kendi Water Jug", placement: "Living rooms & dining tables",
    titleBreak: 1, intro: "The rounded body and slender neck give you a comfortable grip as you pour from the side spout.",
    description: "This classic Kasongan water jug has a rounded belly and a side spout. The natural clay helps keep water cool, and the jug doubles as a table centerpiece.",
    top: ["Lid and neck", "The tall neck acts as a handle, while the lid keeps dust out of the water."],
    body: ["Body and spout", "The potter attaches an angled spout to the round water chamber by hand."],
    base: ["Raised foot", "A thick edge around the base keeps the jug upright even when full."],
  },
  anggrek: {
    name: "Small Orchid & Succulent Pot", placement: "Outdoors & plant shelves",
    description: "Three raised bands encircle the tapered pot. A hole in the center of the base drains excess water.",
  },
  anglo: {
    name: "Traditional Anglo Clay Stove", placement: "Kitchens & food stalls",
    description: "Three supports rise from the rim of this clay stove. Turn it around to see the air vent beneath the charcoal bowl.",
  },
  kuali: {
    name: "Terracotta Soup Pot", placement: "Kitchens & dining tables",
    description: "Two curved handles flank the rounded pot. A small knob sits at the center of its domed lid.",
  },
} satisfies Record<CatalogModelId, { name: string; placement: string; description: string } &
  Partial<Record<"top" | "body" | "base", [string, string]> & { intro: string; titleBreak: number }>>;

const finishCopy = {
  terakota: {
    name: "Natural Fired Terracotta", shortName: "Terracotta",
    processNote: "Firing the clay with straw and rice husks brings out its natural reddish brown without paint.",
    careNote: "The porous surface lets roots breathe, making it a good choice for garden pots.",
  },
  arang: {
    name: "Charcoal Black", shortName: "Charcoal",
    processNote: "Smoke and dark mineral pigments give the clay a matte finish that highlights the marks of the potter’s wheel.",
    careNote: "Wipe with a soft, dry cloth. The matte finish suits modern interiors and cafés.",
  },
  kapur: {
    name: "Antique Limewash", shortName: "Limewash",
    processNote: "The potter brushes a thin layer of white lime over the terracotta and sands it gently to reveal the grain of the clay.",
    careNote: "Keep indoors or on a covered patio to preserve the patina and discourage moss.",
  },
  glasir: {
    name: "Glossy Brown Glaze", shortName: "Glaze",
    processNote: "An amber-brown glaze and a protective topcoat seal the surface and give it a soft sheen.",
    careNote: "Water spots wipe off easily with a damp cloth. Ideal for fresh flowers or a water jug at the table.",
  },
} satisfies Record<FinishId, Pick<PotteryFinishSpec, "name" | "shortName" | "processNote" | "careNote">>;

const steps = [
  {
    shortLabel: "Prepare clay", durationHint: "Preparation",
    imgAlt: "A Kasongan potter shapes wet clay on the wheel",
    title: "Selecting and screening the clay",
    detail: "Potters gather clay near the Bedog River in Bantul. They remove stones, roots and coarse sand, then knead the clay until it is smooth and free of air pockets.",
    whyItMatters: "Even a small pebble or trapped air bubble can crack the pot in the kiln.",
  },
  {
    shortLabel: "Shape & carve", durationHint: "Shaping",
    imgAlt: "Kasongan jar with a band of hand-applied relief",
    title: "Throwing, molding and adding relief",
    detail: "Potters shape vases, pots and jugs on a manual or electric wheel. They mold ornaments, decorative bands and spouts separately, then attach them by hand.",
    whyItMatters: "Combining wheel throwing with hand-applied relief gives Kasongan pottery its distinctive texture.",
  },
  {
    shortLabel: "Sun-dry", durationHint: "Gradual drying",
    imgAlt: "Three terracotta and black-fired vessels drying",
    title: "Drying in the sun",
    detail: "Freshly shaped pieces rest in the shade before moving into the sunny courtyard. They stay there until the clay turns evenly pale and the remaining moisture evaporates.",
    whyItMatters: "Drying too quickly or firing damp clay can cause hairline cracks or break a piece in the kiln.",
  },
  {
    shortLabel: "Fire the clay", durationHint: "Firing",
    imgAlt: "Straw and rice husk firing alongside charcoal smoking in Kasongan",
    title: "Firing with straw and rice husks",
    detail: "Potters stack the dry pieces and fire them at a low temperature with straw, rice husks and firewood. The heat brings out the reddish brown of terracotta.",
    whyItMatters: "The clay retains tiny pores that help keep plant roots cool.",
  },
  {
    shortLabel: "Finish", durationHint: "Finishing",
    imgAlt: "A minimalist vase wrapped in rattan and water hyacinth fiber from Bangunjiwo",
    title: "Sanding, glazing and decorating",
    detail: "Once the clay cools, potters sand it smooth. They can leave it bare, darken it with charcoal smoke, brush on limewash, apply glaze or wrap it in rattan and water hyacinth fiber.",
    whyItMatters: "The finish helps determine where the piece works best, from an open garden to a café interior.",
  },
];

const questions = {
  "faq-outdoor": {
    question: "Can I leave Kasongan pottery outside in the rain?",
    answer: "Natural fired terracotta has no paint to peel as the weather changes. Antique limewash and decorative paint last longer indoors or on a covered patio.",
  },
  "faq-glaze-vs-natural": {
    question: "How does natural terracotta differ from glazed or painted pottery?",
    answer: "Tiny pores in bare terracotta let excess water evaporate, which suits plants with roots sensitive to waterlogging. Glaze seals the surface and wipes clean easily, making it a good choice for flower vases and glossy indoor pieces.",
  },
  "faq-crate": {
    question: "How do you protect pottery during long-distance shipping?",
    answer: "For deliveries outside Yogyakarta and large pieces such as 75–100 cm jars, potters use wooden crates lined with rice husks, straw or layers of cardboard. Packing costs Rp15,000–Rp75,000 per crate depending on volume.",
  },
  "faq-bulk": {
    question: "Can I order in bulk for a café, hotel or event?",
    answer: "Many Kasongan potters accept bulk and souvenir orders. Prices and lead times depend on quantity. The estimator flags orders of 20 or more pieces so you can ask the potter about wholesale pricing.",
  },
};

function englishSize(size: PotterySizeSpec) {
  const labels = { S: "Small", M: "Medium", L: "Large" };
  return {
    ...size,
    label: `${labels[size.id]} (${size.id})`,
    measureLabel: size.measureLabel.replace("Tinggi", "Height"),
    dimensionsCm: size.dimensionsCm.replace("T ", "H "),
  };
}

function englishModel(model: PotteryModelSpec) {
  const copy = products[model.id];
  const { S, M, L } = model.sizes;
  return {
    ...model, name: copy.name, placement: copy.placement, description: copy.description, intro: copy.intro, titleBreak: copy.titleBreak,
    sizes: { S: englishSize(S), M: englishSize(M), L: englishSize(L) },
    layers: model.layers.flatMap(layer => {
      if (layer.id === "finish") return [];
      const [title, summary] = copy[layer.id];
      return [{ ...layer, title, summary }];
    }),
  };
}

export const english = {
  models: Object.fromEntries(Object.values(POTTERY_MODELS).map(m => [m.id, englishModel(m)])) as Record<ModelId, ReturnType<typeof englishModel>>,
  finishes: Object.fromEntries(Object.values(POTTERY_FINISHES).map(f => [f.id, { ...f, ...finishCopy[f.id] }])) as Record<FinishId, PotteryFinishSpec>,
  catalog: CATALOG_ENTRIES.map(item => {
    const copy = products[item.silhouetteType];
    return {
      ...item, name: copy.name, placement: copy.placement, note: copy.description,
      sizeRangeLabel: item.sizeRangeLabel.replace("Tinggi", "Height"),
      priceRangeLabel: item.priceRangeLabel.replaceAll(".", ","),
    };
  }),
  stages: CRAFT_STAGES.map(stage => ({ ...stage, ...steps[stage.step - 1] })),
  faqs: BUYER_FAQS.map(faq => ({ ...faq, ...questions[faq.id as keyof typeof questions] })),
};
