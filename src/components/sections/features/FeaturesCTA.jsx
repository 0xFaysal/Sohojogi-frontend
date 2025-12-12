"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function FeaturesCTA() {
    const { t } = useLang();
    const sectionRef = useRef(null);

    useGSAP(() => {
        gsap.set(".cta-element", {
            opacity: 0,
            y: 40,
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 70%",
                toggleActions: "play none none none",
            },
        });

        tl.to(".cta-element", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out",
        });

        // Floating animation for decorative elements
        gsap.to(".cta-float", {
            y: -15,
            duration: 2.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            stagger: 0.4,
        });
    }, { scope: sectionRef });

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-5xl mx-auto">
                    {/* CTA Card */}
                    <div className="relative bg-linear-to-br from-purple-600 via-purple-700 to-pink-600 rounded-3xl p-10 md:p-16 overflow-hidden">
                        {/* Background Pattern */}
                        <div className="absolute inset-0 opacity-20">
                            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                    <pattern id="cta-dots" width="30" height="30" patternUnits="userSpaceOnUse">
                                        <circle cx="15" cy="15" r="1.5" fill="white"/>
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#cta-dots)"/>
                            </svg>
                        </div>

                        {/* Gradient Orbs */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-pink-400/20 rounded-full blur-3xl" />

                        {/* Floating Icons */}
                        <div className="cta-float absolute top-8 left-8 text-4xl opacity-30 hidden md:block">💳</div>
                        <div className="cta-float absolute top-12 right-16 text-3xl opacity-30 hidden md:block">📊</div>
                        <div className="cta-float absolute bottom-12 left-16 text-3xl opacity-30 hidden md:block">🏪</div>
                        <div className="cta-float absolute bottom-8 right-8 text-4xl opacity-30 hidden md:block">✨</div>

                        {/* Content */}
                        <div className="relative z-10 text-center">
                            <div className="cta-element inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-8">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                <span className="text-sm font-medium text-white">{t("features.ctaStatus")}</span>
                            </div>

                            <h2 
                                className="cta-element text-3xl md:text-5xl font-bold text-white mb-6"
                                style={{ fontFamily: "var(--font-logo)" }}
                            >
                                {t("features.ctaTitle")}
                            </h2>

                            <p className="cta-element text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
                                {t("features.ctaDesc")}
                            </p>

                            <div className="cta-element flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href="/register"
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-purple-700 font-semibold rounded-xl hover:bg-gray-100 transition-all duration-300 shadow-xl hover:shadow-2xl hover:-translate-y-1"
                                >
                                    {t("features.ctaButton")}
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </Link>
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all duration-300"
                                >
                                    {t("features.ctaContact")}
                                </Link>
                            </div>

                            {/* Trust Indicators */}
                            <div className="cta-element flex flex-wrap justify-center gap-6 mt-10 text-white/60 text-sm">
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span>{t("features.ctaTrust1")}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span>{t("features.ctaTrust2")}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span>{t("features.ctaTrust3")}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
