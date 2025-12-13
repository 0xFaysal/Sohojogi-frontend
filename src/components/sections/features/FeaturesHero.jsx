"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function FeaturesHero() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const contentRef = useRef(null);

    useGSAP(() => {
        gsap.set(".hero-element", {
            opacity: 0,
            y: 40,
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none none",
            },
        });

        tl.to(".hero-element", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out",
        });

        // Floating animation for icons
        gsap.to(".floating-icon", {
            y: -10,
            duration: 2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            stagger: 0.3,
        });
    }, { scope: sectionRef });

    const floatingIcons = [
        { icon: "💳", position: "top-[15%] left-[8%]", delay: 0 },
        { icon: "📊", position: "top-[25%] right-[10%]", delay: 0.2 },
        { icon: "🏪", position: "bottom-[30%] left-[5%]", delay: 0.4 },
        { icon: "🔒", position: "bottom-[20%] right-[8%]", delay: 0.6 },
        { icon: "📱", position: "top-[40%] left-[3%]", delay: 0.8 },
        { icon: "✨", position: "bottom-[40%] right-[5%]", delay: 1 },
    ];

    return (
        <section 
            ref={sectionRef} 
            className="relative min-h-[70vh] flex items-center justify-center py-20 overflow-hidden"
        >
            {/* Background Elements */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-50/50 via-transparent to-pink-50/50 dark:from-violet-900/10 dark:via-transparent dark:to-pink-900/10" />
            
            {/* Grid Pattern */}
            <div className="absolute inset-0 opacity-30 dark:opacity-20">
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="features-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-purple-300 dark:text-purple-800"/>
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#features-grid)"/>
                </svg>
            </div>

            {/* Gradient Orbs */}
            <div className="absolute top-[10%] right-[20%] w-[400px] h-[400px] bg-linear-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-[10%] left-[15%] w-[350px] h-[350px] bg-linear-to-br from-blue-500/20 to-violet-500/20 rounded-full blur-[100px]" />

            {/* Floating Icons */}
            {floatingIcons.map((item, index) => (
                <div 
                    key={index}
                    className={`floating-icon absolute ${item.position} text-3xl md:text-4xl opacity-60 hidden md:block`}
                    style={{ animationDelay: `${item.delay}s` }}
                >
                    {item.icon}
                </div>
            ))}

            {/* Content */}
            <div ref={contentRef} className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center">
                    {/* Badge */}
                    <div className="hero-element inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-8">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("features.badge")}</span>
                    </div>

                    {/* Title */}
                    <h1 
                        className="hero-element text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
                        style={{ fontFamily: "var(--font-logo)" }}
                    >
                        <span className="text-text-secondary">{t("features.titleLight")}</span>
                        {" "}
                        <span className="gradient-text">{t("features.titleBold")}</span>
                    </h1>

                    {/* Subtitle */}
                    <p className="hero-element text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
                        {t("features.subtitle")}
                    </p>

                    {/* Stats Row */}
                    <div className="hero-element flex flex-wrap justify-center gap-8 md:gap-16">
                        <div className="text-center">
                            <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">300-850</div>
                            <div className="text-sm text-text-secondary">{t("features.statScore")}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">1000+</div>
                            <div className="text-sm text-text-secondary">{t("features.statShops")}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">15+</div>
                            <div className="text-sm text-text-secondary">{t("features.statBanks")}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Wave */}
            <div className="absolute bottom-0 left-0 right-0">
                <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                    <path 
                        d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
                        className="fill-bg"
                    />
                </svg>
            </div>
        </section>
    );
}
