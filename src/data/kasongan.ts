export function assetPath(path: `/${string}`) {
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
}

export type ModelId =
  | "vas-minimalis"
  | "guci-ukir"
  | "pot-tatakan"
  | "kendi-tradisional";

export type FinishId = "terakota" | "arang" | "kapur" | "glasir";
export type CatalogModelId = ModelId | "anggrek" | "anglo" | "kuali";
export type SizeId = "S" | "M" | "L";
export type LayerId = "top" | "finish" | "body" | "base";
export type ShippingZoneId = "diy" | "jawa" | "luar-jawa";
export type PackagingMode = "kardus" | "peti-kayu";

export interface PotterySizeSpec {
  id: SizeId;
  label: string;
  measureLabel: string;
  dimensionsCm: string;
  weightKg: number;
  basePriceMin: number;
  basePriceMax: number;
  scale3d: number;
  unitsPerCrate: number;
  crateCostMin: number;
  crateCostMax: number;
}

export interface ExplodeLayerSpec {
  id: LayerId;
  orderLabel: string;
  title: string;
  summary: string;
  craftDetail: string;
}

export interface PotteryModelSpec {
  id: ModelId;
  indexLabel: string;
  displayTitle: string;
  name: string;
  category: "Dekorasi & Vas" | "Pot & Taman" | "Perabot Tradisional";
  tagline: string;
  description: string;
  placement: string;
  defaultSize: SizeId;
  sizes: Record<SizeId, PotterySizeSpec>;
  layers: ExplodeLayerSpec[];
}

export interface FinishMoodTheme {
  stageBg: string;
  stageGlow: string;
  stageRing: string;
  ink: string;
  muted: string;
  accent: string;
  isDark: boolean;
  shardColor: string;
  chapterLabel: string;
}

export interface PotteryFinishSpec {
  id: FinishId;
  name: string;
  shortName: string;
  swatchHex: string;
  accentBorderHex: string;
  texturePath: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  bumpScale: number;
  priceMultiplier: number;
  processNote: string;
  careNote: string;
  moodTheme: FinishMoodTheme;
}

export interface CraftStage {
  step: number;
  title: string;
  durationHint: string;
  detail: string;
  whyItMatters: string;
}

export interface CatalogEntry {
  id: string;
  name: string;
  category: "Dekorasi & Vas" | "Pot & Taman" | "Perabot Tradisional";
  sizeRangeLabel: string;
  priceRangeLabel: string;
  placement: string;
  note: string;
  /** Only products with measured variants can enter the order estimator. */
  studioModelId?: ModelId;
  silhouetteType: CatalogModelId;
  previewFinish?: FinishId;
}

export interface BuyerFaq {
  id: string;
  question: string;
  answer: string;
}

export const STUDIO_SITE_INFO = {
  brandName: "Bhumi Kasongan",
  regionLabel: "Bangunjiwo, Bantul, Yogyakarta",
  isPrototype: true,
  whatsappNumber: "6280000000000",
  whatsappDisplay: "+62 800-0000-0000 (Nomor Placeholder Purwarupa)",
  mapsUrl:
    "https://maps.google.com/?q=Sentra+Kerajinan+Gerabah+Kasongan+Bangunjiwo+Kasihan+Bantul",
  openHours: "Setiap hari, umumnya 08.00 - 16.00 WIB",
  heritageFacts: {
    village: "Dusun Kasongan, Kalurahan Bangunjiwo, Kapanewon Kasihan, Bantul",
    riverSource: "Endapan tanah liat berkualitas di sekitar Sungai Bedog",
    turningPointYear: "1971",
    mentorName: "Sapto Hudoyo",
  },
  assets: {
    heroAtelier: assetPath("/images/hero-pottery-atelier.webp"),
    craftWheel: assetPath("/images/craft-potter-wheel.webp"),
    craftKiln: assetPath("/images/craft-kiln-finish.webp"),
  },
} as const;

