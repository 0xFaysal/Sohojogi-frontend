"use client";

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Card data for the three journey options
const journeyData = [
    {
        id: 1,
        icon: "📈",
        title: "Start Your Journey",
        titleBn: "আপনার যাত্রা শুরু করুন",
        description: "New to credit? Build your score from scratch with everyday transactions at local shops.",
        descriptionBn: "ক্রেডিটে নতুন? স্থানীয় দোকানে প্রতিদিনের লেনদেনের মাধ্যমে আপনার স্কোর তৈরি করুন।",
        bgColor: "bg-white",
        textColor: "text-gray-900",
    },
    {
        id: 2,
        icon: "🚀",
        title: "Grow Your Credit",
        titleBn: "আপনার ক্রেডিট বাড়ান",
        description: "Already have a score? Expand to more merchants and unlock higher credit limits.",
        descriptionBn: "ইতিমধ্যে স্কোর আছে? আরও ব্যবসায়ীদের কাছে প্রসারিত করুন এবং উচ্চতর ক্রেডিট সীমা আনলক করুন।",
        bgColor: "bg-gradient-to-br from-purple-600 to-pink-500",
        textColor: "text-white",
    },
    {
        id: 3,
        icon: "🏦",
        title: "Access Micro-Loans",
        titleBn: "মাইক্রো-লোন অ্যাক্সেস করুন",
        description: "Strong credit history? Connect with banks and MFIs for formal micro-loan opportunities.",
        descriptionBn: "শক্তিশালী ক্রেডিট ইতিহাস? আনুষ্ঠানিক মাইক্রো-লোন সুযোগের জন্য ব্যাংক এবং MFI-এর সাথে সংযোগ করুন।",
        bgColor: "bg-gray-900",
        textColor: "text-white",
    },
];

