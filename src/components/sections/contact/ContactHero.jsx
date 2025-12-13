"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/uiStore";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ContactHero() {
    const isReady = useUIStore((state) => state.isAppReady);
    const { t } = useLang();
    const containerRef = useRef(null);
    const badgeRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const glowRef1 = useRef(null);
    const glowRef2 = useRef(null);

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
            className="relative min-h-[60vh] flex items-center justify-center overflow-hidden"
        >
            {/* Enhanced gradient backgrounds */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-pink-50 dark:hidden" />

            {/* Animated gradient orbs */}
            <div
                ref={glowRef1}
                className="absolute top-10 right-[10%] w-[500px] h-[500px] bg-linear-to-br from-purple-300/40 to-pink-300/40 dark:from-purple-600/20 dark:to-pink-600/20 rounded-full blur-[100px] animate-pulse"
            />

            <div className="relative z-10 container mx-auto px-4 text-center">
                <div ref={badgeRef} className="inline-block mb-6">
                    <div className="relative px-6 py-2 bg-surface/90 dark:bg-surface/70 backdrop-blur-xl rounded-full border-2 border-border shadow-2xl group hover:scale-105 transition-transform duration-300">
                        <div className="absolute inset-0 bg-linear-to-r from-purple-500/10 to-pink-500/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <p className="relative text-sm font-bold gradient-text flex items-center gap-2">
                            <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
                            {t("contact.badge")}
                        </p>
                    </div>
                </div>

                <h1
                    ref={titleRef}
                    className="text-5xl md:text-7xl font-bold mb-6 leading-tight md:leading-tight bg-clip-text text-transparent bg-linear-to-r from-purple-600 via-pink-600 to-blue-600 dark:from-purple-400 dark:via-pink-400 dark:to-blue-400"
                    style={{ fontFamily: "var(--font-logo)" }}
                >
                    {t("contact.title")}
                </h1>

                <p
                    ref={subtitleRef}
                    className="text-lg md:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed"
                >
                    {t("contact.subtitle")}
                </p>

                {/* Call-to-action icons */}
                <div className="mt-10 flex items-center justify-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2 px-4 py-2 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-full border border-border hover:border-purple-500/50 transition-all duration-300 group cursor-pointer">
                        <div className="w-8 h-8 bg-linear-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span className="text-sm font-semibold">Email Us</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-full border border-border hover:border-blue-500/50 transition-all duration-300 group cursor-pointer">
                        <div className="w-8 h-8 bg-linear-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                        </div>
                        <span className="text-sm font-semibold">Call Us</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-full border border-border hover:border-pink-500/50 transition-all duration-300 group cursor-pointer">
                        <div className="w-8 h-8 bg-linear-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <span className="text-sm font-semibold">Visit Us</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