export const POTTERY_FINISHES: Record<FinishId, PotteryFinishSpec> = {
  terakota: {
    id: "terakota",
    name: "Terakota Bakar Alami",
    shortName: "Terakota",
    swatchHex: "#A64427",
    accentBorderHex: "#7A301A",
    texturePath: assetPath("/textures/tex-terracotta.webp"),
    roughness: 0.86,
    metalness: 0.02,
    clearcoat: 0.0,
    bumpScale: 0.028,
    priceMultiplier: 1.0,
    processNote:
      "Tanah lempung dibakar memakai jerami dan sekam hingga keluar warna cokelat kemerahan alami tanpa cat kimia.",
    careNote:
      "Permukaan tetap berpori sehingga akar tanaman bisa bernapas, ideal untuk pot taman dan nuansa tropis.",
    moodTheme: {
      stageBg: "#581214",
      stageGlow: "#8C251C",
      stageRing: "#B93D23",
      ink: "#FFFFFF",
      muted: "#F7E8DF",
      accent: "#FFD29D",
      isDark: true,
      shardColor: "#C84B2A",
      chapterLabel: "BAKAR SEKAM ALAMI",
    },
  },
  arang: {
    id: "arang",
    name: "Hitam Bakar Arang",
    shortName: "Arang",
    swatchHex: "#2A2421",
    accentBorderHex: "#171311",
    texturePath: assetPath("/textures/tex-charcoal.webp"),
    roughness: 0.82,
    metalness: 0.04,
    clearcoat: 0.04,
    bumpScale: 0.026,
    priceMultiplier: 1.1,
    processNote:
      "Mendapat perlakuan pengasapan dan pewarnaan mineral gelap doff yang menonjolkan kontur putar tangan.",
    careNote:
      "Cocok untuk sudut interior modern atau kafe minimalis. Cukup dilap dengan kain kering lembut.",
    moodTheme: {
      stageBg: "#15121E",
      stageGlow: "#2E2346",
      stageRing: "#5E4388",
      ink: "#FFFFFF",
      muted: "#DED9EE",
      accent: "#E0A96D",
      isDark: true,
      shardColor: "#5C536F",
      chapterLabel: "PENGASAPAN ARANG",
    },
  },
  kapur: {
    id: "kapur",
    name: "Putih Kapur Antik",
    shortName: "Kapur Antik",
    swatchHex: "#DDD3C4",
    accentBorderHex: "#AFA392",
    texturePath: assetPath("/textures/tex-kapur.webp"),
    roughness: 0.88,
    metalness: 0.0,
    clearcoat: 0.0,
    bumpScale: 0.032,
    priceMultiplier: 1.15,
    processNote:
      "Lapisan mineral kapur putih disapukan tipis di atas terakota lalu diampelas halus agar urat tanah liat tetap terlihat.",
    careNote:
      "Disarankan untuk area indoor atau teras beratap agar patina kapur awet dan tidak cepat berlumut.",
    moodTheme: {
      stageBg: "#DFD7C8",
      stageGlow: "#F4EFE4",
      stageRing: "#C7B299",
      ink: "#181411",
      muted: "#443B33",
      accent: "#96381A",
      isDark: false,
      shardColor: "#B89E7E",
      chapterLabel: "SAPUAN KAPUR ANTIK",
    },
  },
  glasir: {
    id: "glasir",
    name: "Glasir Cokelat Kilap",
    shortName: "Glasir",
    swatchHex: "#6D3F27",
    accentBorderHex: "#4A2918",
    texturePath: assetPath("/textures/tex-glasir.webp"),
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.72,
    bumpScale: 0.012,
    priceMultiplier: 1.25,
    processNote:
      "Dilapisi cairan glasir amber-cokelat dan pelindung akhir agar permukaan kedap air dan berkilau lembut.",
    careNote:
      "Tahan noda air dan mudah dibersihkan dengan lap basah. Cocok untuk vas bunga segar atau kendi meja saji.",
    moodTheme: {
      stageBg: "#112720",
      stageGlow: "#1F4D3D",
      stageRing: "#377C62",
      ink: "#FFFFFF",
      muted: "#D4EDE2",
      accent: "#E8BA6B",
      isDark: true,
      shardColor: "#4D826E",
      chapterLabel: "KILAP GLASIR TUNGKU",
    },
  },
};

export const MODEL_ORDER: ModelId[] = [
  "guci-ukir",
  "vas-minimalis",
  "pot-tatakan",
  "kendi-tradisional",
];

