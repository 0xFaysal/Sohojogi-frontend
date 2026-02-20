"use client";

import {useEffect, useRef, useState} from "react";
import {useLang} from "@/hooks/useLang";
import gsap from "gsap";

export function Preloader({onComplete}) {
    const [count, setCount] = useState(0);
    const {t} = useLang();
    // Store onComplete in a ref so the GSAP effect only runs once on mount
    // and doesn't restart when the parent re-renders with a new function reference
    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        // Counter animation
        const counter = {value: 0};
        gsap.to(counter, {
            value: 100,
            duration: 2.5,
            ease: "power2.out",
            onUpdate: () => setCount(Math.floor(counter.value)),
        });

        // Main timeline
        const tl = gsap.timeline({
            onComplete: () => {
                if (onCompleteRef.current) onCompleteRef.current();
            },
        });

        // Animate progress bar
        tl.to(".preloader-progress", {
            width: "100%",
            duration: 2.5,
            ease: "power2.out",
        })
            // Animate logo pulse
            .to(
                ".preloader-logo",
                {
                    scale: 1.1,
                    duration: 0.3,
                    ease: "power2.inOut",
                    yoyo: true,
                    repeat: 1,
                },
                "-=0.5",
            )
            // Slide up reveal
            .to(".preloader-content", {
                y: -20,
                opacity: 0,
                duration: 0.5,
                ease: "power3.in",
            })
            .to(".preloader", {
                yPercent: -100,
                duration: 0.8,
                ease: "power4.inOut",
            })
            .to(
                ".preloader-reveal",
                {
                    yPercent: -100,
                    duration: 0.6,
                    ease: "power4.inOut",
                },
                "-=0.4",
            );

        return () => {
            tl.kill();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only once on mount — onComplete is accessed via ref

    return (
        <>
            {/* Main preloader */}
            <div className='preloader fixed inset-0 z-100 flex items-center justify-center bg-linear-to-br from-[#0D0118] via-[#1A0A2E] to-[#2D1B4E]'>
                {/* Animated background orbs */}
                <div className='absolute inset-0 overflow-hidden'>
                    <div className='absolute top-1/4 left-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl animate-pulse' />
                    <div className='absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-600/20 rounded-full blur-3xl animate-pulse delay-500' />
                    <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse delay-1000' />
                </div>

                {/* Content */}
                <div className='preloader-content relative z-10 flex flex-col items-center'>
                    {/* Logo */}
                    <div className='preloader-logo mb-8'>
                        <div className='relative'>
                            <div className='w-20 h-20 rounded-2xl bg-linear-to-br from-accent to-pink flex items-center justify-center'>
                                <span
                                    className='text-white font-bold text-3xl'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    স
                                </span>
                            </div>
                            {/* Glow */}
                            <div className='absolute inset-0 rounded-2xl bg-linear-to-br from-accent to-pink blur-xl opacity-50 -z-10 animate-pulse' />
                        </div>
                    </div>

                    {/* Brand name */}
                    <h1
                        className='text-3xl font-bold mb-2'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        <span className='text-white'>Soho</span>
                        <span className='gradient-text'>jogi</span>
                    </h1>
                    <p className='text-white/50 text-sm mb-8'>
                        {t("preloader.tagline")}
                    </p>

                    {/* Progress bar */}
                    <div className='w-64 h-1 bg-white/10 rounded-full overflow-hidden mb-4'>
                        <div className='preloader-progress h-full w-0 bg-linear-to-r from-accent to-pink rounded-full' />
                    </div>

                    {/* Counter */}
                    <span className='text-white/60 text-sm font-medium tracking-wider'>
                        {count}%
                    </span>
                </div>
            </div>

            {/* Reveal overlay */}
            <div className='preloader-reveal fixed inset-0 z-99 bg-[#1A0A2E]' />
        </>
    );
}
