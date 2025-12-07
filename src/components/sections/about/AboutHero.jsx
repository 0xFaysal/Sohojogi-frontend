"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/uiStore";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP);

export function AboutHero() {
    const isReady = useUIStore((state) => state.isAppReady);
    const { t } = useLang();
    const containerRef = useRef(null);
    const badgeRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const glowRef1 = useRef(null);
    const glowRef2 = useRef(null);

    // Set initial hidden states
    useGSAP(() => {
        gsap.set(badgeRef.current, {
            opacity: 0,
            y: 30,
            scale: 0.9,
        });
        gsap.set([titleRef.current, subtitleRef.current], {
            opacity: 0,
            y: 60,
        });
        gsap.set([glowRef1.current, glowRef2.current], {
            opacity: 0,
            scale: 0.8,
        });
    }, { scope: containerRef });

    // Reveal animation
    useGSAP(() => {
        if (!isReady) return;

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.to([glowRef1.current, glowRef2.current], {
            opacity: 1,
            scale: 1,
            duration: 1.5,
            stagger: 0.2,
            ease: "power2.out",
        })
        .to(badgeRef.current, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "back.out(1.7)",
        }, "-=1")
        .to(titleRef.current, {
            y: 0,
            opacity: 1,
            duration: 1,
        }, "-=0.8")
        .to(subtitleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
        }, "-=0.6");
    }, { dependencies: [isReady], scope: containerRef });

    return (
        <section
            ref={containerRef}
            className="relative min-h-[70vh] flex items-center justify-center overflow-hidden"
        >
            {/* Light mode background */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-pink-50 dark:hidden" />

            {/* Glow effects */}
            <div
                ref={glowRef1}
                className="absolute top-10 right-[10%] w-[500px] h-[500px] bg-linear-to-br from-purple-300/40 to-pink-300/40 dark:from-purple-600/20 dark:to-pink-600/20 rounded-full blur-[100px]"
            />
            <div
                ref={glowRef2}
                className="absolute bottom-[20%] left-[5%] w-[600px] h-[600px] bg-linear-to-br from-blue-200/50 to-violet-300/50 dark:from-violet-600/15 dark:to-blue-600/15 rounded-full blur-[120px]"
            />

            {/* Content */}
            <div className="relative z-10 container mx-auto px-4 text-center">
                {/* Badge */}
                <div ref={badgeRef} className="inline-block mb-6">
                    <div className="px-6 py-2 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-full border border-border shadow-lg">
                        <p className="text-sm font-semibold gradient-text">
                            {t("about.badge")}
                        </p>
                    </div>
                </div>

                {/* Title */}
                <h1
                    ref={titleRef}
                    className="text-5xl md:text-7xl font-bold mb-6 leading-tight md:leading-tight"
                    style={{ fontFamily: "var(--font-logo)" }}
                >
                    {t("about.title")}
                </h1>

                {/* Subtitle */}
                <p
                    ref={subtitleRef}
                    className="text-lg md:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed"
                >
                    {t("about.subtitle")}
                </p>
            </div>
        </section>
    );
}