export const POTTERY_MODELS: Record<ModelId, PotteryModelSpec> = {
  "vas-minimalis": {
    id: "vas-minimalis",
    indexLabel: "02",
    displayTitle: "Vas Lempung",
    name: "Vas Lempung Minimalis",
    category: "Dekorasi & Vas",
    tagline: "Siluet ramping putar tangan untuk ranting kering atau meja tamu",
    description:
      "Dibentuk dengan teknik putar agar simetris dari bahu ke leher sempit. Cocok ditempatkan tunggal di sudut kafe maupun rak ruang keluarga.",
    placement: "Indoor & Teras Teduh",
    defaultSize: "M",
    sizes: {
      S: {
        id: "S",
        label: "Kecil (S)",
        measureLabel: "Tinggi 40 cm",
        dimensionsCm: "T 40 x Ø 18 cm",
        weightKg: 1.8,
        basePriceMin: 45000,
        basePriceMax: 45000,
        scale3d: 0.8,
        unitsPerCrate: 4,
        crateCostMin: 15000,
        crateCostMax: 35000,
      },
      M: {
        id: "M",
        label: "Sedang (M)",
        measureLabel: "Tinggi 55 cm",
        dimensionsCm: "T 55 x Ø 24 cm",
        weightKg: 3.2,
        basePriceMin: 95000,
        basePriceMax: 95000,
        scale3d: 1.0,
        unitsPerCrate: 2,
        crateCostMin: 25000,
        crateCostMax: 50000,
      },
      L: {
        id: "L",
        label: "Besar (L)",
        measureLabel: "Tinggi 80 cm",
        dimensionsCm: "T 80 x Ø 32 cm",
        weightKg: 6.5,
        basePriceMin: 225000,
        basePriceMax: 225000,
        scale3d: 1.2,
        unitsPerCrate: 1,
        crateCostMin: 40000,
        crateCostMax: 75000,
      },
    },
    layers: [
      {
        id: "top",
        orderLabel: "01",
        title: "Bibir & Leher Vas",
        summary: "Mulut vas dipertebal membulat agar tahan benturan ringan saat menata ranting.",
        craftDetail: "Ketebalan bibir sekitar 1,0 - 1,4 cm, dihaluskan memakai kain basah saat berputar.",
      },
      {
        id: "finish",
        orderLabel: "02",
        title: "Lapisan Finishing Luar",
        summary: "Selubung warna atau glasir yang menentukan tampilan dan ketahanan lembap.",
        craftDetail: "Diterapkan setelah pembakaran dasar dan pengampelasan halus.",
      },
      {
        id: "body",
        orderLabel: "03",
        title: "Dinding Tanah Liat Bakar",
        summary: "Badan inti dari tanah lempung Kasongan yang telah disaring dari kerikil.",
        craftDetail: "Dibakar dengan jerami/sekam untuk menghasilkan struktur kuat namun relatif ringan.",
      },
      {
        id: "base",
        orderLabel: "04",
        title: "Cincin Alas Penyeimbang",
        summary: "Tapak bawah diratakan dengan cincin penahan agar berdiri stabil di permukaan datar.",
        craftDetail: "Bagian bawah dibiarkan rata tanpa glasir berlebih agar tidak licin.",
      },
    ],
  },
  "guci-ukir": {
    id: "guci-ukir",
    indexLabel: "01",
    displayTitle: "Guci Ukir",
    name: "Guci Ukir Padasan",
    category: "Dekorasi & Vas",
    tagline: "Guci berleher tutup dengan sabuk relief tempel khas Kasongan",
    description:
      "Menggabungkan teknik putar badan besar dan teknik tempel ornamen relief pada bahu guci. Umum dipilih untuk lobi penginapan, teras rumah Jawa, atau sudut taman kering.",
    placement: "Indoor & Outdoor",
    defaultSize: "M",
    sizes: {
      S: {
        id: "S",
        label: "Kecil (S)",
        measureLabel: "Tinggi 50 cm",
        dimensionsCm: "T 50 x Ø 28 cm",
        weightKg: 4.5,
        basePriceMin: 185000,
        basePriceMax: 185000,
        scale3d: 0.78,
        unitsPerCrate: 2,
        crateCostMin: 25000,
        crateCostMax: 45000,
      },
      M: {
        id: "M",
        label: "Sedang (M)",
        measureLabel: "Tinggi 75 cm",
        dimensionsCm: "T 75 x Ø 38 cm",
        weightKg: 7.8,
        basePriceMin: 290000,
        basePriceMax: 290000,
        scale3d: 1.0,
        unitsPerCrate: 1,
        crateCostMin: 35000,
        crateCostMax: 60000,
      },
      L: {
        id: "L",
        label: "Jumbo (L)",
        measureLabel: "Tinggi 100 cm",
        dimensionsCm: "T 100 x Ø 46 cm",
        weightKg: 11.5,
        basePriceMin: 385000,
        basePriceMax: 385000,
        scale3d: 1.18,
        unitsPerCrate: 1,
        crateCostMin: 50000,
        crateCostMax: 75000,
      },
    },
    layers: [
      {
        id: "top",
        orderLabel: "01",
        title: "Tutup Guci & Pegangan Puncak",
        summary: "Penutup lepasan berlekuk untuk menjaga isi atau melengkapi siluet guci tinggi.",
        craftDetail: "Dibentuk terpisah dan disesuaikan ukurannya dengan mulut guci sebelum dijemur.",
      },
      {
        id: "finish",
        orderLabel: "02",
        title: "Sabuk Ukir & Selubung Patina",
        summary: "Ornamen relief timbul dan sapuan finishing yang mempertegas tekstur ukiran.",
        craftDetail: "Teknik cetak dan tempel tangan khas pengrajin Bangunjiwo sejak era 1970-an.",
      },
      {
        id: "body",
        orderLabel: "03",
        title: "Badan Guci Dinding Tebal",
        summary: "Rongga utama berdinding lebih tebal untuk menopang tinggi hingga 1 meter.",
        craftDetail: "Penjemuran matahari dilakukan bertahap supaya badan guci tidak retak saat dibakar.",
      },
      {
        id: "base",
        orderLabel: "04",
        title: "Tatakan Kaki Penopang",
        summary: "Bagian kaki diperlebar agar beban guci jumbo tersebar merata di lantai atau taman.",
        craftDetail: "Untuk ukuran 75-100 cm wajib memakai peti kayu terpisah saat kirim antar kota.",
      },
    ],
  },
  "pot-tatakan": {
    id: "pot-tatakan",
    indexLabel: "03",
    displayTitle: "Pot Tatakan",
    name: "Pot Terakota Bertatakan",
    category: "Pot & Taman",
    tagline: "Pot tanaman berpori alami lengkap dengan lubang drainase dan tatakan",
    description:
      "Dirancang untuk kesehatan akar tanaman hias dalam maupun luar ruang. Dinding berpori membantu menjaga kelembapan media tanam tanpa membuat akar tergenang.",
    placement: "Teras, Taman & Kafe",
    defaultSize: "M",
    sizes: {
      S: {
        id: "S",
        label: "Kecil (S)",
        measureLabel: "Diameter 20 cm",
        dimensionsCm: "Ø 20 x T 18 cm",
        weightKg: 1.6,
        basePriceMin: 25000,
        basePriceMax: 25000,
        scale3d: 0.82,
        unitsPerCrate: 6,
        crateCostMin: 15000,
        crateCostMax: 30000,
      },
      M: {
        id: "M",
        label: "Sedang (M)",
        measureLabel: "Diameter 30 cm",
        dimensionsCm: "Ø 30 x T 27 cm",
        weightKg: 3.8,
        basePriceMin: 85000,
        basePriceMax: 85000,
        scale3d: 1.0,
        unitsPerCrate: 3,
        crateCostMin: 25000,
        crateCostMax: 50000,
      },
      L: {
        id: "L",
        label: "Besar (L)",
        measureLabel: "Diameter 40 cm",
        dimensionsCm: "Ø 40 x T 36 cm",
        weightKg: 6.8,
        basePriceMin: 195000,
        basePriceMax: 195000,
        scale3d: 1.18,
        unitsPerCrate: 1,
        crateCostMin: 40000,
        crateCostMax: 75000,
      },
    },
    layers: [
      {
        id: "top",
        orderLabel: "01",
        title: "Lingkar Bibir Penguat",
        summary: "Sabuk bibir atas memudahkan pengangkatan pot saat berisi tanah dan tanaman.",
        craftDetail: "Ketebalan bibir ganda mencegah tepi pot mudah gompel saat dipindahkan.",
      },
      {
        id: "finish",
        orderLabel: "02",
        title: "Lapisan Finishing Luar",
        summary: "Pilihan tekstur luar yang tetap menyisakan pori tanah liat di sisi dalam.",
        craftDetail: "Untuk tanaman indoor seperti monstera atau kaktus, sisi dalam dibiarkan alami.",
      },
      {
        id: "body",
        orderLabel: "03",
        title: "Dinding Pot Berpori",
        summary: "Memungkinkan sirkulasi udara dan penguapan air berlebih melalui dinding tanah liat.",
        craftDetail: "Mengurangi risiko busuk akar dibanding pot plastik kedap udara.",
      },
      {
        id: "base",
        orderLabel: "04",
        title: "Lubang Drainase & Tatakan",
        summary: "Lubang tengah mengalirkan air siraman ke piringan tatakan agar lantai tetap bersih.",
        craftDetail: "Tatakan dapat dilepas saat diletakkan langsung di tanah taman outdoor.",
      },
    ],
  },
  "kendi-tradisional": {
    id: "kendi-tradisional",
    indexLabel: "04",
    displayTitle: "Kendi Air",
    name: "Kendi Air Tradisional",
    category: "Perabot Tradisional",
    tagline: "Wadah minum berleher ramping dan corong tuang warisan dapur Jawa",
    description:
      "Bentuk kendi klasik Kasongan dengan perut membulat dan cerat tuang samping. Dinding tanah liat alami memberi efek sejuk pada air minum atau tampil sebagai elemen dekorasi meja.",
    placement: "Ruang Tamu & Meja Saji",
    defaultSize: "M",
    sizes: {
      S: {
        id: "S",
        label: "Kecil (S)",
        measureLabel: "Tinggi 22 cm",
        dimensionsCm: "T 22 x Ø 14 cm",
        weightKg: 1.1,
        basePriceMin: 22000,
        basePriceMax: 22000,
        scale3d: 0.85,
        unitsPerCrate: 6,
        crateCostMin: 15000,
        crateCostMax: 30000,
      },
      M: {
        id: "M",
        label: "Sedang (M)",
        measureLabel: "Tinggi 28 cm",
        dimensionsCm: "T 28 x Ø 18 cm",
        weightKg: 1.5,
        basePriceMin: 35000,
        basePriceMax: 35000,
        scale3d: 1.0,
        unitsPerCrate: 4,
        crateCostMin: 20000,
        crateCostMax: 40000,
      },
      L: {
        id: "L",
        label: "Besar (L)",
        measureLabel: "Tinggi 34 cm",
        dimensionsCm: "T 34 x Ø 21 cm",
        weightKg: 2.1,
        basePriceMin: 50000,
        basePriceMax: 50000,
        scale3d: 1.14,
        unitsPerCrate: 2,
        crateCostMin: 25000,
        crateCostMax: 50000,
      },
    },
    layers: [
      {
        id: "top",
        orderLabel: "01",
        title: "Tutup & Leher Ramping",
        summary: "Leher tinggi berfungsi sebagai pegangan alami sekaligus menjaga air tetap bersih.",
        craftDetail: "Tutup kerucut kecil melindungi lubang pengisian atas dari debu.",
      },
      {
        id: "finish",
        orderLabel: "02",
        title: "Finishing Luar & Cincin Leher",
        summary: "Lapisan halus luar yang memudahkan pembersihan sekaligus memperindah tampilan.",
        craftDetail: "Untuk kendi air minum, bagian dalam tetap menggunakan tanah bakar tanpa cat kimia.",
      },
      {
        id: "body",
        orderLabel: "03",
        title: "Perut Kendi & Corong Tuang",
        summary: "Ruang penampung air berbentuk bulat dengan cerat miring yang ditempel presisi.",
        craftDetail: "Sambungan corong dihaluskan ganda dengan lempung basah agar tidak bocor.",
      },
      {
        id: "base",
        orderLabel: "04",
        title: "Alas Kaki Berlekuk",
        summary: "Tapak bawah berpinggiran tebal menjaga kendi tetap tegak ketika berisi penuh air.",
        craftDetail: "Diameter kaki dirancang seimbang terhadap sudut kemiringan corong tuang.",
      },
    ],
  },
};

