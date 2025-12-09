"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";
import Image from "next/image";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const content = {
    en: {
        subtitle: "Real Stories",
        title: "Trusted by Thousands",
        description: "See how SOHOJOGI is transforming lives across Bangladesh",
    },
    bn: {
        subtitle: "বাস্তব গল্প",
        title: "হাজারো মানুষের বিশ্বাস",
        description: "দেখুন কীভাবে সহযোগী বাংলাদেশ জুড়ে জীবন বদলে দিচ্ছে",
    },
};

const testimonials = [
    {
        id: 1,
        name: "Rahim Uddin",
        nameBn: "রহিম উদ্দিন",
        role: "Grocery Shop Owner",
        roleBn: "মুদি দোকান মালিক",
        location: "Dhaka",
        locationBn: "ঢাকা",
        image: "/testimonial/image1.png",
        quote: "SOHOJOGI helped me track all my Baki customers digitally. Now I know exactly who owes what, and my bad debt has reduced by 60%!",
        quoteBn: "সহযোগী আমাকে সব বাকি গ্রাহকদের ডিজিটালভাবে ট্র্যাক করতে সাহায্য করেছে। এখন আমি জানি কে কত টাকা দেনা, এবং আমার খারাপ ঋণ ৬০% কমে গেছে!",
        score: 785,
    },
    {
        id: 2,
        name: "Fatima Begum",
        nameBn: "ফাতিমা বেগম",
        role: "Homemaker",
        roleBn: "গৃহিণী",
        location: "Chittagong",
        locationBn: "চট্টগ্রাম",
        image: "/testimonial/image2.png",
        quote: "I never had a bank account, but through SOHOJOGI I built my credit score. Last month, I got my first micro-loan to start a small tailoring business!",
        quoteBn: "আমার কখনো ব্যাংক অ্যাকাউন্ট ছিল না, কিন্তু সহযোগীর মাধ্যমে আমি আমার ক্রেডিট স্কোর তৈরি করেছি। গত মাসে আমি একটি ছোট দর্জির ব্যবসা শুরু করতে আমার প্রথম মাইক্রো-লোন পেয়েছি!",
        score: 692,
    },
    {
        id: 3,
        name: "Karim Sheikh",
        nameBn: "করিম শেখ",
        role: "Farmer",
        roleBn: "কৃষক",
        location: "Rajshahi",
        locationBn: "রাজশাহী",
        image: "/testimonial/image3.png",
        quote: "Every season I used to buy seeds on promise. Now my payment history is recorded, and I can get credit at any shop in my area. This is revolutionary!",
        quoteBn: "প্রতি মৌসুমে আমি প্রতিশ্রুতিতে বীজ কিনতাম। এখন আমার পেমেন্ট ইতিহাস রেকর্ড করা হয়, এবং আমি আমার এলাকার যেকোনো দোকানে ক্রেডিট পেতে পারি। এটা বৈপ্লবিক!",
        score: 728,
    },
    {
        id: 4,
        name: "Nasreen Akter",
        nameBn: "নাসরীন আক্তার",
        role: "Tea Stall Owner",
        roleBn: "চায়ের দোকান মালিক",
        location: "Sylhet",
        locationBn: "সিলেট",
        image: "/testimonial/image4.png",
        quote: "Banks never gave me a chance because I had no documents. SOHOJOGI proved my trustworthiness through my daily transactions. I'm finally visible to the financial system!",
        quoteBn: "ব্যাংকগুলো আমাকে কখনো সুযোগ দেয়নি কারণ আমার কোনো কাগজপত্র ছিল না। সহযোগী আমার দৈনন্দিন লেনদেনের মাধ্যমে আমার বিশ্বস্ততা প্রমাণ করেছে। আমি অবশেষে আর্থিক ব্যবস্থায় দৃশ্যমান!",
        score: 756,
    },
];

// Get score color based on value
const getScoreColor = (score) => {
    if (score >= 750) return "#10B981";
    if (score >= 650) return "#14B8A6";
    if (score >= 500) return "#F59E0B";
    return "#EF4444";
};

