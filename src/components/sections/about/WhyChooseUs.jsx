"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function WhyChooseUs() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const titleRef = useRef(null);

    useGSAP(() => {
        gsap.set(titleRef.current, {
            opacity: 0,
            y: 50,
        });
        gsap.set(".feature-card", {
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
        .to(".feature-card", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out",
        }, "-=0.4");
    }, { scope: sectionRef });

    const features = [
        {
            titleKey: "about.feature1Title",
            descKey: "about.feature1Desc",
            color: "from-purple-500 to-pink-500",
            iconPath: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
        },
        {
            titleKey: "about.feature2Title",
            descKey: "about.feature2Desc",
            color: "from-blue-500 to-cyan-500",
            iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
        },
        {
            titleKey: "about.feature3Title",
            descKey: "about.feature3Desc",
            color: "from-green-500 to-emerald-500",
            iconPath: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
        },
        {
            titleKey: "about.feature4Title",
            descKey: "about.feature4Desc",
            color: "from-orange-500 to-red-500",
            iconPath: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
        },
        {
            titleKey: "about.feature5Title",
            descKey: "about.feature5Desc",
            color: "from-indigo-500 to-purple-500",
            iconPath: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
        },
        {
            titleKey: "about.feature6Title",
            descKey: "about.feature6Desc",
            color: "from-pink-500 to-rose-500",
            iconPath: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-br from-violet-50/50 via-transparent to-pink-50/50 dark:from-violet-900/5 dark:via-transparent dark:to-pink-900/5" />
            
            <div className="container mx-auto px-4 relative z-10">
                <div ref={titleRef} className="text-center mb-16">
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-6">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("about.whyBadge")}</span>
                    </div>
                    
                    <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                        {t("about.whyTitle")}
                    </h2>
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                        {t("about.whySubtitle")}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="feature-card group"
                        >
                            <div className="h-full p-8 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10">
                                <div className={`w-14 h-14 rounded-xl bg-linear-to-br ${feature.color} flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.iconPath} />
                                    </svg>
                                </div>

                                <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-logo)" }}>
                                    {t(feature.titleKey)}
                                </h3>

                                <p className="text-text-secondary leading-relaxed">
                                    {t(feature.descKey)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