export const CRAFT_STAGES: CraftStage[] = [
  {
    step: 1,
    title: "Pemilihan dan Penyaringan Tanah Lempung",
    durationHint: "Tahap persiapan bahan",
    detail:
      "Pengrajin mengambil tanah lempung dari endapan sekitar Sungai Bedog, Bantul, lalu membersihkannya dari kerikil, akar, dan pasir kasar. Tanah diuleni hingga liat, homogen, dan bebas gelembung udara.",
    whyItMatters:
      "Satu butir kerikil atau rongga udara yang tertinggal bisa membuat dinding gerabah pecah saat masuk tungku pembakaran.",
  },
  {
    step: 2,
    title: "Pembentukan Teknik Putar, Cetak, dan Tempel",
    durationHint: "Pembentukan siluet",
    detail:
      "Bentuk simetris seperti vas, pot, dan kendi dibuat di atas roda putar manual atau elektrik. Untuk ornamen relief, sabuk ukir, atau corong kendi, pengrajin menambahkan detail memakai teknik cetak dan tempel tangan.",
    whyItMatters:
      "Kombinasi putar dan tempel inilah yang membedakan ukiran khas Kasongan dari keramik pabrik cetakan penuh.",
  },
  {
    step: 3,
    title: "Penjemuran Alami di Bawah Sinar Matahari",
    durationHint: "Pengeringan bertahap",
    detail:
      "Gerabah mentah diangin-anginkan lebih dulu di tempat teduh, baru kemudian dijemur langsung di halaman pengrajin sampai warna tanah berubah pucat merata dan kadar air benar-benar menguap.",
    whyItMatters:
      "Menjemur terlalu mendadak atau masih lembap saat dibakar menyebabkan retak rambut bahkan pecah di dalam tungku.",
  },
  {
    step: 4,
    title: "Pembakaran Tradisional Jerami dan Sekam",
    durationHint: "Proses pembakaran",
    detail:
      "Gerabah disusun rapi lalu dibakar pada suhu rendah menggunakan tumpukan jerami, sekam padi, dan kayu bakar. Dari proses inilah lahir warna cokelat kemerahan alami khas terakota.",
    whyItMatters:
      "Pembakaran sekam menjaga pori mikro tanah liat tetap aktif sehingga pot terasa lebih sejuk untuk akar tanaman.",
  },
  {
    step: 5,
    title: "Ampelas, Cat, Glasir, dan Dekorasi Akhir",
    durationHint: "Penyelesaian akhir",
    detail:
      "Setelah dingin, permukaan diampelas halus lalu diberi karakter akhir sesuai pesanan: dibiarkan terakota alami, diasapi arang gelap, disapu kapur antik, dilapisi glasir, atau dililit tali rotan dan eceng gondok.",
    whyItMatters:
      "Tahap ini menentukan kecocokan penempatan produk, apakah untuk taman outdoor terbuka atau pajangan interior kafe.",
  },
];

