"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";
import { useUIStore } from "@/store/uiStore";

gsap.registerPlugin(useGSAP);

export default function NotFound() {
    const { t } = useLang();
    const theme = useUIStore((state) => state.theme);
    const containerRef = useRef(null);
    const titleRef = useRef(null);
    const numberRef = useRef(null);
    const contentRef = useRef(null);
    const cardsRef = useRef(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // Track mouse for parallax effect
    useEffect(() => {
        const handleMouseMove = (e) => {
            const { clientX, clientY } = e;
            const x = (clientX / window.innerWidth - 0.5) * 2;
            const y = (clientY / window.innerHeight - 0.5) * 2;
            setMousePosition({ x, y });
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // Parallax effect on cards
    useEffect(() => {
        const cards = document.querySelectorAll(".floating-card");
        cards.forEach((card, index) => {
            const speed = (index + 1) * 0.5;
            const x = mousePosition.x * speed * 15;
            const y = mousePosition.y * speed * 15;
            gsap.to(card, {
                x: x,
                y: y,
                duration: 0.5,
                ease: "power2.out",
            });
        });
    }, [mousePosition]);

    useGSAP(() => {
        // Initial states
        gsap.set(numberRef.current, {
            opacity: 0,
            scale: 0.5,
        });
        gsap.set(titleRef.current, {
            opacity: 0,
            y: 30,
        });
        gsap.set(contentRef.current, {
            opacity: 0,
            y: 20,
        });
        gsap.set(".floating-card", {
            opacity: 0,
            y: 100,
            rotation: 0,
        });

        // Animation timeline
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.to(numberRef.current, {
            opacity: 0.08,
            scale: 1,
            duration: 1.2,
            ease: "power2.out",
        })
        .to(titleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
        }, "-=0.8")
        .to(contentRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.6,
        }, "-=0.4")
        .to(".floating-card", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: {
                each: 0.15,
                from: "random",
            },
            ease: "back.out(1.4)",
        }, "-=0.4")
        .to(".floating-card", {
            rotation: (i) => [-12, 8, -6, 15, -10, 5][i] || 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out",
        }, "-=0.3");

        // Continuous floating animation for cards
        gsap.to(".floating-card", {
            y: "+=15",
            duration: 2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            stagger: {
                each: 0.3,
                from: "random",
            },
        });

    }, { scope: containerRef });

    const floatingCards = [
        { 
            text: t("error.card1") || "Get to know our stories", 
            rotation: -12, 
            position: "bottom-[15%] left-[5%]",
            delay: 0 
        },
        { 
            text: t("error.card2") || "Create lasting impact", 
            rotation: 8, 
            position: "bottom-[22%] left-[12%]",
            delay: 0.1 
        },
        { 
            text: t("error.card3") || "Team behind the brackets", 
            rotation: -6, 
            position: "bottom-[8%] left-[25%]",
            delay: 0.2 
        },
        { 
            text: t("error.card4") || "404 Page not found", 
            rotation: 0, 
            position: "bottom-[8%] left-[45%]",
            delay: 0.3,
            highlight: true 
        },
        { 
            text: t("error.card5") || "Where design takes shape", 
            rotation: 5, 
            position: "bottom-[15%] right-[8%]",
            delay: 0.4 
        },
        { 
            text: t("error.card6") || "Our narratives in design", 
            rotation: -8, 
            position: "bottom-[8%] right-[5%]",
            delay: 0.5 
        },
    ];

    return (
        <div 
            ref={containerRef}
            className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center transition-colors duration-300"
            style={{ backgroundColor: theme === 'dark' ? '#0D0118' : '#FFFFFF' }}
        >
            {/* Light Mode Background */}
            {theme !== 'dark' && (
                <>
                    <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-pink-50" />
                    
                    {/* Vector Grid Background - Light Mode */}
                    <div className="absolute inset-0">
                        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <pattern id="grid-light" width="60" height="60" patternUnits="userSpaceOnUse">
                                    <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(139,92,246,0.08)" strokeWidth="1"/>
                                </pattern>
                                <pattern id="dots-light" width="60" height="60" patternUnits="userSpaceOnUse">
                                    <circle cx="30" cy="30" r="1.5" fill="rgba(139,92,246,0.2)"/>
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#grid-light)"/>
                            <rect width="100%" height="100%" fill="url(#dots-light)"/>
                        </svg>
                        {/* Gradient Orbs - Light */}
                        <div className="absolute top-[10%] right-[15%] w-[400px] h-[400px] bg-linear-to-br from-purple-300/30 to-pink-300/30 rounded-full blur-[100px]" />
                        <div className="absolute bottom-[20%] left-[10%] w-[350px] h-[350px] bg-linear-to-br from-blue-300/30 to-violet-300/30 rounded-full blur-[100px]" />
                    </div>
                </>
            )}

            {/* Dark Mode Background */}
            {theme === 'dark' && (
                <div className="absolute inset-0">
                    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid-dark" width="60" height="60" patternUnits="userSpaceOnUse">
                                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
                            </pattern>
                            <pattern id="dots-dark" width="60" height="60" patternUnits="userSpaceOnUse">
                                <circle cx="30" cy="30" r="1.5" fill="rgba(168,85,247,0.12)"/>
                            </pattern>
                            <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="rgba(168,85,247,0.1)"/>
                                <stop offset="50%" stopColor="rgba(236,72,153,0.1)"/>
                                <stop offset="100%" stopColor="rgba(168,85,247,0.1)"/>
                            </linearGradient>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid-dark)"/>
                        <rect width="100%" height="100%" fill="url(#dots-dark)"/>
                        {/* Diagonal accent lines */}
                        <line x1="0" y1="100%" x2="40%" y2="0" stroke="url(#line-gradient)" strokeWidth="1"/>
                        <line x1="60%" y1="100%" x2="100%" y2="30%" stroke="url(#line-gradient)" strokeWidth="1"/>
                    </svg>
                    {/* Gradient Orbs - Dark */}
                    <div className="absolute top-[10%] right-[15%] w-[500px] h-[500px] bg-linear-to-br from-purple-600/15 to-pink-600/15 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[20%] left-[10%] w-[400px] h-[400px] bg-linear-to-br from-violet-600/10 to-blue-600/10 rounded-full blur-[120px]" />
                    <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-linear-to-br from-purple-900/20 to-transparent rounded-full blur-[150px]" />
                </div>
            )}

            {/* Large 404 Background Number */}
            <div 
                ref={numberRef}
                className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-1"
            >
                <span 
                    className="text-[30vw] md:text-[40vw] font-bold leading-none tracking-tighter transition-colors duration-300"
                    style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}
                >
                    404
                </span>
            </div>

            {/* Main Content */}
            <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                <h1 
                    ref={titleRef}
                    className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
                    style={{ fontFamily: "var(--font-logo)" }}
                >
                    <span style={{ color: theme === 'dark' ? '#C4B5D8' : '#475569' }}>{t("error.titleLight") || "You're in uncharted"}</span>
                    {" "}
                    <span style={{ color: theme === 'dark' ? '#F8FAFC' : '#0F172A' }}>{t("error.titleBold") || "design territory!"}</span>
                </h1>

                <div ref={contentRef} className="space-y-6">
                    <p 
                        className="text-lg md:text-xl max-w-xl mx-auto"
                        style={{ color: theme === 'dark' ? '#C4B5D8' : '#475569' }}
                    >
                        {t("error.description") || "Looks like you took a wrong turn. But don't worry, even the best explorers get lost sometimes!"}
                    </p>

                    <Link 
                        href="/"
                        className="inline-flex items-center gap-2 font-medium text-lg underline underline-offset-4 hover:text-purple-500 transition-colors group"
                        style={{ color: theme === 'dark' ? '#F8FAFC' : '#0F172A' }}
                    >
                        {t("error.returnHome") || "Return home"}
                        <svg 
                            className="w-5 h-5 group-hover:translate-x-1 transition-transform" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                </div>
            </div>

            {/* Floating Cards */}
            <div ref={cardsRef} className="absolute inset-0 pointer-events-none">
                {floatingCards.map((card, index) => (
                    <div
                        key={index}
                        className={`floating-card absolute ${card.position} pointer-events-auto`}
                        style={{ 
                            transform: `rotate(${card.rotation}deg)`,
                        }}
                    >
                        <div 
                            className="px-5 py-3 rounded-lg shadow-xl cursor-pointer transition-all duration-300 hover:scale-105"
                            style={{ 
                                backgroundColor: card.highlight 
                                    ? (theme === 'dark' ? 'rgba(255,255,255,0.1)' : '#F8FAFC') 
                                    : '#FFFFFF',
                                border: card.highlight 
                                    ? (theme === 'dark' ? '1px solid rgba(255,255,255,0.2)' : '1px solid #E2E8F0')
                                    : 'none'
                            }}
                        >
                            <span 
                                className="text-sm font-medium whitespace-nowrap"
                                style={{ 
                                    color: card.highlight 
                                        ? (theme === 'dark' ? '#F8FAFC' : '#0F172A') 
                                        : '#1f2937' 
                                }}
                            >
                                {card.text}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Accent Diamond Shapes */}
                <div className="absolute bottom-[12%] right-[22%] w-10 h-10 bg-[#BFFF00] rotate-45 opacity-90 floating-card" />
                <div className="absolute bottom-[18%] right-[18%] w-8 h-8 border-2 border-[#BFFF00] rotate-45 opacity-90 floating-card flex items-center justify-center">
                    <svg className="w-4 h-4 text-[#BFFF00] -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </div>
                <div className="absolute bottom-[8%] right-[12%] w-10 h-10 bg-[#BFFF00] rotate-45 opacity-90 floating-card flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-900 -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </div>
            </div>

            {/* Bottom Gradient */}
            <div 
                className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
                style={{ 
                    background: `linear-gradient(to top, ${theme === 'dark' ? '#0D0118' : '#FFFFFF'}, transparent)` 
                }}
            />
        </div>
    );
}
