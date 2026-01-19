"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function CreditScoreFeature() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const scoreRef = useRef(null);

    useGSAP(() => {
        gsap.set(".score-element", {
            opacity: 0,
            y: 40,
        });

        gsap.set(".score-bar", {
            scaleX: 0,
            transformOrigin: "left center",
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 60%",
                toggleActions: "play none none none",
            },
        });

        tl.to(".score-element", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
        })
        .to(".score-bar", {
            scaleX: 1,
            duration: 1,
            stagger: 0.15,
            ease: "power2.out",
        }, "-=0.5")
        .to(".score-value", {
            innerText: 742,
            duration: 1.5,
            snap: { innerText: 1 },
            ease: "power2.out",
        }, "-=1.2");

        // Continuous pulse on the score circle
        gsap.to(".score-pulse", {
            scale: 1.05,
            opacity: 0.5,
            duration: 1.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
        });
    }, { scope: sectionRef });

    const scoreComponents = [
        { key: "paymentHistory", weight: 40, color: "from-purple-500 to-pink-500" },
        { key: "creditUtilization", weight: 25, color: "from-blue-500 to-cyan-500" },
        { key: "creditAge", weight: 20, color: "from-green-500 to-emerald-500" },
        { key: "merchantDiversity", weight: 10, color: "from-orange-500 to-yellow-500" },
        { key: "activityFrequency", weight: 5, color: "from-pink-500 to-rose-500" },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-linear-to-br from-purple-50/50 via-transparent to-pink-50/50 dark:from-purple-900/10 dark:via-transparent dark:to-pink-900/10" />
            
            <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-7xl mx-auto">
                    {/* Left: Content */}
                    <div>
                        <div className="score-element inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-6">
                            <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <span className="text-sm font-semibold gradient-text">{t("features.scoreBadge")}</span>
                        </div>

                        <h2 
                            className="score-element text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
                            style={{ fontFamily: "var(--font-logo)" }}
                        >
                            {t("features.scoreTitle")}
                        </h2>

                        <p className="score-element text-lg text-text-secondary mb-8 leading-relaxed">
                            {t("features.scoreDesc")}
                        </p>

                        {/* Score Components */}
                        <div className="space-y-4">
                            {scoreComponents.map((component, index) => (
                                <div key={index} className="score-element">
                                    <div className="flex justify-between mb-2">
                                        <span className="font-medium">{t(`features.${component.key}`)}</span>
                                        <span className="text-text-secondary">{component.weight}%</span>
                                    </div>
                                    <div className="h-2 bg-border rounded-full overflow-hidden">
                                        <div 
                                            className={`score-bar h-full bg-linear-to-r ${component.color} rounded-full`}
                                            style={{ width: `${component.weight * 2}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Score Visual */}
                    <div className="score-element flex justify-center">
                        <div className="relative">
                            {/* Pulse Effect */}
                            <div className="score-pulse absolute inset-0 rounded-full bg-linear-to-br from-purple-500/20 to-pink-500/20 blur-xl" />
                            
                            {/* Score Circle */}
                            <div 
                                ref={scoreRef}
                                className="relative w-64 h-64 md:w-80 md:h-80 rounded-full bg-linear-to-br from-purple-500 to-pink-500 p-1"
                            >
                                <div className="w-full h-full rounded-full bg-bg flex flex-col items-center justify-center">
                                    <span className="text-sm text-text-secondary mb-1">{t("features.yourScore")}</span>
                                    <span className="score-value text-6xl md:text-7xl font-bold gradient-text">300</span>
                                    <span className="text-lg font-semibold text-green-500 mt-2">{t("features.tierGood")}</span>
                                    <span className="text-sm text-text-secondary">{t("features.outOf")}</span>
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute -top-4 -right-4 w-16 h-16 bg-linear-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg rotate-12">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-linear-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg -rotate-12">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
