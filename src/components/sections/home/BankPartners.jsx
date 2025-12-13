"use client";

import Image from "next/image";
import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/uiStore";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const bankLogos = [
    { src: "/bank_logos/Asset 1.svg", alt: "Bank 1" },
    { src: "/bank_logos/Asset 2.svg", alt: "Bank 2" },
    { src: "/bank_logos/Asset 4.svg", alt: "Bank 4" },
    { src: "/bank_logos/Asset 5.svg", alt: "Bank 5" },
    { src: "/bank_logos/Asset 6.svg", alt: "Bank 6" },
    { src: "/bank_logos/Asset 7.svg", alt: "Bank 7" },
    { src: "/bank_logos/Asset 8.svg", alt: "Bank 8" },
    { src: "/bank_logos/Asset 9.svg", alt: "Bank 9" },
    { src: "/bank_logos/Asset 10.svg", alt: "Bank 10" },
    { src: "/bank_logos/Asset 11.svg", alt: "Bank 11" },
    { src: "/bank_logos/Asset 12.svg", alt: "Bank 12" },
    { src: "/bank_logos/Asset 13.svg", alt: "Bank 13" },
    { src: "/bank_logos/Asset 14.svg", alt: "Bank 14" },
    { src: "/bank_logos/Asset 15.svg", alt: "Bank 15" },
    { src: "/bank_logos/Asset 16.svg", alt: "Bank 16" },
];

