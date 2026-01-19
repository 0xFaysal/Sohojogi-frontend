"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HowItWorks() {
    const { t } = useLang();
    const sectionRef = useRef(null);

    useGSAP(() => {
        gsap.set(".step-card", {
            opacity: 0,
            y: 60,
        });

        gsap.set(".step-connector", {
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

        tl.to(".step-card", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: "power3.out",
        })
        .to(".step-connector", {
            scaleX: 1,
            duration: 0.6,
            stagger: 0.2,
            ease: "power2.out",
        }, "-=1");

    }, { scope: sectionRef });

    const steps = [
        {
            number: "01",
            icon: "👤",
            titleKey: "features.step1Title",
            descKey: "features.step1Desc",
            color: "from-purple-500 to-pink-500",
        },
        {
            number: "02",
            icon: "🏪",
            titleKey: "features.step2Title",
            descKey: "features.step2Desc",
            color: "from-blue-500 to-cyan-500",
        },
        {
            number: "03",
            icon: "📊",
            titleKey: "features.step3Title",
            descKey: "features.step3Desc",
            color: "from-green-500 to-emerald-500",
        },
        {
            number: "04",
            icon: "💰",
            titleKey: "features.step4Title",
            descKey: "features.step4Desc",
            color: "from-orange-500 to-red-500",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-linear-to-b from-violet-50/50 via-transparent to-pink-50/50 dark:from-violet-900/10 dark:via-transparent dark:to-pink-900/10" />
            
            <div className="container mx-auto px-4 relative z-10">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-6">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("features.howBadge")}</span>
                    </div>
                    
                    <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                        {t("features.howTitle")}
                    </h2>
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                        {t("features.howSubtitle")}
                    </p>
                </div>

                {/* Steps */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                    {steps.map((step, index) => (
                        <div key={index} className="relative">
                            {/* Connector Line */}
                            {index < steps.length - 1 && (
                                <div className="step-connector hidden lg:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-linear-to-r from-purple-500 to-pink-500" />
                            )}
                            
                            <div className="step-card h-full p-6 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10 group">
                                {/* Step Number */}
                                <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${step.color} flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    {step.icon}
                                </div>

                                {/* Step Number Badge */}
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-4">
                                    <span className="text-xs font-bold gradient-text">{t("features.step")} {step.number}</span>
                                </div>

                                <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-logo)" }}>
                                    {t(step.titleKey)}
                                </h3>

                                <p className="text-text-secondary leading-relaxed">
                                    {t(step.descKey)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