function TestimonialCard({ testimonial, lang, index }) {
    const name = lang === "bn" ? testimonial.nameBn : testimonial.name;
    const role = lang === "bn" ? testimonial.roleBn : testimonial.role;
    const location = lang === "bn" ? testimonial.locationBn : testimonial.location;
    const quote = lang === "bn" ? testimonial.quoteBn : testimonial.quote;
    const scoreColor = getScoreColor(testimonial.score);

    return (
        <div 
            className="testimonial-card relative flex-shrink-0 w-[85vw] md:w-[600px] lg:w-[700px] h-[400px] md:h-[450px] rounded-3xl overflow-hidden shadow-2xl"
        >
            {/* Background Image with Overlay */}
            <div className="absolute inset-0">
                <Image
                    src={testimonial.image}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 85vw, 700px"
                />
                {/* Gradient Overlay - stronger on right side for text readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/50 to-black/80" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>

            {/* Large Quote Mark - Decorative */}
            <div className="absolute top-8 left-8 text-8xl text-white/10 font-serif leading-none select-none">
                &ldquo;
            </div>

            {/* Content */}
            <div className="relative z-10 h-full flex flex-col justify-between p-8 md:p-10">
                {/* Top Section - Quote */}
                <div className="flex-1 flex items-center">
                    <div className="max-w-md ml-auto">
                        <p className="text-white text-lg md:text-xl lg:text-2xl font-medium leading-relaxed drop-shadow-lg">
                            &ldquo;{quote}&rdquo;
                        </p>
                    </div>
                </div>

                {/* Bottom Section - User Info */}
                <div className="flex items-end justify-between">
                    {/* Left - Score Badge */}
                    <div className="flex flex-col items-center">
                        <div 
                            className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-lg"
                            style={{ backgroundColor: scoreColor }}
                        >
                            {testimonial.score}
                        </div>
                        <span className="text-white/70 text-xs mt-2 uppercase tracking-wider">Score</span>
                    </div>

                    {/* Right - User Details */}
                    <div className="text-right">
                        <h4 className="text-white text-xl md:text-2xl font-bold drop-shadow-md">
                            {name}
                        </h4>
                        <p className="text-white/80 text-sm md:text-base">
                            {role}
                        </p>
                        <p className="text-white/60 text-sm flex items-center justify-end gap-1 mt-1">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            {location}
                        </p>
                    </div>
                </div>
            </div>

            {/* Decorative Quote Mark - Bottom Right */}
            <div className="absolute bottom-4 right-8 text-8xl text-accent/30 font-serif leading-none select-none rotate-180">
                &quot;
            </div>
        </div>
    );
}

function TestimonialsContent({ lang }) {
    const sectionRef = useRef(null);
    const containerRef = useRef(null);
    const headerRef = useRef(null);
    const cardsContainerRef = useRef(null);

    const currentContent = content[lang] || content.en;

    useGSAP(() => {
        const section = sectionRef.current;
        const container = containerRef.current;
        const cardsContainer = cardsContainerRef.current;

        if (!section || !container || !cardsContainer) return;

        const cards = gsap.utils.toArray(".testimonial-card");
        if (cards.length === 0) return;

        // Calculate total scroll distance
        const cardWidth = cards[0].offsetWidth;
        const gap = 32; // gap-8 = 32px
        const totalWidth = (cardWidth + gap) * cards.length - gap;
        const viewportWidth = window.innerWidth;
        const scrollDistance = totalWidth - viewportWidth + 200; // Extra padding

        // Main timeline
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: `+=${scrollDistance + window.innerHeight}`,
                pin: container,
                scrub: 0.5,
                anticipatePin: 1,
            },
        });

        // Phase 1: Header animation
        tl.fromTo(".testimonial-subtitle",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.15 },
            0
        );

        tl.fromTo(".testimonial-title",
            { opacity: 0, y: 40, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.15 },
            0.05
        );

        tl.fromTo(".testimonial-description",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.15 },
            0.1
        );

        // Phase 2: First card appears
        tl.fromTo(cards[0],
            { opacity: 0, x: 100, scale: 0.9, rotateY: 15 },
            { opacity: 1, x: 0, scale: 1, rotateY: 0, duration: 0.2, ease: "power2.out" },
            0.15
        );

        // Phase 3: Horizontal scroll of cards
        tl.to(cardsContainer, {
            x: -scrollDistance,
            duration: 0.6,
            ease: "none",
        }, 0.35);

        // Phase 4: Remaining cards appear during scroll
        cards.slice(1).forEach((card, index) => {
            const startTime = 0.35 + (index * 0.15);
            tl.fromTo(card,
                { opacity: 0, scale: 0.85, rotateY: 20 },
                { opacity: 1, scale: 1, rotateY: 0, duration: 0.15, ease: "power2.out" },
                startTime
            );
        });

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
            className="relative bg-bg"
            style={{ minHeight: '300vh' }}
        >
            <div
                ref={containerRef}
                className="min-h-screen flex flex-col justify-center overflow-hidden"
            >
                {/* Background Effects */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px]" />
                    <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-pink-500/10 rounded-full blur-[120px]" />
                </div>

                {/* Header */}
                <div ref={headerRef} className="relative z-10 text-center px-4 pt-20 pb-12 md:pb-16">
                    <span className="testimonial-subtitle text-accent font-semibold uppercase tracking-wider text-sm mb-3 block opacity-0">
                        {currentContent.subtitle}
                    </span>
                    <h2 className="testimonial-title text-4xl md:text-5xl lg:text-6xl font-bold text-fg mb-4 opacity-0">
                        {currentContent.title}
                    </h2>
                    <p className="testimonial-description text-lg text-text-secondary max-w-xl mx-auto opacity-0">
                        {currentContent.description}
                    </p>
                </div>

                {/* Cards Container */}
                <div className="relative z-10 px-8 md:px-16 pb-20">
                    <div
                        ref={cardsContainerRef}
                        className="flex gap-8"
                        style={{ width: 'max-content' }}
                    >
                        {testimonials.map((testimonial, index) => (
                            <TestimonialCard
                                key={testimonial.id}
                                testimonial={testimonial}
                                lang={lang}
                                index={index}
                            />
                        ))}
                    </div>
                </div>

                {/* Progress Indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
                    {testimonials.map((_, index) => (
                        <div
                            key={index}
                            className="w-2 h-2 rounded-full bg-accent/30 transition-all duration-300"
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Testimonials() {
    const { lang } = useLang();

    return <TestimonialsContent key={lang} lang={lang} />;
}