export function BankPartners() {
    const isReady = useUIStore((state) => state.isAppReady);
    const { t } = useLang();
    const sectionRef = useRef(null);
    const badgeRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const marqueeRef = useRef(null);
    const marqueeTrackRef = useRef(null);
    const trustRef = useRef(null);
    const glowRef = useRef(null);
    
    // Marquee position tracking
    const xPositionRef = useRef(0);
    const directionRef = useRef(-1); // -1 for left, 1 for right
    const directionLerpRef = useRef(0.08); // Dynamic lerp speed for direction changes
    const isHoveredRef = useRef(false); // Track hover state for speed control

    // Initial hidden states
    useGSAP(() => {
        gsap.set(badgeRef.current, {
            opacity: 0,
            y: 30,
            scale: 0.9,
        });
        gsap.set(titleRef.current, {
            opacity: 0,
            y: 50,
        });
        gsap.set(subtitleRef.current, {
            opacity: 0,
            y: 40,
        });
        gsap.set(marqueeRef.current, {
            opacity: 0,
            y: 60,
            scale: 0.95,
        });
        gsap.set(".trust-item", {
            opacity: 0,
            y: 40,
        });
        gsap.set(glowRef.current, {
            opacity: 0,
            scale: 0.5,
        });
    }, { scope: sectionRef });

    // Continuous marquee with scroll direction response
    useEffect(() => {
        if (!isReady || !marqueeTrackRef.current) return;

        const track = marqueeTrackRef.current;
        const marqueeContainer = marqueeRef.current;
        const trackWidth = track.scrollWidth / 2; // Half because we duplicate logos
        let animationId;
        let lastScrollY = window.scrollY;
        const baseSpeed = 3; // Base speed for continuous movement , smaller is slower
        const hoverSpeed = 0.5; // Slower speed when hovered
        let currentSpeed = baseSpeed;
        let targetSpeed = baseSpeed;
        let targetDirection = -1;
        
        // Scroll direction detection
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const scrollDelta = currentScrollY - lastScrollY;
            
            if (Math.abs(scrollDelta) > 1) {
                // Scrolling down → move left (-1), Scrolling up → move right (1)
                targetDirection = scrollDelta > 0 ? -1 : 1;
                // Boost speed based on scroll velocity
                currentSpeed = baseSpeed + Math.min(Math.abs(scrollDelta) * 0.15, 4);
                
                // Fast scroll = faster direction change (0.3 to 0.8 based on velocity)
                const scrollVelocity = Math.abs(scrollDelta);
                directionLerpRef.current = Math.min(0.3 + scrollVelocity * 0.02, 0.8);
            }
            
            lastScrollY = currentScrollY;
        };

        // Hover handlers - slow down on hover for readability
        const handleMouseEnter = () => {
            isHoveredRef.current = true;
            targetSpeed = hoverSpeed;
        };

        const handleMouseLeave = () => {
            isHoveredRef.current = false;
            targetSpeed = baseSpeed;
        };

        // Animation loop
        const animate = () => {
            // Smoothly interpolate direction - faster when scrolling fast
            directionRef.current += (targetDirection - directionRef.current) * directionLerpRef.current;
            
            // Gradually slow down direction lerp when not scrolling
            directionLerpRef.current += (0.08 - directionLerpRef.current) * 0.02;
            
            // Smoothly transition to target speed (hover or base)
            // Only return to target speed if not actively scrolling
            if (!isHoveredRef.current) {
                currentSpeed += (targetSpeed - currentSpeed) * 0.03;
            } else {
                // Faster transition to hover speed for immediate feedback
                currentSpeed += (targetSpeed - currentSpeed) * 0.1;
            }
            
            // Update position
            xPositionRef.current += directionRef.current * currentSpeed;
            
            // Loop the position seamlessly
            if (xPositionRef.current <= -trackWidth) {
                xPositionRef.current += trackWidth;
            } else if (xPositionRef.current >= 0) {
                xPositionRef.current -= trackWidth;
            }
            
            // Apply transform
            gsap.set(track, {
                x: xPositionRef.current,
                force3D: true,
            });
            
            animationId = requestAnimationFrame(animate);
        };

        // Start animation and scroll listener
        window.addEventListener("scroll", handleScroll, { passive: true });
        marqueeContainer.addEventListener("mouseenter", handleMouseEnter);
        marqueeContainer.addEventListener("mouseleave", handleMouseLeave);
        animationId = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            marqueeContainer.removeEventListener("mouseenter", handleMouseEnter);
            marqueeContainer.removeEventListener("mouseleave", handleMouseLeave);
            cancelAnimationFrame(animationId);
        };
    }, [isReady]);

    // Reveal animation on scroll
    useGSAP(() => {
        if (!isReady) return;

        // Main reveal timeline
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 75%",
                end: "top 25%",
                toggleActions: "play none none reverse",
            },
        });

        // Glow appears first
        tl.to(glowRef.current, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: "power2.out",
        })
            // Badge pops in
            .to(
                badgeRef.current,
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: "back.out(1.7)",
                },
                "-=0.8"
            )
            // Title slides up
            .to(
                titleRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.4,
                    ease: "power3.out",
                },
                "-=0.4"
            )
            // Subtitle follows
            .to(
                subtitleRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.3,
                    ease: "power3.out",
                },
                "-=0.5"
            )
            // Marquee reveals with scale
            .to(
                marqueeRef.current,
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: "power2.out",
                },
                "-=0.4"
            )
            // Trust indicators stagger in
            .to(
                ".trust-item",
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.15,
                    ease: "power2.out",
                },
                "-=0.5"
            );

        // Parallax effect for glow on scroll
        gsap.to(glowRef.current, {
            y: -50,
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
            },
        });

    }, { dependencies: [isReady], scope: sectionRef });

    return (
        <section
            ref={sectionRef}
            className='relative py-24 md:py-32 overflow-hidden'
        >
            {/* Animated glow background */}
            <div className='absolute inset-0 pointer-events-none overflow-hidden'>
                <div
                    ref={glowRef}
                    className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-linear-to-r from-purple-400/20 via-violet-300/10 to-pink-400/20 dark:from-accent/10 dark:via-violet-500/5 dark:to-pink/10 rounded-full blur-[120px]'
                />
            </div>

            <div className='container mx-auto px-4 relative z-10'>
                {/* Section Header */}
                <div className='text-center mb-16'>
                    {/* Badge */}
                    <div ref={badgeRef}>
                        <span className='inline-flex items-center gap-2 px-5 py-2.5 mb-6 text-sm font-semibold rounded-full bg-linear-to-r from-accent/10 to-pink/10 text-accent border border-accent/20 backdrop-blur-sm shadow-lg shadow-accent/5'>
                            <svg
                                className='w-4 h-4'
                                fill='currentColor'
                                viewBox='0 0 20 20'
                            >
                                <path
                                    fillRule='evenodd'
                                    d='M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                                    clipRule='evenodd'
                                />
                            </svg>
                            {t("partners.badge")}
                        </span>
                    </div>

                    {/* Title */}
                    <h2
                        ref={titleRef}
                        className='text-3xl md:text-4xl lg:text-5xl font-bold text-fg mb-5 leading-tight'
                    >
                        {t("partners.title")}
                    </h2>

                    {/* Subtitle */}
                    <p
                        ref={subtitleRef}
                        className='text-text-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed'
                    >
                        {t("partners.subtitle")}
                    </p>
                </div>

                {/* Marquee Container */}
                <div ref={marqueeRef} className='relative mt-12 -mx-4 md:mx-0'>
                    {/* Marquee with mask linear for smooth edges */}
                    <div
                        className='overflow-hidden py-6'
                        style={{
                            maskImage:
                                "linear-linear(to right, transparent, black 10%, black 90%, transparent)",
                            WebkitMaskImage:
                                "linear-linear(to right, transparent, black 10%, black 90%, transparent)",
                        }}
                    >
                        <div
                            ref={marqueeTrackRef}
                            className='flex'
                            style={{width: "max-content"}}
                        >
                            {/* First set of logos */}
                            {bankLogos.map((logo, index) => (
                                <div
                                    key={`set1-${index}`}
                                    className='group relative shrink-0 mx-4 md:mx-6'
                                >
                                    <div className='relative w-32 h-20 md:w-40 md:h-24 flex items-center justify-center p-5 rounded-2xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 shadow-sm hover:shadow-xl hover:shadow-accent/5 dark:hover:shadow-accent/10 transition-all duration-500 hover:-translate-y-1 hover:border-accent/20'>
                                        <div className='absolute inset-0 rounded-2xl bg-linear-to-br from-accent/0 to-pink/0 group-hover:from-accent/5 group-hover:to-pink/5 transition-all duration-500' />
                                        <Image
                                            src={logo.src}
                                            alt={logo.alt}
                                            width={120}
                                            height={60}
                                            className='relative w-auto h-10 md:h-12 object-contain grayscale-30% group-hover:grayscale-0 opacity-70 group-hover:opacity-100 transition-all duration-500'
                                        />
                                    </div>
                                </div>
                            ))}
                            {/* Duplicate set for seamless loop */}
                            {bankLogos.map((logo, index) => (
                                <div
                                    key={`set2-${index}`}
                                    className='group relative shrink-0 mx-4 md:mx-6'
                                >
                                    <div className='relative w-32 h-20 md:w-40 md:h-24 flex items-center justify-center p-5 rounded-2xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 shadow-sm hover:shadow-xl hover:shadow-accent/5 dark:hover:shadow-accent/10 transition-all duration-500 hover:-translate-y-1 hover:border-accent/20'>
                                        <div className='absolute inset-0 rounded-2xl bg-linear-to-br from-accent/0 to-pink/0 group-hover:from-accent/5 group-hover:to-pink/5 transition-all duration-500' />
                                        <Image
                                            src={logo.src}
                                            alt={logo.alt}
                                            width={120}
                                            height={60}
                                            className='relative w-auto h-10 md:h-12 object-contain grayscale-30% group-hover:grayscale-0 opacity-70 group-hover:opacity-100 transition-all duration-500'
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Trust indicators */}
                <div
                    ref={trustRef}
                    className='flex flex-wrap justify-center items-center gap-6 md:gap-12 lg:gap-16 mt-16 pt-10 border-t border-border/20'
                >
                    <div className='trust-item group flex items-center gap-3 px-5 py-3 rounded-2xl hover:bg-surface/50 transition-all duration-300 cursor-default'>
                        <div className='w-12 h-12 rounded-xl bg-linear-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-green-500/20 transition-all duration-300'>
                            <svg
                                className='w-6 h-6 text-green-500'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
                                />
                            </svg>
                        </div>
                        <span className='text-sm md:text-base font-medium text-text-muted group-hover:text-fg transition-colors'>
                            {t("partners.secure")}
                        </span>
                    </div>
                    <div className='trust-item group flex items-center gap-3 px-5 py-3 rounded-2xl hover:bg-surface/50 transition-all duration-300 cursor-default'>
                        <div className='w-12 h-12 rounded-xl bg-linear-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-blue-500/20 transition-all duration-300'>
                            <svg
                                className='w-6 h-6 text-blue-500'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M13 10V3L4 14h7v7l9-11h-7z'
                                />
                            </svg>
                        </div>
                        <span className='text-sm md:text-base font-medium text-text-muted group-hover:text-fg transition-colors'>
                            {t("partners.instant")}
                        </span>
                    </div>
                    <div className='trust-item group flex items-center gap-3 px-5 py-3 rounded-2xl hover:bg-surface/50 transition-all duration-300 cursor-default'>
                        <div className='w-12 h-12 rounded-xl bg-linear-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-violet-500/20 transition-all duration-300'>
                            <svg
                                className='w-6 h-6 text-violet-500'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
                                />
                            </svg>
                        </div>
                        <span className='text-sm md:text-base font-medium text-text-muted group-hover:text-fg transition-colors'>
                            {t("partners.trusted")}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
