"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Mission() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const contentRef = useRef(null);

    useGSAP(() => {
        gsap.set(contentRef.current, {
            opacity: 0,
            y: 50,
        });

        gsap.to(contentRef.current, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none none",
            },
        });
    }, { scope: sectionRef });

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-4">
                <div
                    ref={contentRef}
                    className="max-w-4xl mx-auto text-center"
                >
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-8">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("about.missionBadge")}</span>
                    </div>
                    
                    <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ fontFamily: "var(--font-logo)" }}>
                        {t("about.missionTitle")}
                    </h2>
                    
                    <p className="text-lg md:text-xl text-text-secondary leading-relaxed">
                        {t("about.missionDesc")}
                    </p>
                </div>
            </div>
        </section>
    );
}