export function JourneyCards() {
    const {t, lang} = useLang();
    const sectionRef = useRef(null);
    const stickyRef = useRef(null);
    const headerRef = useRef(null);
    const containerRef = useRef(null);
    const cardsWrapperRef = useRef(null);
    const card1Ref = useRef(null);
    const card2Ref = useRef(null);
    const card3Ref = useRef(null);
    const cardFrontRefs = useRef([]);
    const [isMobile, setIsMobile] = useState(false);

    // Check for mobile on mount and resize + set random cover image
    useEffect(() => {
        // Select random cover image and apply to card fronts
        const images = [
            "/cover/image1.png",
            "/cover/image2.png",
            "/cover/image3.png",
            "/cover/image4.png",
        ];
        const randomImage = images[Math.floor(Math.random() * images.length)];

        cardFrontRefs.current.forEach((el) => {
            if (el) {
                el.style.backgroundImage = `url('${randomImage}')`;
            }
        });

        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1000);
        };

        checkMobile();

        let resizeTimer;
        const handleResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                checkMobile();
                ScrollTrigger.refresh();
            }, 220);
        };

        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
            clearTimeout(resizeTimer);
        };
    }, []);

    // Main GSAP animation
    useGSAP(
        () => {
            if (isMobile) return;

            const section = sectionRef.current;
            const sticky = stickyRef.current;
            const header = headerRef.current;
            const container = containerRef.current;
            const cardsWrapper = cardsWrapperRef.current;
            const card1 = card1Ref.current;
            const card2 = card2Ref.current;
            const card3 = card3Ref.current;
            const cards = [card1, card2, card3];

            // Set initial states
            gsap.set(header, {opacity: 0, y: 30});
            gsap.set(container, {width: "75%"});
            gsap.set(cards, {rotateY: 0});
            gsap.set([card1, card3], {x: 0, y: 0, rotate: 0});
            gsap.set(cardsWrapper, {gap: "0px"});
            gsap.set(".card-front", {backfaceVisibility: "hidden"});
            gsap.set(".card-back", {
                backfaceVisibility: "hidden",
                rotateY: 180,
            });

            // Create the main ScrollTrigger timeline
            const masterTL = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: "top top",
                    end: "+=200%",
                    pin: sticky,
                    scrub: 1,
                    anticipatePin: 1,
                },
            });

            // Phase 1: Container width shrinks (0% - 35%)
            masterTL.to(
                container,
                {
                    width: "60%",
                    duration: 0.35,
                    ease: "none",
                },
                0
            );

            // Phase 1: Header fades in (10% - 35%)
            masterTL.to(
                header,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.25,
                    ease: "power2.out",
                },
                0.1
            );

            // Phase 2: Cards separate with gap (45% - 65%)
            masterTL.to(
                cardsWrapper,
                {
                    gap: "10px",
                    duration: 0.2,
                    ease: "power2.inOut",
                },
                0.45
            );

            masterTL.to(
                card1,
                {
                    x: -50,
                    duration: 0.2,
                    ease: "power2.inOut",
                },
                0.45
            );

            masterTL.to(
                card3,
                {
                    x: 50,
                    duration: 0.2,
                    ease: "power2.inOut",
                },
                0.45
            );

            masterTL.to(
                cards,
                {
                    borderRadius: "20px",
                    duration: 0.2,
                    ease: "power2.inOut",
                },
                0.45
            );

            // Phase 3: Cards flip and fan out (70% - 100%)
            // Left card: flip, move down-left, rotate counter-clockwise
            masterTL.to(
                card1,
                {
                    rotateY: 180,
                    y: 60,
                    x: -80,
                    rotate: -12,
                    duration: 0.3,
                    ease: "power2.inOut",
                },
                0.7
            );

            // Middle card: just flip, slight down movement
            masterTL.to(
                card2,
                {
                    rotateY: 180,
                    y: 20,
                    duration: 0.3,
                    ease: "power2.inOut",
                },
                0.72
            );

            // Right card: flip, move down-right, rotate clockwise
            masterTL.to(
                card3,
                {
                    rotateY: 180,
                    y: 60,
                    x: 80,
                    rotate: 12,
                    duration: 0.3,
                    ease: "power2.inOut",
                },
                0.74
            );

            return () => {
                ScrollTrigger.getAll().forEach((st) => st.kill());
            };
        },
        {dependencies: [isMobile], scope: sectionRef}
    );

    return (
        <section ref={sectionRef} className='relative min-h-[300vh] bg-bg'>
            {/* Sticky container */}
            <div
                ref={stickyRef}
                className='sticky top-0 min-h-screen flex flex-col items-center justify-center overflow-hidden py-20'
            >
                {/* Header */}
                <h2
                    ref={headerRef}
                    className={`text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-12 ${
                        isMobile ? "opacity-100" : ""
                    }`}
                >
                    <span className='text-fg'>Where are you </span>
                    <span className='italic text-fg'>in </span>
                    <span className='text-fg'>your </span>
                    <span className='gradient-text'>journey</span>
                    <span className='text-fg'>?</span>
                </h2>

                {/* Cards container */}
                <div
                    ref={containerRef}
                    className={`${
                        isMobile ? "w-full px-4" : "w-[75%]"
                    } max-w-6xl transition-all duration-300`}
                >
                    {/* Cards wrapper */}
                    <div
                        ref={cardsWrapperRef}
                        className={`flex ${
                            isMobile ? "flex-col gap-6" : "flex-row gap-0"
                        } justify-center items-stretch`}
                        style={{perspective: "1500px"}}
                    >
                        {journeyData.map((card, index) => {
                            const cardRef =
                                index === 0
                                    ? card1Ref
                                    : index === 1
                                    ? card2Ref
                                    : card3Ref;

                            // Calculate background position for panoramic effect
                            // Card 0: show left third (0%), Card 1: show middle (50%), Card 2: show right (100%)
                            const bgPosition =
                                index === 0
                                    ? "0% center"
                                    : index === 1
                                    ? "50% center"
                                    : "100% center";

                            return (
                                <div
                                    key={card.id}
                                    ref={cardRef}
                                    className={`relative ${
                                        isMobile ? "w-full" : "flex-1"
                                    } aspect-3/4 cursor-pointer`}
                                    style={{
                                        transformStyle: "preserve-3d",
                                        borderRadius: isMobile ? "20px" : "0px",
                                    }}
                                >
                                    {/* Card Front - Panoramic Image */}
                                    <div
                                        ref={(el) =>
                                            (cardFrontRefs.current[index] = el)
                                        }
                                        className='card-front absolute inset-0 overflow-hidden'
                                        style={{
                                            backfaceVisibility: "hidden",
                                            borderRadius: "inherit",
                                            backgroundImage:
                                                "url('/cover/image1.png')",
                                            backgroundSize: isMobile
                                                ? "cover"
                                                : "300% 100%",
                                            backgroundPosition: isMobile
                                                ? "center"
                                                : bgPosition,
                                            backgroundRepeat: "no-repeat",
                                        }}
                                    >
                                        {/* Dark mode overlay */}
                                        <div className='card-overlay absolute inset-0 pointer-events-none' />
                                    </div>

                                    {/* Card Back - Content */}
                                    <div
                                        className={`card-back absolute inset-0 ${card.bgColor} ${card.textColor} p-6 md:p-8 flex flex-col justify-between overflow-hidden shadow-lg`}
                                        style={{
                                            backfaceVisibility: "hidden",
                                            transform: "rotateY(180deg)",
                                            borderRadius: "inherit",
                                        }}
                                    >
                                        {/* Icon */}
                                        <div className='text-3xl md:text-4xl opacity-80'>
                                            {card.icon}
                                        </div>

                                        {/* Content */}
                                        <div className='space-y-4'>
                                            <h3 className='text-2xl md:text-3xl font-bold leading-tight'>
                                                {lang === "bn"
                                                    ? card.titleBn
                                                    : card.title}
                                            </h3>
                                            <p className='text-sm md:text-base opacity-80 leading-relaxed'>
                                                {lang === "bn"
                                                    ? card.descriptionBn
                                                    : card.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Dot pattern background */}
                <div className='absolute inset-0 pointer-events-none opacity-20'>
                    <div
                        className='w-full h-full'
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, currentColor 1px, transparent 1px)",
                            backgroundSize: "30px 30px",
                        }}
                    />
                </div>
            </div>
        </section>
    );
}
