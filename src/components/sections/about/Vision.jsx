"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Vision() {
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
            <div className="absolute inset-0 bg-linear-to-br from-violet-50/50 via-transparent to-pink-50/50 dark:from-violet-900/5 dark:via-transparent dark:to-pink-900/5" />
            
            <div className="container mx-auto px-4 relative z-10">
                <div
                    ref={contentRef}
                    className="max-w-4xl mx-auto text-center"
                >
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20 rounded-full border border-blue-500/20 mb-8">
                        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("about.visionBadge")}</span>
                    </div>
                    
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight md:leading-tight" style={{ fontFamily: "var(--font-logo)" }}>
                        {t("about.visionTitle")}
                    </h2>
                    
                    <p className="text-lg md:text-xl text-text-secondary leading-relaxed">
                        {t("about.visionDesc")}
                    </p>
                </div>
            </div>
        </section>
    );
}
