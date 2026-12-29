"use client";

import { english } from "@/data/english";
import { useLanguage } from "./LanguageProvider";
import React, { useEffect, useRef, useState } from "react";
import { assetPath, STUDIO_SITE_INFO } from "@/data/kasongan";

const RAIL_ITEMS = [
	{
		step: 1,
		shortLabel: "Saring Lempung",
		imgSrc: STUDIO_SITE_INFO.assets.craftWheel,
		imgAlt: "Tangan pengrajin Kasongan membentuk tanah liat basah di roda putar",
		width: 1200,
		height: 675,
		tilt: "-2.5deg",
	},
	{
		step: 2,
		shortLabel: "Putar & Relief",
		imgSrc: assetPath("/images/collection/guci-ukir.webp"),
		imgAlt: "Guci ukir Kasongan dengan sabuk relief tempel tangan",
		width: 800,
		height: 880,
		tilt: "2deg",
	},
	{
		step: 3,
		shortLabel: "Jemur Terik",
		imgSrc: STUDIO_SITE_INFO.assets.heroAtelier,
		imgAlt: "Tiga siluet gerabah terakota dan hitam bakar mengering",
		width: 864,
		height: 1152,
		tilt: "-1.5deg",
	},
	{
		step: 4,
		shortLabel: "Bakar Sekam",
		imgSrc: STUDIO_SITE_INFO.assets.craftKiln,
		imgAlt: "Perbandingan pembakaran jerami sekam dan pengasapan arang Kasongan",
		width: 1200,
		height: 675,
		tilt: "2.5deg",
	},
	{
		step: 5,
		shortLabel: "Finishing Alami",
		imgSrc: assetPath("/images/collection/vas-minimalis.webp"),
		imgAlt: "Vas minimalis lilit tali rotan dan eceng gondok khas Bangunjiwo",
		width: 800,
		height: 880,
		tilt: "-2deg",
	},
];

export function CraftProcessSection() {
	const { t, data, en } = useLanguage();
	const [activeStep, setActiveStep] = useState<number>(1);
	const processSectionRef = useRef<HTMLElement>(null);
	const railTrackRef = useRef<HTMLDivElement>(null);

	const changeStep = (step: number) => {
		const nextStep = Math.max(1, Math.min(data.stages.length, step));
		const section = processSectionRef.current;
		if (section) {
			const travel = Math.max(1, section.offsetHeight - window.innerHeight);
			const progress = (nextStep - 1) / Math.max(1, data.stages.length - 1);
			const sectionTop = section.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, sectionTop + progress * travel);
		}
		setActiveStep(nextStep);
	};

	useEffect(() => {
		const section = processSectionRef.current;
		if (!section) return;

		const updateStepFromScroll = () => {
			const rect = section.getBoundingClientRect();
			const viewportHeight = Math.max(1, window.innerHeight);
			const travel = Math.max(1, section.offsetHeight - viewportHeight);
			const progress = Math.max(0, Math.min(1, -rect.top / travel));
			const nextStep = Math.min(
				data.stages.length,
				Math.max(1, Math.round(progress * (data.stages.length - 1)) + 1)
			);

			setActiveStep((current) => (current === nextStep ? current : nextStep));
		};

		updateStepFromScroll();
		window.addEventListener("scroll", updateStepFromScroll, { passive: true });
		window.addEventListener("resize", updateStepFromScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", updateStepFromScroll);
			window.removeEventListener("resize", updateStepFromScroll);
		};
	}, [data.stages.length]);

	useEffect(() => {
		const track = railTrackRef.current;
		if (!track) return;

		const syncActiveCard = () => {
			if (window.innerWidth > 680) return;

			const activeCard = track.querySelector<HTMLElement>(
				`[data-step="${activeStep}"]`
			);
			if (!activeCard) return;

			const left = activeCard.offsetLeft - (track.clientWidth - activeCard.offsetWidth) / 2;
			const reduceMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)"
			).matches;
			track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
		};

		syncActiveCard();
		window.addEventListener("resize", syncActiveCard, { passive: true });
		return () => window.removeEventListener("resize", syncActiveCard);
	}, [activeStep]);

	const currentStage =
		data.stages.find((s) => s.step === activeStep) ?? data.stages[0];

	return (
		<section
			id="proses"
			className="process-section"
			aria-labelledby="proses-heading"
			ref={processSectionRef}
		>
			<div className="container">
				<div className="process-headline-row">
					<div>
						<span className="section-kicker">{t("Proses pembuatan")}</span>
						<h2 id="proses-heading" className="poster-section-heading">
							{t("Dari lempung")} <em>{t("ke tungku")}</em>
						</h2>
					</div>
					<p className="editorial-lead">
						{t(
							"Dari menyaring tanah hingga memberi sentuhan akhir, ikuti lima tahap pembuatan gerabah di Kasongan."
						)}
					</p>
				</div>
			</div>

			<div className="process-sticky-anchor">
				<div className="container">
					<div className="crunch-rail-stage">
						<div className="crunch-rail-wire" aria-hidden="true" />
						<div className="crunch-rail-track" ref={railTrackRef}>
							{RAIL_ITEMS.map((item) => {
								const copy = en ? english.stages[item.step - 1] : item;
								const isCurr = item.step === activeStep;
								return (
									<button
										key={item.step}
										type="button"
										className={`crunch-rail-card ${
											isCurr ? "is-active" : ""
										}`}
										data-step={item.step}
										style={{ "--card-tilt": item.tilt } as React.CSSProperties}
										aria-pressed={isCurr}
										onClick={() => changeStep(item.step)}
									>
										<span className="crunch-step-badge tabular-nums">
											0{item.step}
										</span>
										<div className="crunch-thumb-box">
											<img
												src={item.imgSrc}
												alt={copy.imgAlt}
												width={item.width}
												height={item.height}
												loading="lazy"
											/>
										</div>
										<span className="crunch-rail-label">
											{copy.shortLabel}
										</span>
									</button>
								);
							})}
						</div>
					</div>

					<div className="process-minimal-readout">
						<div className="process-readout-copy">
							<h3 className="process-readout-title">
								<span className="tabular-nums">0{currentStage.step}.</span>{" "}
								{currentStage.title}
							</h3>
							<p className="process-readout-desc">{currentStage.detail}</p>
							<p className="process-readout-why">{currentStage.whyItMatters}</p>
						</div>

						<div
							className="vernier-ruler-bar"
							role="group"
							aria-label={t("Pilih tahapan proses pembakaran")}
						>
							<span className="vernier-counter tabular-nums">
								0{activeStep} / 05
							</span>
							<div className="vernier-track">
								{data.stages.map((stage) => {
									const isCurr = stage.step === activeStep;
									return (
										<button
											key={stage.step}
											type="button"
											className={`vernier-stop ${
												isCurr ? "is-active" : ""
											}`}
											aria-label={`${t("Lihat tahap")} 0${stage.step}: ${stage.title}`}
											aria-pressed={isCurr}
											onClick={() => changeStep(stage.step)}
										>
											<span className="vernier-needle" />
											<span className="vernier-sub-ticks" aria-hidden="true">
												<i />
												<i />
												<i />
												<i />
											</span>
										</button>
									);
								})}
							</div>
							<span className="vernier-tag">{currentStage.durationHint}</span>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
