"use client";

import React, { useState } from "react";
import {
  assetPath,
  FinishId,
  MODEL_ORDER,
  ModelId,
  ShippingZoneId,
  SizeId,
  STUDIO_SITE_INFO,
} from "@/data/kasongan";
import {
  buildWhatsAppOrderText,
  calculateDiyShippingEstimate,
  calculateOrderEstimate,
  DeliveryMethod,
  DIY_DISTANCE_TIERS,
  DiyDistanceId,
  formatRupiah,
  formatRupiahRange,
} from "@/lib/estimator";
import { ArrowUpRight, Check, Copy, Download, Eye, MapPin, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { categories } from "@/data/english";
import type { Message } from "@/data/messages";
import { useLanguage } from "./LanguageProvider";

interface OrderEstimatorSectionProps {
  modelId: ModelId;
  onChangeModel: (id: ModelId) => void;
  finishId: FinishId;
  onChangeFinish: (id: FinishId) => void;
  sizeId: SizeId;
  onChangeSize: (id: SizeId) => void;
}

const ZONE_OPTIONS: Array<{
  id: ShippingZoneId;
  label: Message;
  caption: Message;
}> = [
  { id: "diy", label: "Area DIY", caption: "Tarif jarak dari Sentra Kasongan" },
  {
    id: "jawa",
    label: "Jawa di luar DIY",
    caption: "Ekspedisi darat antar kota",
  },
  {
    id: "luar-jawa",
    label: "Luar Pulau Jawa",
    caption: "Kargo kapal atau udara",
  },
];

const QTY_PRESETS = [1, 4, 10, 20] as const;

export function OrderEstimatorSection({
  modelId,
  onChangeModel,
  finishId,
  onChangeFinish,
  sizeId,
  onChangeSize,
}: OrderEstimatorSectionProps) {
  const { t, data, en, language, locale } = useLanguage();
  const [quantity, setQuantity] = useState<number>(2);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("antar");
  const [zoneId, setZoneId] = useState<ShippingZoneId>("diy");
  const [diyDistanceId, setDiyDistanceId] = useState<DiyDistanceId>("kota");
  const [buyerName, setBuyerName] = useState<string>("");
  const [buyerPhone, setBuyerPhone] = useState<string>("");
  const [buyerEmail, setBuyerEmail] = useState<string>("");
  const [destinationCity, setDestinationCity] = useState<string>("");
  const [fullAddress, setFullAddress] = useState<string>("");
  const [pickupNote, setPickupNote] = useState<string>("");
  const [formError, setFormError] = useState<Message | "">("");
  const [copied, setCopied] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);

  const model = data.models[modelId];
  const activeFinish = data.finishes[finishId];
  const sizeSpec = model.sizes[sizeId];

  const input = {
    modelId, finishId, sizeId, quantity, zoneId, packagingMode: "kardus" as const,
    buyerName, destinationCity, buyerPhone, buyerEmail, fullAddress,
    deliveryMethod, diyDistanceId, pickupNote,
  };
  const estimate = calculateOrderEstimate(input);
  const { diyShipping } = estimate;
  const previewText = buildWhatsAppOrderText(input, estimate, language);
  const price = (amount: number) => formatRupiah(amount, language);
  const range = (min: number, max: number) => formatRupiahRange(min, max, language);

  function showFieldError(id: string, message: Message) {
    setFormError(message);
    const field = document.getElementById(id);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }

  function handleDeliverySelect(nextMethod: DeliveryMethod) {
    setDeliveryMethod(nextMethod);
    if (formError) setFormError("");
  }

  async function handleCopySummary() {
    if (buyerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      showFieldError("est-email",
        "Format email belum valid. Periksa kembali atau kosongkan jika tidak ingin menyertakan email."
      );
      return;
    }

    setFormError("");
    try {
      await navigator.clipboard.writeText(previewText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      openDraft();
      setFormError(
        "Browser memblokir salin otomatis. Salin teks draf secara manual."
      );
    }
  }

  function downloadDraft() {
    const file = new Blob([previewText], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "bhumi-kasongan.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function openDraft() {
    setShowPreview(true);
    requestAnimationFrame(() => {
      const draft = document.getElementById("order-draft");
      draft?.focus({ preventScroll: true });
      draft?.scrollIntoView({ block: "center" });
    });
  }

  function handleOpenWhatsApp() {
    if (STUDIO_SITE_INFO.isPrototype) {
      setFormError("");
      openDraft();
      return;
    }

    if (!buyerName.trim()) {
      showFieldError("est-name",
        "Isi nama pemesan atau usaha terlebih dahulu agar draf WhatsApp siap dikirim ke pengrajin."
      );
      return;
    }

    if (deliveryMethod === "antar") {
      const digitsCount = buyerPhone.replace(/\D/g, "").length;
      if (digitsCount < 8) {
        showFieldError("est-phone",
          "Masukkan nomor telepon atau WhatsApp aktif (minimal 8 digit) untuk koordinasi pengantaran."
        );
        return;
      }
      if (zoneId !== "diy" && !destinationCity.trim()) {
        showFieldError("est-city",
          "Lengkapi kota atau kabupaten tujuan pengiriman terlebih dahulu."
        );
        return;
      }
      if (!fullAddress.trim()) {
        showFieldError("est-address",
          "Isi alamat lengkap pengiriman (nama jalan, nomor rumah, RT/RW, kecamatan, dan patokan)."
        );
        return;
      }
    }

    if (buyerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      showFieldError("est-email",
        "Format email belum valid. Periksa kembali atau kosongkan jika tidak ingin menyertakan email."
      );
      return;
    }

    setFormError("");
    const encoded = encodeURIComponent(previewText);
    const waUrl = `https://wa.me/${STUDIO_SITE_INFO.whatsappNumber}?text=${encoded}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  const cleanSizeName = sizeSpec.label.replace(/\s*\([SML]\)$/, "");
  const activeZoneLabel =
    ZONE_OPTIONS.find((z) => z.id === zoneId)?.label ?? "Area DIY";

  return (
    <section
      id="pesan"
      className="order-obsidian-section"
      aria-labelledby="estimasi-heading"
    >
      <div className="container">
        <div className="order-atelier-header">
          <div className="order-atelier-title-wrap">
            <h2 id="estimasi-heading" className="editorial-display-dark">
              {t("Rancang pesanan Anda")}
            </h2>
            <p className="editorial-lead-dark">
              {t("Sesuaikan model gerabah, lapisan finishing, ukuran, dan pilihan antar dengan estimasi ongkir jarak DIY atau ambil langsung di Kasongan.")}
            </p>
          </div>

          <div className="order-atelier-guarantees">
            <div className="order-guarantee-item">
              <Truck aria-hidden="true" size={18} />
              <span>{t("Hitung ongkir sesuai jarak area DIY atau ambil di bengkel")}</span>
            </div>
            <div className="order-guarantee-item">
              <ShieldCheck aria-hidden="true" size={18} />
              <span>{t("Lihat harga satuan dan estimasi ongkir")}</span>
            </div>
          </div>
        </div>

        <div className="order-atelier-grid">
          <form
            className="order-config-workbench"
            onSubmit={(event) => {
              event.preventDefault();
              handleOpenWhatsApp();
            }}
            noValidate
          >
            {/* Step 1: Model & Finishing */}
            <div
              className="atelier-step-block"
              role="group"
              aria-labelledby="step-work-heading"
            >
              <h3 id="step-work-heading" className="atelier-step-title">
                {t("Pilih karya & lapisan finishing")}
              </h3>

              <div
                className="atelier-model-grid"
                role="group"
                aria-label={t("Pilih model gerabah")}
              >
                {MODEL_ORDER.map((id) => {
                  const item = data.models[id];
                  const startingEstimate = calculateOrderEstimate({
                    modelId: id,
                    finishId,
                    sizeId: "S",
                    quantity: 1,
                    zoneId,
                    packagingMode: "kardus",
                    buyerName: "",
                    destinationCity: "",
                  });
                  const isActive = modelId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="atelier-model-card"
                      aria-pressed={isActive}
                      onClick={() => onChangeModel(id)}
                    >
                      <span className="atelier-model-thumb">
                        <img
                          src={assetPath(`/images/collection/${id}.webp`)}
                          alt=""
                          width={120}
                          height={132}
                          loading="lazy"
                        />
                      </span>
                      <span className="atelier-model-meta">
                        <strong className="atelier-model-name">
                          {en ? item.name : item.displayTitle}
                        </strong>
                        <span className="atelier-model-sub">{en ? categories[item.category] : item.category}</span>
                        <span className="atelier-model-price tabular-nums">
                          {t("Mulai")} {price(startingEstimate.unitPriceMin)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="atelier-sub-group">
                <div className="atelier-sub-head">
                  <span className="atelier-sub-label">{t("Finishing permukaan")}</span>
                  <span className="atelier-sub-active">{activeFinish.name}</span>
                </div>

                <div
                  className="atelier-finish-grid"
                  role="group"
                  aria-label={t("Pilih finishing permukaan")}
                >
                  {(Object.keys(data.finishes) as FinishId[]).map((fId) => {
                    const item = data.finishes[fId];
                    const markupPct = Math.round((item.priceMultiplier - 1) * 100);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="atelier-finish-pill"
                        aria-pressed={finishId === item.id}
                        onClick={() => onChangeFinish(item.id)}
                      >
                        <span
                          className="atelier-finish-swatch"
                          data-finish={item.id}
                          style={{ backgroundColor: item.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="atelier-finish-copy">
                          <strong>{item.name}</strong>
                          <span>
                            {markupPct === 0 ? t("Harga dasar") : `+${markupPct}%`}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="atelier-material-note">{activeFinish.careNote}</p>
              </div>
            </div>

            {/* Step 2: Size & Quantity */}
            <div
              className="atelier-step-block"
              role="group"
              aria-labelledby="step-size-heading"
            >
              <h3 id="step-size-heading" className="atelier-step-title">
                {t("Dimensi & jumlah pesanan")}
              </h3>

              <div
                className="atelier-size-grid"
                role="group"
                aria-label={t("Pilih ukuran pesanan")}
              >
                {(["S", "M", "L"] as SizeId[]).map((sId) => {
                  const spec = model.sizes[sId];
                  const specEst = calculateOrderEstimate({ ...input, sizeId: sId, quantity: 1 });
                  const shortTitle = spec.label.replace(/\s*\([SML]\)$/, "");
                  return (
                    <button
                      key={sId}
                      type="button"
                      className="atelier-size-card"
                      aria-pressed={sizeId === sId}
                      onClick={() => onChangeSize(sId)}
                    >
                      <span className="atelier-size-top">
                        <span className="atelier-size-badge">{sId}</span>
                        <span className="atelier-size-name">{shortTitle}</span>
                      </span>
                      <span className="atelier-size-dims tabular-nums">
                        {spec.dimensionsCm}
                      </span>
                      <span className="atelier-size-weight tabular-nums">
                        {spec.weightKg.toLocaleString(locale)} kg/unit
                      </span>
                      <strong className="atelier-size-price tabular-nums">
                        {range(
                          specEst.unitPriceMin,
                          specEst.unitPriceMax
                        )}
                      </strong>
                    </button>
                  );
                })}
              </div>

              <div className="atelier-qty-layout">
                <div className="obsidian-field">
                  <label htmlFor="est-qty">{t("Jumlah unit")}</label>
                  <div className="obsidian-qty-row">
                    <button
                      type="button"
                      className="obsidian-qty-btn"
                      aria-label={t("Kurangi jumlah")}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={17} aria-hidden="true" />
                    </button>
                    <input
                      id="est-qty"
                      type="number"
                      min={1}
                      max={500}
                      className="obsidian-input obsidian-qty-input tabular-nums"
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(
                          Math.max(
                            1,
                            Math.min(
                              500,
                              Math.floor(Number(event.target.value) || 1)
                            )
                          )
                        )
                      }
                    />
                    <button
                      type="button"
                      className="obsidian-qty-btn"
                      aria-label={t("Tambah jumlah")}
                      onClick={() => setQuantity((q) => Math.min(500, q + 1))}
                    >
                      <Plus size={17} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="obsidian-field">
                  <span>{t("Pilih cepat kuantitas")}</span>
                  <div
                    className="atelier-preset-row"
                    role="group"
                    aria-label={t("Pilih cepat jumlah pesanan")}
                  >
                    {QTY_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="atelier-preset-btn tabular-nums"
                        aria-pressed={quantity === preset}
                        onClick={() => setQuantity(preset)}
                      >
                        {preset === 20 ? t("20 pcs (Partai)") : preset === 1 ? "1 pc" : `${preset} pcs`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {estimate.isWholesaleBatch && (
                <div className="obsidian-batch-note" role="note">
                  <strong>{t("Catatan Pesanan Partai")} ({estimate.quantity} pcs):</strong>{" "}
                  {t("Jumlah ini masuk kategori suvenir atau proyek kafe/hotel untuk negosiasi harga grosir dan jadwal pembakaran khusus.")}
                </div>
              )}
            </div>

            {/* Step 3: Delivery or Direct Studio Pickup + DIY Distance Ongkir */}
            <div
              className="atelier-step-block"
              role="group"
              aria-labelledby="step-delivery-heading"
            >
              <h3 id="step-delivery-heading" className="atelier-step-title">
                {t("Metode pengambilan pesanan")}
              </h3>

              <div
                className="atelier-pack-grid"
                role="group"
                aria-label={t("Pilih antar atau ambil langsung")}
              >
                <button
                  type="button"
                  className="atelier-choice-card"
                  aria-pressed={deliveryMethod === "antar"}
                  onClick={() => handleDeliverySelect("antar")}
                >
                  <span className="atelier-choice-head">
                    <span className="atelier-delivery-label">
                      <Truck aria-hidden="true" size={17} />
                      <strong>{t("Antar")}</strong>
                    </span>
                  </span>
                  <span>
                    {t("Pesanan dikirim ke alamat tujuan dengan tarif jarak DIY atau ekspedisi luar daerah")}
                  </span>
                  <span className="atelier-choice-cost tabular-nums">
                    {zoneId === "diy"
                      ? `${t("Mulai")} ${price(
                          calculateDiyShippingEstimate(
                            "dekat",
                            estimate.totalWeightKg
                          ).shippingFee
                        )}`
                      : t("Ongkir dikonfirmasi pengrajin")}
                  </span>
                </button>

                <button
                  type="button"
                  className="atelier-choice-card"
                  aria-pressed={deliveryMethod === "ambil-langsung"}
                  onClick={() => handleDeliverySelect("ambil-langsung")}
                >
                  <span className="atelier-choice-head">
                    <span className="atelier-delivery-label">
                      <MapPin aria-hidden="true" size={17} />
                      <strong>{t("Ambil langsung")}</strong>
                    </span>
                  </span>
                  <span>
                    {t("Ambil langsung di Sentra Gerabah Kasongan, Bangunjiwo, Bantul")}
                  </span>
                  <span className="atelier-choice-cost">
                    {t("Tanpa ongkos kirim")}
                  </span>
                </button>
              </div>

              {deliveryMethod === "antar" ? (
                <>
                  <div className="atelier-sub-group">
                    <span className="atelier-sub-label">{t("Zona tujuan pengiriman")}</span>
                    <div
                      className="atelier-zone-grid"
                      role="group"
                      aria-label={t("Pilih tujuan pengiriman")}
                    >
                      {ZONE_OPTIONS.map((zone) => (
                        <button
                          key={zone.id}
                          type="button"
                          className="atelier-choice-card"
                          aria-pressed={zoneId === zone.id}
                          onClick={() => { setZoneId(zone.id); setFormError(""); }}
                        >
                          <strong>{t(zone.label)}</strong>
                          <span>{t(zone.caption)}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {diyShipping && (
                    <div className="atelier-sub-group">
                      <div className="atelier-sub-head">
                        <span className="atelier-sub-label">
                          {t("Jarak pengantaran di DIY (dari Kasongan, Bantul)")}
                        </span>
                        <span className="atelier-sub-active tabular-nums">
                          {diyShipping.tier.distanceLabel}
                        </span>
                      </div>

                      <div
                        className="atelier-distance-grid"
                        role="group"
                        aria-label={t("Pilih jarak pengantaran area DIY")}
                      >
                        {DIY_DISTANCE_TIERS.map((tier) => {
                          const tierEst = calculateDiyShippingEstimate(
                            tier.id,
                            estimate.totalWeightKg
                          );
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              className="atelier-choice-card"
                              aria-pressed={diyDistanceId === tier.id}
                              onClick={() => setDiyDistanceId(tier.id)}
                            >
                              <span className="atelier-choice-head">
                                <strong>{en ? tier.englishLabel : tier.areaLabel}</strong>
                                <span className="atelier-distance-badge tabular-nums">
                                  {tier.distanceLabel}
                                </span>
                              </span>
                              <span>{tier.areasHint}</span>
                              <span className="atelier-choice-cost tabular-nums">
                                {t("Ongkir")} {price(tierEst.shippingFee)}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {diyShipping.heavyLoad && (
                        <p className="atelier-advisory-note">
                          {en ? "Delivery adjusted for loads over 25 kg" : "Ongkir disesuaikan karena berat muatan melebihi 25 kg"} ({estimate.totalWeightKg.toLocaleString(locale)} kg).
                        </p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="atelier-pickup-note" role="note">
                  <strong>{t("Lokasi pengambilan:")}</strong>{" "}
                  {en ? "Kasongan, Bangunjiwo, Kasihan, Bantul, Yogyakarta (usually 8 am–4 pm daily, UTC+7)."
                    : STUDIO_SITE_INFO.heritageFacts.village + " (" + STUDIO_SITE_INFO.openHours + ")."}
                </div>
              )}
            </div>

            {/* Step 4: Buyer Details, Phone & Full Address */}
            <div
              className="atelier-step-block"
              role="group"
              aria-labelledby="step-buyer-heading"
            >
              <h3 id="step-buyer-heading" className="atelier-step-title">
                {deliveryMethod === "antar"
                  ? t("Informasi pemesan & alamat antar")
                  : t("Informasi pemesan")}
              </h3>
              {STUDIO_SITE_INFO.isPrototype && (
                <p className="order-dossier-footnote">
                  {en ? "Demo only. Leave these fields blank or use sample details."
                    : "Mode demo. Kosongkan kolom ini atau gunakan data contoh."}
                </p>
              )}

              <div className="order-row-two">
                <div className="obsidian-field">
                  <label htmlFor="est-name">{t("Nama pemesan atau usaha")}</label>
                  <input
                    id="est-name"
                    type="text"
                    autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "name"}
                    className="obsidian-input"
                    placeholder={t("Contoh: Raka / Kafe Senja")}
                    value={buyerName}
                    onChange={(event) => {
                      setBuyerName(event.target.value);
                      if (formError) setFormError("");
                    }}
                  />
                </div>

                <div className="obsidian-field">
                  <label htmlFor="est-phone">
                    {deliveryMethod === "antar"
                      ? t("Nomor telepon / WhatsApp")
                      : t("Nomor telepon / WhatsApp (opsional)")}
                  </label>
                  <input
                    id="est-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "tel"}
                    className="obsidian-input tabular-nums"
                    placeholder={t("Contoh: 0812-3456-7890")}
                    value={buyerPhone}
                    onChange={(event) => {
                      setBuyerPhone(event.target.value);
                      if (formError) setFormError("");
                    }}
                  />
                </div>
              </div>

              {deliveryMethod === "antar" ? (
                <>
                  {zoneId !== "diy" ? (
                    <div className="order-row-two">
                      <div className="obsidian-field">
                        <label htmlFor="est-city">{t("Kota atau kabupaten tujuan")}</label>
                        <input
                          id="est-city"
                          type="text"
                          autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "address-level2"}
                          className="obsidian-input"
                          placeholder={t("Contoh: Surabaya")}
                          value={destinationCity}
                          onChange={(event) => {
                            setDestinationCity(event.target.value);
                            if (formError) setFormError("");
                          }}
                        />
                      </div>

                      <div className="obsidian-field">
                        <label htmlFor="est-email">{t("Email (opsional)")}</label>
                        <input
                          id="est-email"
                          type="email"
                          inputMode="email"
                          autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "email"}
                          className="obsidian-input"
                          placeholder={t("Contoh: nama@email.com")}
                          value={buyerEmail}
                          onChange={(event) => {
                            setBuyerEmail(event.target.value);
                            if (formError) setFormError("");
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="obsidian-field">
                      <label htmlFor="est-email">{t("Email (opsional)")}</label>
                      <input
                        id="est-email"
                        type="email"
                        inputMode="email"
                        autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "email"}
                        className="obsidian-input"
                        placeholder={t("Contoh: nama@email.com")}
                        value={buyerEmail}
                        onChange={(event) => {
                          setBuyerEmail(event.target.value);
                          if (formError) setFormError("");
                        }}
                      />
                    </div>
                  )}

                  <div className="obsidian-field">
                    <label htmlFor="est-address">{t("Alamat lengkap pengiriman")}</label>
                    <textarea
                      id="est-address"
                      rows={3}
                      autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "street-address"}
                      className="obsidian-input obsidian-textarea"
                      placeholder={t("Nama jalan, nomor rumah/bangunan, RT/RW, kalurahan/kecamatan, dan patokan lokasi")}
                      value={fullAddress}
                      onChange={(event) => {
                        setFullAddress(event.target.value);
                        if (formError) setFormError("");
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="order-row-two">
                  <div className="obsidian-field">
                    <label htmlFor="est-email">{t("Email (opsional)")}</label>
                    <input
                      id="est-email"
                      type="email"
                      inputMode="email"
                      autoComplete={STUDIO_SITE_INFO.isPrototype ? "off" : "email"}
                      className="obsidian-input"
                      placeholder={t("Contoh: nama@email.com")}
                      value={buyerEmail}
                      onChange={(event) => {
                        setBuyerEmail(event.target.value);
                        if (formError) setFormError("");
                      }}
                    />
                  </div>

                  <div className="obsidian-field">
                    <label htmlFor="est-pickup-note">
                      {t("Rencana hari ambil (opsional)")}
                    </label>
                    <input
                      id="est-pickup-note"
                      type="text"
                      className="obsidian-input"
                      placeholder={t("Contoh: Sabtu pagi pukul 10.00 WIB")}
                      value={pickupNote}
                      onChange={(event) => setPickupNote(event.target.value)}
                    />
                  </div>
                </div>
              )}

              {formError && (
                <p className="obsidian-error-text" role="alert">
                  {t(formError)}
                </p>
              )}
            </div>
          </form>

          <aside
            className="order-dossier"
            aria-label={t("Ringkasan estimasi pesanan")}
          >
            <div className="order-dossier-hero">
              <div className="order-dossier-thumb" data-finish={finishId}>
                <img
                  src={assetPath(`/images/collection/${modelId}.webp`)}
                  alt={`${t("Pratinjau")} ${model.name}`}
                  width={160}
                  height={176}
                />
              </div>

              <div className="order-dossier-headline">
                <span className="order-dossier-placement">{model.placement}</span>
                <h3 className="order-dossier-title">{model.name}</h3>
                <div className="order-dossier-specs">
                  <span className="order-dossier-spec-pill">
                    <span
                      className="order-dossier-dot"
                      style={{ backgroundColor: activeFinish.swatchHex }}
                      aria-hidden="true"
                    />
                    {activeFinish.shortName}
                  </span>
                  <span className="order-dossier-spec-pill tabular-nums">
                    {sizeId} ({cleanSizeName})
                  </span>
                  <span className="order-dossier-spec-pill tabular-nums">
                    {sizeSpec.dimensionsCm}
                  </span>
                </div>
              </div>
            </div>

            <dl className="order-dossier-ledger">
              <div className="order-dossier-row">
                <dt>{t("Harga satuan")}</dt>
                <dd className="tabular-nums">
                  {range(estimate.unitPriceMin, estimate.unitPriceMax)}
                </dd>
              </div>

              <div className="order-dossier-row">
                <dt>Subtotal ({estimate.quantity} {en && estimate.quantity > 1 ? "units" : "unit"})</dt>
                <dd className="tabular-nums">
                  {range(estimate.subtotalMin, estimate.subtotalMax)}
                </dd>
              </div>

              <div className="order-dossier-row">
                <dt>{t("Metode pengambilan")}</dt>
                <dd>
                  {deliveryMethod === "antar"
                    ? t("Antar ke alamat")
                    : t("Ambil langsung")}
                </dd>
              </div>

              <div className="order-dossier-row">
                <dt>
                  {diyShipping
                    ? `${t("Ongkir DIY")} (${diyShipping.tier.distanceLabel})`
                    : t("Ongkos kirim")}
                </dt>
                <dd className="tabular-nums">
                  {deliveryMethod === "ambil-langsung"
                    ? t("Gratis (ambil sendiri)")
                    : diyShipping
                      ? price(diyShipping.shippingFee)
                      : t("Dikonfirmasi pengrajin")}
                </dd>
              </div>

              <div className="order-dossier-row">
                <dt>{t("Estimasi berat bersih")}</dt>
                <dd className="tabular-nums">
                  {estimate.totalWeightKg.toLocaleString(locale)} kg
                </dd>
              </div>
            </dl>

            <div className="order-dossier-total">
              <div className="order-dossier-total-head">
                <span>
                  {diyShipping
                    ? t("Total pesanan + ongkir")
                    : t("Total harga produk")}
                </span>
                <span className="order-dossier-zone-tag">
                  {deliveryMethod === "antar"
                    ? diyShipping
                      ? `DIY (${diyShipping.tier.distanceLabel})`
                      : t(activeZoneLabel)
                    : t("Studio Kasongan")}
                </span>
              </div>
              <strong className="tabular-nums">
                {range(estimate.totalMin, estimate.totalMax)}
              </strong>
              <p className="order-muted-note">
                {deliveryMethod === "ambil-langsung"
                  ? t("Tanpa ongkos kirim. Jadwal pengambilan langsung dikonfirmasi pengrajin via WhatsApp.")
                  : diyShipping
                    ? (en ? "Delivery is based on distance from Kasongan and total weight."
                      : "Estimasi ongkir DIY dihitung dari jarak Sentra Kasongan dan berat muatan.")
                    : t("Ongkos kirim luar DIY dikonfirmasi pengrajin sesuai alamat lengkap Anda.")}
              </p>
            </div>

            <div className="order-dossier-actions">
              <button
                type="button"
                className="atelier-primary-cta"
                onClick={handleOpenWhatsApp}
              >
                {STUDIO_SITE_INFO.isPrototype ? (
                  <>
                    <span>{en ? "Review WhatsApp draft" : "Tinjau draf WhatsApp"}</span>
                    <Eye aria-hidden="true" size={18} />
                  </>
                ) : (
                  <>
                    <span>{t("Buka draf WhatsApp")}</span>
                    <ArrowUpRight aria-hidden="true" size={18} />
                  </>
                )}
              </button>

              <div className="order-secondary-pair">
                <button
                  type="button"
                  className="btn-obsidian-line"
                  onClick={handleCopySummary}
                >
                  {copied ? (
                    <Check aria-hidden="true" size={16} />
                  ) : (
                    <Copy aria-hidden="true" size={16} />
                  )}
                  <span>{copied ? t("Tersalin") : t("Salin ringkasan")}</span>
                </button>

                {STUDIO_SITE_INFO.isPrototype ? (
                  <button type="button" className="btn-obsidian-line" onClick={downloadDraft}>
                    <Download aria-hidden="true" size={16} />
                    <span>{en ? "Save draft" : "Simpan draf"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-obsidian-line"
                    aria-expanded={showPreview}
                    onClick={() => setShowPreview((p) => !p)}
                  >
                    <Eye aria-hidden="true" size={16} />
                    <span>{showPreview ? t("Tutup pratinjau") : t("Lihat draf")}</span>
                  </button>
                )}
              </div>
            </div>

            {showPreview && (
              <>
                <pre className="obsidian-wa-preview" id="order-draft" tabIndex={-1}>{previewText}</pre>
                {STUDIO_SITE_INFO.isPrototype && (
                  <button type="button" className="btn-obsidian-line" onClick={() => setShowPreview(false)}>
                    {t("Tutup pratinjau")}
                  </button>
                )}
              </>
            )}

            {STUDIO_SITE_INFO.isPrototype && (
              <p className="order-dossier-footnote">
                {en ? "Demo only. No order or personal details are sent."
                  : "Mode demo. Pesanan dan data pribadi tidak dikirim."}
              </p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