export const CATALOG_ENTRIES: CatalogEntry[] = [
  {
    id: "cat-vas",
    name: "Vas Lempung Minimalis",
    category: "Dekorasi & Vas",
    sizeRangeLabel: "Tinggi 40 - 80 cm",
    priceRangeLabel: "Rp45.000 - Rp225.000",
    placement: "Indoor & Teras Teduh",
    note: "Tersedia untuk diputar, dibongkar lapisannya, dan dihitung di Studio 3D.",
    studioModelId: "vas-minimalis",
    silhouetteType: "vas-minimalis",
  },
  {
    id: "cat-guci",
    name: "Guci Ukir Padasan",
    category: "Dekorasi & Vas",
    sizeRangeLabel: "Tinggi 50 - 100 cm",
    priceRangeLabel: "Rp185.000 - Rp385.000",
    placement: "Indoor & Outdoor",
    note: "Ukuran besar khas lobi atau halaman. Mendukung Explode View 4 lapisan.",
    studioModelId: "guci-ukir",
    silhouetteType: "guci-ukir",
  },
  {
    id: "cat-pot-tatakan",
    name: "Pot Terakota Bertatakan",
    category: "Pot & Taman",
    sizeRangeLabel: "Diameter 20 - 40 cm",
    priceRangeLabel: "Rp25.000 - Rp195.000",
    placement: "Teras, Taman & Kafe",
    note: "Sudah berpasangan dengan tatakan dan lubang drainase. Tersedia di Studio 3D.",
    studioModelId: "pot-tatakan",
    silhouetteType: "pot-tatakan",
  },
  {
    id: "cat-kendi",
    name: "Kendi Air Tradisional",
    category: "Perabot Tradisional",
    sizeRangeLabel: "Tinggi 22 - 34 cm",
    priceRangeLabel: "Rp22.000 - Rp50.000",
    placement: "Ruang Tamu & Meja Saji",
    note: "Bentuk klasik bercorong samping. Tersedia untuk inspeksi 3D lengkap.",
    studioModelId: "kendi-tradisional",
    silhouetteType: "kendi-tradisional",
  },
  {
    id: "cat-pot-anggrek",
    name: "Pot Anggrek & Sukulen Kecil",
    category: "Pot & Taman",
    sizeRangeLabel: "Diameter 13 - 18 cm",
    priceRangeLabel: "Rp10.000 - Rp20.000",
    placement: "Outdoor & Rak Tanaman",
    note: "Tiga garis timbul mengitari pot yang meruncing ke bawah. Di tengah alasnya ada lubang untuk mengalirkan sisa air.",
    silhouetteType: "anggrek",
    previewFinish: "kapur",
  },
  {
    id: "cat-anglo",
    name: "Anglo Tanah Liat Tradisional",
    category: "Perabot Tradisional",
    sizeRangeLabel: "Diameter 22 - 30 cm",
    priceRangeLabel: "Rp25.000 - Rp55.000",
    placement: "Dapur & Warung Kuliner",
    note: "Tiga penyangga berada di bibir tungku. Putar anglo untuk melihat bukaan udara di bawah mangkuk arang.",
    silhouetteType: "anglo",
    previewFinish: "arang",
  },
  {
    id: "cat-kuali",
    name: "Kuali dan Dandang Soto Terakota",
    category: "Perabot Tradisional",
    sizeRangeLabel: "Diameter 20 - 32 cm",
    priceRangeLabel: "Rp20.000 - Rp50.000",
    placement: "Dapur & Meja Saji",
    note: "Dua pegangan melengkung mengapit badan kuali yang membulat. Tutupnya berbentuk kubah dengan kenop kecil di tengah.",
    silhouetteType: "kuali",
    previewFinish: "terakota",
  },
];

