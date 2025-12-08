"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const content = {
    en: {
        subtitle: "Your Trust, Quantified",
        title: "Credit Score",
        description: "Every transaction builds your financial identity. Watch your trust transform into opportunity.",
        scoreLabel: "Your Score",
        components: [
            { name: "Payment History", weight: "40%", icon: "📅" },
            { name: "Credit Utilization", weight: "25%", icon: "💳" },
            { name: "Credit Age", weight: "20%", icon: "⏳" },
            { name: "Merchant Diversity", weight: "10%", icon: "🏪" },
            { name: "Activity", weight: "5%", icon: "📊" },
        ],
        tiers: {
            excellent: "Excellent",
            good: "Good", 
            fair: "Fair",
            poor: "Poor",
        },
        cta: "Start Building Your Score",
    },
    bn: {
        subtitle: "আপনার বিশ্বাস, পরিমাপিত",
        title: "ক্রেডিট স্কোর",
        description: "প্রতিটি লেনদেন আপনার আর্থিক পরিচয় তৈরি করে। দেখুন কীভাবে আপনার বিশ্বাস সুযোগে রূপান্তরিত হয়।",
        scoreLabel: "আপনার স্কোর",
        components: [
            { name: "পেমেন্ট ইতিহাস", weight: "৪০%", icon: "📅" },
            { name: "ক্রেডিট ব্যবহার", weight: "২৫%", icon: "💳" },
            { name: "ক্রেডিট বয়স", weight: "২০%", icon: "⏳" },
            { name: "ব্যবসায়ী বৈচিত্র্য", weight: "১০%", icon: "🏪" },
            { name: "কার্যকলাপ", weight: "৫%", icon: "📊" },
        ],
        tiers: {
            excellent: "চমৎকার",
            good: "ভালো",
            fair: "মোটামুটি", 
            poor: "দুর্বল",
        },
        cta: "আপনার স্কোর তৈরি শুরু করুন",
    },
};

// Score tier configuration
const getScoreTier = (score) => {
    if (score >= 750) return { tier: "excellent", color: "#10B981" };
    if (score >= 650) return { tier: "good", color: "#14B8A6" };
    if (score >= 500) return { tier: "fair", color: "#F59E0B" };
    return { tier: "poor", color: "#EF4444" };
};

// Pre-computed particle positions (stable across renders)
const particlePositions = [
    { left: 15, top: 20 }, { left: 82, top: 35 }, { left: 45, top: 12 },
    { left: 28, top: 78 }, { left: 68, top: 55 }, { left: 12, top: 45 },
    { left: 75, top: 88 }, { left: 55, top: 25 }, { left: 35, top: 65 },
    { left: 88, top: 42 }, { left: 22, top: 58 }, { left: 62, top: 75 },
    { left: 48, top: 38 }, { left: 78, top: 18 }, { left: 32, top: 85 },
    { left: 58, top: 48 }, { left: 18, top: 32 }, { left: 72, top: 68 },
    { left: 42, top: 52 }, { left: 85, top: 28 },
];

