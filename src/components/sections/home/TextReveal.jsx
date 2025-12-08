"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Shorter content - only paragraph, no heading
const content = {
    en: {
        text: "In Bangladesh, millions trust each other daily — shopkeepers give credit, farmers buy seeds on promise. These acts are invisible to banks. SOHOJOGI changes that. Your everyday 'Baki' becomes your credit history. Every transaction counts. Your trust becomes your future.",
    },
    bn: {
        text: "বাংলাদেশে প্রতিদিন লক্ষ লক্ষ মানুষ বিশ্বাসে লেনদেন করে — দোকানদার বাকি দেয়, কৃষক প্রতিশ্রুতিতে বীজ কেনে। এগুলো ব্যাংকের কাছে অদৃশ্য। সহযোগী এটা বদলে দেয়। আপনার 'বাকি' হয়ে যায় ক্রেডিট ইতিহাস। প্রতিটি লেনদেন গণ্য হয়। আপনার বিশ্বাস হয়ে যায় আপনার ভবিষ্যৎ।",
    },
};

// Separate component that remounts on language change
function TextRevealContent({ text, lang }) {
    const sectionRef = useRef(null);
    const containerRef = useRef(null);
    const textRef = useRef(null);

    useGSAP(() => {
        const section = sectionRef.current;
        const textElement = textRef.current;

        if (!textElement || !section) return;

        // Create SplitText instance
        const split = SplitText.create(textElement, { 
            type: "words",
            wordsClass: "word-split"
        }); 

        const words = split.words;
        if (!words || words.length === 0) return;

        // Set initial state for ALL words
        gsap.set(words, { 
            opacity: 0.15,
            filter: "blur(4px)",
        });

        // Create timeline with ScrollTrigger
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=200%",
                pin: containerRef.current,
                scrub: 0.5,
                anticipatePin: 1,
            },
        });

        // Animate each word sequentially
        const totalWords = words.length;
        words.forEach((word, index) => {
            const progress = index / totalWords;
            tl.to(word, {
                opacity: 1,
                filter: "blur(0px)",
                duration: 0.1,
                ease: "none",
            }, progress);
        });

        // Cleanup - only kill this component's ScrollTrigger, not all
        return () => {
            if (tl.scrollTrigger) {
                tl.scrollTrigger.kill();
            }
            tl.kill();
            split.revert();
        };
    }, { scope: sectionRef });

    return (
        <section
            ref={sectionRef}
            className="relative min-h-[300vh] bg-bg"
        >
            <div
                ref={containerRef}
                className="min-h-screen flex flex-col items-center justify-center px-4 md:px-8 lg:px-16 py-20"
            >
                {/* Background decoration */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
                </div>

                {/* Content */}
                <div className="relative z-10 max-w-4xl mx-auto">
                    <p 
                        ref={textRef}
                        className="text-xl md:text-2xl lg:text-3xl xl:text-4xl leading-relaxed md:leading-relaxed lg:leading-loose text-center font-medium text-fg"
                    >
                        {text}
                    </p>
                </div>

                {/* Scroll indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
                    <span className="text-xs text-text-muted uppercase tracking-widest">Scroll</span>
                    <div className="w-px h-8 bg-gradient-to-b from-text-muted to-transparent" />
                </div>
            </div>
        </section>
    );
}

export function TextReveal() {
    const { lang } = useLang();
    const currentContent = content[lang] || content.en;

    // Key forces complete remount when language changes - clean slate for animation
    return (
        <TextRevealContent 
            key={lang} 
            text={currentContent.text} 
            lang={lang} 
        />
    );
}