export const BUYER_FAQS: BuyerFaq[] = [
  {
    id: "faq-outdoor",
    question: "Apakah gerabah Kasongan aman diletakkan di taman outdoor dan terkena hujan?",
    answer:
      "Untuk area outdoor terbuka, pilih finishing Terakota Bakar Alami karena tanpa lapisan cat yang berisiko mengelupas saat terkena panas dan hujan bergantian. Finishing Putih Kapur Antik dan cat dekoratif lebih awet bila diletakkan di teras beratap atau interior.",
  },
  {
    id: "faq-glaze-vs-natural",
    question: "Apa bedanya pot terakota alami dengan pot berlapis glasir atau cat?",
    answer:
      "Terakota alami memiliki pori mikro yang membantu menguapkan kelebihan air sehingga cocok untuk tanaman yang sensitif terhadap akar tergenang. Sementara glasir lebih kedap air, mudah dilap, dan cocok untuk vas bunga berair atau tampilan kilap di dalam ruangan.",
  },
  {
    id: "faq-crate",
    question: "Bagaimana agar gerabah tidak pecah saat dikirim ke luar kota atau luar pulau?",
    answer:
      "Pengiriman keluar Yogyakarta dan barang berukuran besar seperti guci 75-100 cm memakai kemasan Peti Kayu berisi sekam, jerami, atau kardus penyangga berlapis dengan kisaran biaya kemas Rp15.000 - Rp75.000 per peti tergantung volume barang.",
  },
  {
    id: "faq-bulk",
    question: "Apakah bisa memesan dalam jumlah banyak untuk kafe, hotel, atau suvenir?",
    answer:
      "Banyak pengrajin di Kasongan melayani pesanan grosir dan suvenir, dengan harga dan waktu pengerjaan menyesuaikan jumlah unit. Di kalkulator pesanan halaman ini, jumlah 20 unit ke atas otomatis ditandai sebagai batch suvenir atau kafe untuk dinegosiasikan langsung.",
  },
];
