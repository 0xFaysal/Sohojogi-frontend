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
    const titleRef = useRef(null);
    const cardsRef = useRef(null);

    useGSAP(() => {
        gsap.set(titleRef.current, {
            opacity: 0,
            y: 50,
        });
        gsap.set(".work-step-card", {
            opacity: 0,
            y: 60,
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 70%",
                toggleActions: "play none none none",
            },
        });

        tl.to(titleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
        })
        .to(".work-step-card", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: "power3.out",
        }, "-=0.4");
    }, { scope: sectionRef });

    const steps = [
        {
            number: "01",
            titleKey: "about.step1Title",
            descKey: "about.step1Desc",
            color: "from-purple-500 to-pink-500",
            icon: "user",
        },
        {
            number: "02",
            titleKey: "about.step2Title",
            descKey: "about.step2Desc",
            color: "from-blue-500 to-cyan-500",
            icon: "clipboard",
        },
        {
            number: "03",
            titleKey: "about.step3Title",
            descKey: "about.step3Desc",
            color: "from-green-500 to-emerald-500",
            icon: "badge",
        },
        {
            number: "04",
            titleKey: "about.step4Title",
            descKey: "about.step4Desc",
            color: "from-orange-500 to-red-500",
            icon: "dollar",
        },
    ];

    const getIcon = (iconType) => {
        switch (iconType) {
            case "user":
                return (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                );
            case "clipboard":
                return (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                );
            case "badge":
                return (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                );
            case "dollar":
                return (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            default:
                return null;
        }
    };

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-4">
                <div ref={titleRef} className="text-center mb-16">
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-green-500/10 to-teal-500/10 dark:from-green-500/20 dark:to-teal-500/20 rounded-full border border-green-500/20 mb-6">
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("about.howBadge")}</span>
                    </div>
                    
                    <h2 className="text-4xl md:text-5xl font-bold" style={{ fontFamily: "var(--font-logo)" }}>
                        {t("about.howTitle")}
                    </h2>
                </div>

                <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="work-step-card relative group"
                        >
                            <div className="h-full p-8 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10">
                                {/* Number badge */}
                                <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-linear-to-br from-surface-alt to-surface flex items-center justify-center border border-border">
                                    <span className="text-xl font-bold gradient-text">{step.number}</span>
                                </div>

                                {/* Icon */}
                                <div className={`w-16 h-16 rounded-xl bg-linear-to-br ${step.color} flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                    {getIcon(step.icon)}
                                </div>

                                {/* Title */}
                                <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-logo)" }}>
                                    {t(step.titleKey)}
                                </h3>

                                {/* Description */}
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
