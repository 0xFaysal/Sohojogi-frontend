"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/uiStore";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Hero() {
    const isReady = useUIStore((state) => state.isAppReady);
    const {t} = useLang();
    const containerRef = useRef(null);
    const badgeRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const buttonsRef = useRef(null);
    const bottomBarRef = useRef(null);
    const statsRef = useRef(null);

    // Parallax layer refs
    const glowRef1 = useRef(null);
    const glowRef2 = useRef(null);
    const glowRef3 = useRef(null);
    const cardsLeftRef = useRef(null);
    const cardsRightRef = useRef(null);
    const contentRef = useRef(null);

    // state section number animation
    const usersNumberRef = useRef(null);
    const shopsNumberRef = useRef(null);
    const repaymentNumberRef = useRef(null);
    const ratingNumberRef = useRef(null);

    // Set initial hidden states
    useGSAP(
        () => {
            gsap.set(badgeRef.current, {
                opacity: 0,
                y: 30,
                scale: 0.9,
            });
            gsap.set(
                [
                    titleRef.current,
                    subtitleRef.current,
                    buttonsRef.current,
                    bottomBarRef.current,
                    statsRef.current,
                ],
                {
                    opacity: 0,
                    y: 60,
                }
            );
            gsap.set([glowRef1.current, glowRef2.current, glowRef3.current], {
                opacity: 0,
                scale: 0.8,
            });
            gsap.set(".parallax-card", {
                opacity: 0,
                y: 80,
            });
        },
        {scope: containerRef}
    );

    // Reveal animation + Parallax scroll effects
    useGSAP(
        () => {
            if (!isReady) return;

            // === REVEAL ANIMATION ===
            const tl = gsap.timeline({defaults: {ease: "power3.out"}});

            tl.to([glowRef1.current, glowRef2.current, glowRef3.current], {
                opacity: 1,
                scale: 1,
                duration: 1.5,
                stagger: 0.2,
                ease: "power2.out",
            })
                .to(
                    badgeRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.8,
                        ease: "back.out(1.7)",
                    },
                    "-=1"
                )
                .to(
                    titleRef.current,
                    {
                        y: 0,
                        opacity: 1,
                        duration: 1,
                    },
                    "-=1"
                )
                .to(
                    subtitleRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                    },
                    "-=0.6"
                )
                .to(
                    buttonsRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                    },
                    "-=0.5"
                )
                .to(
                    ".parallax-card",
                    {
                        opacity: 1,
                        y: 0,
                        duration: 1,
                        stagger: 0.1,
                        ease: "power2.out",
                    },
                    "-=0.6"
                )
                .to(
                    statsRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                        onComplete: () => {
                            // === COUNT UP ANIMATION FOR STATS ===
                            // Users: 0 → 5000+
                            gsap.to(
                                {value: 0},
                                {
                                    value: 5000,
                                    duration: 2.5,
                                    ease: "power4.out",
                                    onUpdate: function () {
                                        if (usersNumberRef.current) {
                                            usersNumberRef.current.textContent =
                                                Math.round(
                                                    this.targets()[0].value
                                                ).toLocaleString() + "+";
                                        }
                                    },
                                }
                            );

                            // Shops: 0 → 1000+
                            gsap.to(
                                {value: 0},
                                {
                                    value: 1000,
                                    duration: 2.5,
                                    ease: "power4.out",
                                    delay: 0.15,
                                    onUpdate: function () {
                                        if (shopsNumberRef.current) {
                                            shopsNumberRef.current.textContent =
                                                Math.round(
                                                    this.targets()[0].value
                                                ).toLocaleString() + "+";
                                        }
                                    },
                                }
                            );

                            // Repayment: 0 → 95%
                            gsap.to(
                                {value: 0},
                                {
                                    value: 95,
                                    duration: 2.5,
                                    ease: "power4.out",
                                    delay: 0.3,
                                    onUpdate: function () {
                                        if (repaymentNumberRef.current) {
                                            repaymentNumberRef.current.textContent =
                                                Math.round(
                                                    this.targets()[0].value
                                                ) + "%";
                                        }
                                    },
                                }
                            );

                            // Rating: 0 → 4.9★
                            gsap.to(
                                {value: 0},
                                {
                                    value: 4.9,
                                    duration: 2.5,
                                    ease: "power4.out",
                                    delay: 0.45,
                                    onUpdate: function () {
                                        if (ratingNumberRef.current) {
                                            ratingNumberRef.current.textContent =
                                                this.targets()[0].value.toFixed(
                                                    1
                                                ) + "★";
                                        }
                                    },
                                }
                            );
                        },
                    },
                    "-=0.5"
                )
                .to(
                    bottomBarRef.current,
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                    },
                    "-=0.4"
                );

            // === PARALLAX SCROLL EFFECTS ===
            const mm = gsap.matchMedia();

            mm.add("(min-width: 1024px)", () => {
                // Background glow orbs - slowest (deep background)
                gsap.to(glowRef1.current, {
                    y: -150,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: 1.5,
                    },
                });

                gsap.to(glowRef2.current, {
                    y: -100,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: 2,
                    },
                });

                gsap.to(glowRef3.current, {
                    y: -200,
                    x: 50,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: 1.8,
                    },
                });

                // Left cards - move up faster
                gsap.to(cardsLeftRef.current, {
                    y: -300,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom center",
                        scrub: 0.8,
                        // markers: true,
                    },
                });

                // Right cards - move up slightly slower
                gsap.to(cardsRightRef.current, {
                    y: 100,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom center",
                        scrub: 0.6,
                        // markers: true,
                    },
                });

                // Main content - moves up and scales down slightly
                // gsap.to(contentRef.current, {
                //     y: 40,
                //     scale: 0.85,
                //     scrollTrigger: {
                //         trigger: containerRef.current,
                //         start: "top top",
                //         end: "bottom top",
                //         scrub: 0.8,
                //     },
                // });

                // Title scales down and
                gsap.to(titleRef.current, {
                    scale: 1.05,
                    // opacity: 0.8,
                    immediateRender: false, // Prevent overriding initial y transform
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "center top",
                        scrub: 0.8,
                    },
                });

                // Stats move up faster (foreground)
                gsap.to(statsRef.current, {
                    y: 10,
                    scale: 1.05,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom center",
                        scrub: 1.2,
                    },
                });

                // Bottom bar moves up slowly on scroll
                gsap.to(bottomBarRef.current, {
                    y: -10,
                    scale: 1.02,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: 1.2,
                        // markers: true,
                    },
                });
            });

            return () => mm.revert();
        },
        {dependencies: [isReady], scope: containerRef}
    );

    return (
        <section
            ref={containerRef}
            className='relative min-h-[120vh] flex items-center justify-center overflow-hidden'
        >
            {/* Light mode background */}
            <div className='absolute inset-0 bg-gradient-to-br from-violet-50 via-white to-pink-50 dark:hidden' />

            {/* === PARALLAX BACKGROUND LAYERS === */}

            {/* Layer 1 - Deepest (slowest) */}
            <div
                ref={glowRef1}
                className='absolute top-10 right-[10%] w-[500px] h-[500px] bg-gradient-to-br from-purple-300/40 to-pink-300/40 dark:from-purple-600/20 dark:to-pink-600/20 rounded-full blur-[100px]'
            />

            {/* Layer 2 */}
            <div
                ref={glowRef2}
                className='absolute bottom-[20%] left-[5%] w-[600px] h-[600px] bg-gradient-to-br from-blue-200/50 to-violet-300/50 dark:from-violet-600/15 dark:to-blue-600/15 rounded-full blur-[120px]'
            />

            {/* Layer 3 */}
            <div
                ref={glowRef3}
                className='absolute top-[30%] left-[40%] w-[400px] h-[400px] bg-gradient-to-br from-pink-200/30 to-orange-200/30 dark:from-pink-600/10 dark:to-orange-600/10 rounded-full blur-[80px]'
            />

            {/* === PARALLAX CARDS - LEFT === */}
            <div
                ref={cardsLeftRef}
                className='absolute left-6 lg:left-16 xl:left-28 top-[40%] -translate-y-1/2 hidden lg:flex flex-col gap-8 z-10'
            >
                {/* Credit Score Card */}
                <div className='parallax-card w-52 p-5 bg-surface/90 dark:bg-surface/70 backdrop-blur-2xl rounded-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-purple-500/10'>
                    <div className='flex items-center gap-3 mb-4'>
                        <div className='w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30'>
                            <svg
                                className='w-6 h-6 text-white'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z'
                                />
                            </svg>
                        </div>
                        <div>
                            <p className='text-xs text-text-muted font-medium'>
                                {t("cards.creditScore")}
                            </p>
                            <p className='text-2xl font-bold text-fg'>720</p>
                        </div>
                    </div>
                    <div className='w-full h-2.5 bg-surface-alt rounded-full overflow-hidden'>
                        <div className='h-full w-[70%] bg-gradient-to-r from-green-400 to-emerald-500 rounded-full' />
                    </div>
                    <p className='text-xs text-green-500 mt-2 font-medium'>
                        {t("cards.good")}
                    </p>
                </div>

                {/* Digital Khata Card */}
                <div className='parallax-card w-56 p-5 bg-surface/90 dark:bg-surface/70 backdrop-blur-2xl rounded-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-purple-500/10 ml-6'>
                    <p className='text-xs text-text-muted font-medium mb-3'>
                        {t("cards.digitalKhata")}
                    </p>
                    <div className='space-y-3'>
                        <div className='flex items-center justify-between'>
                            <div className='flex items-center gap-3'>
                                <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center'>
                                    <span className='text-base'>🏪</span>
                                </div>
                                <span className='text-sm font-medium text-fg'>
                                    {t("cards.karimStore")}
                                </span>
                            </div>
                            <span className='text-sm font-semibold text-pink-400'>
                                ৳1,250
                            </span>
                        </div>
                        <div className='flex items-center justify-between'>
                            <div className='flex items-center gap-3'>
                                <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center'>
                                    <span className='text-base'>✓</span>
                                </div>
                                <span className='text-sm font-medium text-fg'>
                                    {t("cards.payment")}
                                </span>
                            </div>
                            <span className='text-sm font-semibold text-green-400'>
                                -৳800
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* === PARALLAX CARDS - RIGHT === */}
            <div
                ref={cardsRightRef}
                className='absolute right-6 lg:right-16 xl:right-28 top-[40%] -translate-y-1/2 hidden lg:flex flex-col gap-8 items-end z-10'
            >
                {/* Shop Verification Card */}
                <div className='parallax-card w-56 p-5 bg-surface/90 dark:bg-surface/70 backdrop-blur-2xl rounded-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-purple-500/10'>
                    <div className='flex items-center justify-between mb-3'>
                        <p className='text-xs text-text-muted font-medium'>
                            {t("cards.shopVerify")}
                        </p>
                        <span className='text-xs font-bold text-green-500'>
                            ✓ {t("cards.verified")}
                        </span>
                    </div>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30'>
                            <span className='text-lg'>🏬</span>
                        </div>
                        <div>
                            <p className='text-sm font-semibold text-fg'>
                                {t("cards.rahimGrocery")}
                            </p>
                            <p className='text-xs text-text-muted'>
                                {t("cards.mirpur")}
                            </p>
                        </div>
                    </div>
                    <p className='text-xs text-text-muted'>
                        {t("cards.creditLimit")}:{" "}
                        <span className='text-fg font-semibold'>৳5,000</span>
                    </p>
                </div>

                {/* Micro Loan Card */}
                <div className='parallax-card w-52 p-5 bg-surface/90 dark:bg-surface/70 backdrop-blur-2xl rounded-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-purple-500/10 mr-6'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30'>
                            <svg
                                className='w-5 h-5 text-white'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                                />
                            </svg>
                        </div>
                        <span className='text-sm font-semibold text-fg'>
                            {t("cards.microLoan")}
                        </span>
                    </div>
                    <p className='text-2xl font-bold text-fg mb-1'>৳25,000</p>
                    <p className='text-xs text-green-400 font-medium flex items-center gap-1'>
                        <svg
                            className='w-3.5 h-3.5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2.5}
                                d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                            />
                        </svg>
                        {t("cards.approved")}
                    </p>
                </div>

                {/* Success Badge */}
                <div className='parallax-card px-5 py-3 bg-gradient-to-r from-accent to-pink rounded-full shadow-2xl shadow-accent/30'>
                    <p className='text-white text-sm font-semibold flex items-center gap-2'>
                        <svg
                            className='w-4 h-4'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2.5}
                                d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                            />
                        </svg>
                        {t("cards.bakiSuccess")}
                    </p>
                </div>
            </div>

            {/* === MAIN CONTENT === */}
            <div
                ref={contentRef}
                className='relative z-20 text-center px-4 max-w-4xl mx-auto -mt-[50px]'
            >
                {/* Trust Badge */}
                <div
                    ref={badgeRef}
                    className='inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-surface/80 dark:bg-surface/60 backdrop-blur-xl border border-border shadow-lg'
                >
                    <div className='flex -space-x-2'>
                        <Image
                            src='/person-1.png'
                            alt='User'
                            width={28}
                            height={28}
                            className='w-7 h-7 rounded-full border-2 border-surface object-cover'
                        />
                        <Image
                            src='/person-2.png'
                            alt='User'
                            width={28}
                            height={28}
                            className='w-7 h-7 rounded-full border-2 border-surface object-cover'
                        />
                        <Image
                            src='/person-3.png'
                            alt='User'
                            width={28}
                            height={28}
                            className='w-7 h-7 rounded-full border-2 border-surface object-cover'
                        />
                    </div>
                    <span className='text-sm font-medium text-fg'>
                        {t("hero.trustBadge")}{" "}
                        <span className='gradient-text font-bold'>
                            {t("hero.trustBadgeUsers")}
                        </span>{" "}
                        {t("hero.trustBadgeSuffix")}
                    </span>
                    <svg
                        className='w-4 h-4 text-green-500'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                    >
                        <path
                            fillRule='evenodd'
                            d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                            clipRule='evenodd'
                        />
                    </svg>
                </div>

                <h1
                    ref={titleRef}
                    className='text-4xl md:text-5xl lg:text-7xl font-bold mb-10 leading-tight'
                >
                    <span className='text-fg'>{t("hero.titleLine1")}</span>
                    <br />
                    <span className='gradient-text'>
                        {t("hero.titleLine2")}
                    </span>
                </h1>

                <p
                    ref={subtitleRef}
                    className='text-text-secondary text-base md:text-md lg:text-lg max-w-2xl mx-auto mb-12 leading-relaxed'
                >
                    {t("hero.subtitle")}
                </p>

                <div
                    ref={buttonsRef}
                    className='flex flex-col sm:flex-row gap-4 justify-center mb-16'
                >
                    <Link
                        href='/register'
                        className='gradient-btn px-10 py-4 rounded-full text-white font-semibold text-lg hover:scale-105 transition-transform shadow-2xl shadow-accent/30'
                    >
                        {t("hero.ctaStart")}
                    </Link>
                    <Link
                        href='/about'
                        className='px-10 py-4 rounded-full border-2 border-border text-fg font-semibold text-lg hover:bg-surface hover:scale-105 transition-all backdrop-blur-sm'
                    >
                        {t("hero.ctaLearn")}
                    </Link>
                </div>

                {/* Stats Section */}
                <div
                    ref={statsRef}
                    className='flex flex-wrap justify-center gap-10 md:gap-20'
                >
                    <div className='text-center'>
                        <p
                            ref={usersNumberRef}
                            className='text-4xl md:text-5xl font-bold gradient-text'
                        >
                            0+
                        </p>
                        <p className='text-sm text-text-muted mt-1 font-medium'>
                            {t("hero.statUsers")}
                        </p>
                    </div>
                    <div className='text-center'>
                        <p
                            ref={shopsNumberRef}
                            className='text-4xl md:text-5xl font-bold gradient-text'
                        >
                            0+
                        </p>
                        <p className='text-sm text-text-muted mt-1 font-medium'>
                            {t("hero.statShops")}
                        </p>
                    </div>
                    <div className='text-center'>
                        <p
                            ref={repaymentNumberRef}
                            className='text-4xl md:text-5xl font-bold gradient-text'
                        >
                            0%
                        </p>
                        <p className='text-sm text-text-muted mt-1 font-medium'>
                            {t("hero.statRepayment")}
                        </p>
                    </div>
                    <div className='text-center'>
                        <p
                            ref={ratingNumberRef}
                            className='text-4xl md:text-5xl font-bold gradient-text'
                        >
                            0★
                        </p>
                        <p className='text-sm text-text-muted mt-1 font-medium'>
                            {t("hero.statRating")}
                        </p>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div
                ref={bottomBarRef}
                className='absolute bottom-0 left-0 right-0 border-t border-border/50 bg-surface/70 dark:bg-surface/50 backdrop-blur-2xl z-30'
            >
                <div className='container mx-auto px-4 py-5'>
                    <div className='flex flex-wrap justify-center items-center gap-4 md:gap-6 lg:gap-10'>
                        {/* Digital Khata */}
                        <div className='group flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer'>
                            <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20 flex items-center justify-center group-hover:scale-110 group-hover:from-violet-500/20 group-hover:to-purple-500/20 transition-all duration-300'>
                                <svg
                                    className='w-5 h-5 text-violet-500'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                >
                                    <path
                                        fillRule='evenodd'
                                        d='M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                            </div>
                            <span className='text-sm font-medium text-text-muted group-hover:text-violet-500 transition-colors duration-300'>
                                {t("hero.digitalKhata")}
                            </span>
                        </div>

                        {/* Secure Payment */}
                        <div className='group flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer'>
                            <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 dark:from-green-500/20 dark:to-emerald-500/20 flex items-center justify-center group-hover:scale-110 group-hover:from-green-500/20 group-hover:to-emerald-500/20 transition-all duration-300'>
                                <svg
                                    className='w-5 h-5 text-green-500'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                >
                                    <path
                                        fillRule='evenodd'
                                        d='M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                            </div>
                            <span className='text-sm font-medium text-text-muted group-hover:text-green-500 transition-colors duration-300'>
                                {t("hero.securePayment")}
                            </span>
                        </div>

                        {/* Credit Score */}
                        <div className='group flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer'>
                            <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500/10 to-rose-500/10 dark:from-pink-500/20 dark:to-rose-500/20 flex items-center justify-center group-hover:scale-110 group-hover:from-pink-500/20 group-hover:to-rose-500/20 transition-all duration-300'>
                                <svg
                                    className='w-5 h-5 text-pink-500'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                >
                                    <path d='M9 2a1 1 0 000 2h2a1 1 0 100-2H9z' />
                                    <path
                                        fillRule='evenodd'
                                        d='M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                            </div>
                            <span className='text-sm font-medium text-text-muted group-hover:text-pink-500 transition-colors duration-300'>
                                {t("hero.creditScore")}
                            </span>
                        </div>

                        {/* Micro Loan */}
                        <div className='group flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer'>
                            <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20 flex items-center justify-center group-hover:scale-110 group-hover:from-blue-500/20 group-hover:to-cyan-500/20 transition-all duration-300'>
                                <svg
                                    className='w-5 h-5 text-blue-500'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                >
                                    <path d='M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z' />
                                    <path
                                        fillRule='evenodd'
                                        d='M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                            </div>
                            <span className='text-sm font-medium text-text-muted group-hover:text-blue-500 transition-colors duration-300'>
                                {t("hero.microLoan")}
                            </span>
                        </div>

                        {/* Verification */}
                        <div className='group flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer'>
                            <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/10 to-amber-500/10 dark:from-orange-500/20 dark:to-amber-500/20 flex items-center justify-center group-hover:scale-110 group-hover:from-orange-500/20 group-hover:to-amber-500/20 transition-all duration-300'>
                                <svg
                                    className='w-5 h-5 text-orange-500'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                >
                                    <path
                                        fillRule='evenodd'
                                        d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                            </div>
                            <span className='text-sm font-medium text-text-muted group-hover:text-orange-500 transition-colors duration-300'>
                                {t("hero.verification")}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