function CreditScoreContent({ lang }) {
    const sectionRef = useRef(null);
    const containerRef = useRef(null);
    const scoreRef = useRef(null);
    const meterRef = useRef(null);
    const needleRef = useRef(null);
    const glowRef = useRef(null);
    const componentsRef = useRef([]);
    const particlesRef = useRef(null);

    const currentContent = content[lang] || content.en;
    const targetScore = 742; // Demo score
    const { tier, color } = getScoreTier(targetScore);

    useGSAP(() => {
        const section = sectionRef.current;
        const container = containerRef.current;
        
        if (!section || !container) return;

        // Create main timeline
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=300%",
                pin: container,
                scrub: 0.5,
                anticipatePin: 1,
            },
        });

        // Phase 1: Fade in the section
        tl.fromTo(".score-subtitle", 
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.3 },
            0
        );
        
        tl.fromTo(".score-title",
            { opacity: 0, y: 40, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, duration: 0.3 },
            0.1
        );

        tl.fromTo(".score-description",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.3 },
            0.15
        );

        // Phase 2: Reveal the meter
        tl.fromTo(".score-meter-container",
            { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" },
            0.2
        );

        // Phase 3: Animate the score number from 300 to target
        const scoreObj = { value: 300 };
        tl.to(scoreObj, {
            value: targetScore,
            duration: 0.5,
            ease: "power2.out",
            onUpdate: () => {
                if (scoreRef.current) {
                    scoreRef.current.textContent = Math.round(scoreObj.value);
                }
            },
        }, 0.3);

        // Phase 4: Rotate the needle
        tl.fromTo(".score-needle",
            { rotation: -90 },
            { rotation: ((targetScore - 300) / 550) * 180 - 90, duration: 0.5, ease: "power2.out" },
            0.3
        );

        // Phase 5: Animate the arc fill
        tl.fromTo(".score-arc-fill",
            { strokeDashoffset: 283 },
            { strokeDashoffset: 283 - (283 * (targetScore - 300) / 550), duration: 0.5, ease: "power2.out" },
            0.3
        );

        // Phase 6: Glow effect
        tl.fromTo(".score-glow",
            { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, duration: 0.3 },
            0.5
        );

        // Phase 7: Tier badge
        tl.fromTo(".tier-badge",
            { opacity: 0, scale: 0, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(2)" },
            0.6
        );

        // Phase 8: Components stagger in
        tl.fromTo(".score-component",
            { opacity: 0, x: -30, scale: 0.9 },
            { 
                opacity: 1, 
                x: 0, 
                scale: 1, 
                duration: 0.2, 
                stagger: 0.08,
                ease: "power2.out" 
            },
            0.65
        );

        // Phase 9: Component bars fill
        tl.fromTo(".component-bar-fill",
            { scaleX: 0 },
            { scaleX: 1, duration: 0.3, stagger: 0.05, ease: "power2.out" },
            0.75
        );

        // Phase 10: Floating particles
        tl.fromTo(".particle",
            { opacity: 0, scale: 0 },
            { opacity: 0.6, scale: 1, duration: 0.2, stagger: 0.02 },
            0.8
        );

        // Phase 11: CTA button
        tl.fromTo(".score-cta",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.3 },
            0.9
        );

        // Cleanup
        return () => {
            if (tl.scrollTrigger) {
                tl.scrollTrigger.kill();
            }
            tl.kill();
        };
    }, { scope: sectionRef });

    return (
        <section
            ref={sectionRef}
            className="relative min-h-[400vh] bg-bg"
        >
            <div
                ref={containerRef}
                className="min-h-screen flex items-center justify-center px-4 md:px-8 lg:px-16 py-20 overflow-hidden"
            >
                {/* Background Effects */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {/* Gradient orbs */}
                    <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[100px]" />
                    <div className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] bg-pink-500/20 rounded-full blur-[100px]" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px]" />
                    
                    {/* Floating particles */}
                    <div ref={particlesRef} className="absolute inset-0">
                        {particlePositions.map((pos, i) => (
                            <div
                                key={i}
                                className="particle absolute w-2 h-2 rounded-full bg-accent/40"
                                style={{
                                    left: `${pos.left}%`,
                                    top: `${pos.top}%`,
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Main Content */}
                <div className="relative z-10 w-full max-w-6xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                        
                        {/* Left Side - Score Meter */}
                        <div className="flex flex-col items-center">
                            {/* Score Meter Container */}
                            <div className="score-meter-container relative w-72 h-72 md:w-80 md:h-80 lg:w-96 lg:h-96">
                                {/* Glow effect behind */}
                                <div 
                                    className="score-glow absolute inset-0 rounded-full blur-3xl opacity-0"
                                    style={{ backgroundColor: `${color}30` }}
                                />
                                
                                {/* SVG Meter */}
                                <svg
                                    ref={meterRef}
                                    viewBox="0 0 200 200"
                                    className="w-full h-full transform -rotate-90"
                                >
                                    {/* Background arc */}
                                    <circle
                                        cx="100"
                                        cy="100"
                                        r="90"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        strokeLinecap="round"
                                        strokeDasharray="283"
                                        strokeDashoffset="0"
                                        className="text-surface-alt opacity-50"
                                    />
                                    
                                    {/* Gradient definition */}
                                    <defs>
                                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#EF4444" />
                                            <stop offset="33%" stopColor="#F59E0B" />
                                            <stop offset="66%" stopColor="#14B8A6" />
                                            <stop offset="100%" stopColor="#10B981" />
                                        </linearGradient>
                                    </defs>
                                    
                                    {/* Animated arc fill */}
                                    <circle
                                        className="score-arc-fill"
                                        cx="100"
                                        cy="100"
                                        r="90"
                                        fill="none"
                                        stroke="url(#scoreGradient)"
                                        strokeWidth="12"
                                        strokeLinecap="round"
                                        strokeDasharray="283"
                                        strokeDashoffset="283"
                                    />
                                </svg>

                                {/* Center content */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-sm text-text-muted uppercase tracking-wider mb-2">
                                        {currentContent.scoreLabel}
                                    </span>
                                    <span
                                        ref={scoreRef}
                                        className="text-6xl md:text-7xl lg:text-8xl font-bold bg-gradient-to-r from-accent to-pink bg-clip-text text-transparent"
                                    >
                                        300
                                    </span>
                                    
                                    {/* Tier badge */}
                                    <div 
                                        className="tier-badge mt-4 px-4 py-1.5 rounded-full text-sm font-semibold text-white opacity-0"
                                        style={{ backgroundColor: color }}
                                    >
                                        {currentContent.tiers[tier]}
                                    </div>
                                </div>

                                {/* Needle */}
                                <div 
                                    ref={needleRef}
                                    className="score-needle absolute top-1/2 left-1/2 w-1 h-24 md:h-28 lg:h-32 origin-bottom"
                                    style={{ transform: 'translateX(-50%) rotate(-90deg)' }}
                                >
                                    <div className="w-full h-full bg-gradient-to-t from-accent to-pink rounded-full" />
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-accent rounded-full shadow-lg shadow-accent/50" />
                                </div>

                                {/* Score labels */}
                                <div className="absolute -bottom-2 left-4 text-xs text-text-muted font-medium">300</div>
                                <div className="absolute -bottom-2 right-4 text-xs text-text-muted font-medium">850</div>
                            </div>
                        </div>

                        {/* Right Side - Info */}
                        <div className="flex flex-col">
                            <span className="score-subtitle text-accent font-semibold uppercase tracking-wider text-sm mb-3 opacity-0">
                                {currentContent.subtitle}
                            </span>
                            
                            <h2 className="score-title text-4xl md:text-5xl lg:text-6xl font-bold text-fg mb-6 opacity-0">
                                {currentContent.title}
                            </h2>
                            
                            <p className="score-description text-lg text-text-secondary mb-10 max-w-md opacity-0">
                                {currentContent.description}
                            </p>

                            {/* Score Components */}
                            <div className="space-y-4 mb-10">
                                {currentContent.components.map((comp, index) => (
                                    <div
                                        key={index}
                                        className="score-component flex items-center gap-4 opacity-0"
                                    >
                                        <span className="text-2xl">{comp.icon}</span>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-sm font-medium text-fg">{comp.name}</span>
                                                <span className="text-sm text-accent font-semibold">{comp.weight}</span>
                                            </div>
                                            <div className="h-2 bg-surface-alt rounded-full overflow-hidden">
                                                <div 
                                                    className="component-bar-fill h-full rounded-full origin-left"
                                                    style={{ 
                                                        background: `linear-gradient(90deg, #A855F7, #EC4899)`,
                                                        transform: 'scaleX(0)',
                                                        width: `${parseInt(comp.weight) * 2.5}%`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* CTA Button */}
                            <button className="score-cta group relative px-8 py-4 bg-gradient-to-r from-accent to-pink text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-accent/30 hover:scale-105 opacity-0 w-fit">
                                <span className="relative z-10">{currentContent.cta}</span>
                                <div className="absolute inset-0 bg-gradient-to-r from-pink to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function CreditScorePreview() {
    const { lang } = useLang();

    return <CreditScoreContent key={lang} lang={lang} />;
}
