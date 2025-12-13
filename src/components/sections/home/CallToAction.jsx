
"use client"

import React, { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useLang } from "../../../hooks/useLang"
import Link from "next/link"

export default function CallToAction() {
	const sectionRef = useRef(null)
	const cardRefs = useRef([])
	const buttonRef = useRef(null)
	const { lang, t } = useLang()

	useGSAP(() => {
		const ctx = gsap.context(() => {
			gsap.from(cardRefs.current, {
				y: 60,
				opacity: 0,
				stagger: 0.13,
				duration: 1.1,
				ease: "power3.out",
				scrollTrigger: {
					trigger: sectionRef.current,
					start: "top 80%",
					end: "bottom 60%",
					scrub: 1,
				},
			})
			gsap.from(buttonRef.current, {
				y: 40,
				opacity: 0,
				duration: 1,
				ease: "power3.out",
				scrollTrigger: {
					trigger: sectionRef.current,
					start: "top 80%",
					end: "bottom 60%",
					scrub: 1,
				},
			})
		}, sectionRef)
		return () => ctx.revert()
	}, { scope: sectionRef})


	return (
		<section ref={sectionRef} className="relative py-20 md:py-28 bg-bg dark:bg-bg overflow-hidden">
			{/* Subtle background glow */}
			<div className="absolute inset-0 pointer-events-none overflow-hidden">
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[420px] bg-gradient-to-br from-accent/20 via-pink/10 to-primary/20 dark:from-accent/30 dark:via-pink/20 dark:to-primary/30 rounded-full blur-[120px]" />
			</div>
			<div className="max-w-6xl mx-auto px-4 relative z-10">
				<div className="flex flex-col md:flex-row items-center justify-between gap-8 rounded-3xl shadow-2xl p-8 md:p-14 backdrop-blur-md border border-white/10 ">
					{/* Left: Headline, subtext, buttons */}
					<div className="flex-1 flex flex-col items-start justify-center gap-4 min-w-[270px] max-w-lg">
						<h2 className="text-3xl md:text-4xl font-bold text-fg drop-shadow-lg leading-tight mb-2">{t("cta.headline")}</h2>
						<p className="text-text-secondary text-base md:text-lg mb-4">{t("cta.desc")}</p>
						<div className="flex gap-4 mt-2">
							<button ref={buttonRef} className="px-7 py-3 rounded-xl gradient-btn text-white font-semibold text-base shadow-md hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-accent">
								<Link href="/signup">{t("cta.ctaBtn")}</Link>
							</button>
						</div>
					</div>

					{/* Right: Testimonial card */}
					<div className="flex-1 flex items-center justify-center min-w-[270px] max-w-xl">
						<div className="w-full bg-[#A855F7]/00 dark:bg-[#A855F7]/8 rounded-2xl p-7 md:p-8 shadow-xl border border-white/10 backdrop-blur-md">
							<div className="flex items-center mb-3">
								{[...Array(5)].map((_, i) => (
									<svg key={i} className="w-5 h-5 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.455a1 1 0 00-1.175 0l-3.38 2.455c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z"/></svg>
								))}
							</div>
							<p className="text-text text-base md:text-lg mb-4">{t("cta.review")}</p>
							<div className="mt-2">
								<span className="font-semibold text-text">Faysal Ahmed</span>
								<span className="block text-text/60 text-sm">Founder</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
