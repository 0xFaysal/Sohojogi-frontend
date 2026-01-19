"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const content = {
    en: {
        subtitle: "Questions & Answers",
        title: "Frequently Asked Questions",
        description: "Everything you need to know about SOHOJOGI, credit scores, security, and more.",
        faqs: [
            {
                q: "How does SOHOJOGI calculate my credit score?",
                a: "Your score is based on payment history, credit usage, credit age, merchant diversity, and activity. Every transaction counts!",
            },
            {
                q: "Is my data safe and private?",
                a: "Yes. We use bank-grade encryption and never share your data without permission. You control your privacy.",
            },
            {
                q: "Can I use my score at any shop?",
                a: "Yes! Your score is portable across all SOHOJOGI network shops. Trust travels with you.",
            },
            {
                q: "How do I resolve a dispute?",
                a: "You can chat directly with the shop or contact support. All disputes are tracked and resolved fairly.",
            },
            {
                q: "What if I miss a payment?",
                a: "Late payments affect your score, but you can rebuild by paying on time and staying active.",
            },
        ],
    },
    bn: {
        subtitle: "প্রশ্ন ও উত্তর",
        title: "সচরাচর জিজ্ঞাসা",
        description: "সহযোগী, ক্রেডিট স্কোর, নিরাপত্তা ও আরও অনেক বিষয়ে আপনার সকল প্রশ্নের উত্তর।",
        faqs: [
            {
                q: "সহযোগী কীভাবে আমার ক্রেডিট স্কোর গণনা করে?",
                a: "আপনার স্কোর নির্ধারিত হয় পেমেন্ট ইতিহাস, ক্রেডিট ব্যবহার, ক্রেডিট বয়স, ব্যবসায়ী বৈচিত্র্য ও কার্যকলাপের উপর। প্রতিটি লেনদেন গুরুত্বপূর্ণ!",
            },
            {
                q: "আমার তথ্য কি নিরাপদ ও ব্যক্তিগত?",
                a: "হ্যাঁ। আমরা ব্যাংক-গ্রেড এনক্রিপশন ব্যবহার করি এবং অনুমতি ছাড়া আপনার তথ্য শেয়ার করি না। আপনি নিয়ন্ত্রণ করেন আপনার গোপনীয়তা।",
            },
            {
                q: "আমি কি যেকোনো দোকানে আমার স্কোর ব্যবহার করতে পারি?",
                a: "হ্যাঁ! আপনার স্কোর সহযোগী নেটওয়ার্কের সব দোকানে ব্যবহারযোগ্য। বিশ্বাস আপনার সাথে ভ্রমণ করে।",
            },
            {
                q: "বিতর্ক হলে কীভাবে সমাধান করব?",
                a: "আপনি সরাসরি দোকানের সাথে চ্যাট করতে পারেন বা সাপোর্টে যোগাযোগ করতে পারেন। সব বিতর্ক ন্যায্যভাবে সমাধান করা হয়।",
            },
            {
                q: "আমি যদি পেমেন্ট মিস করি?",
                a: "বিলম্বিত পেমেন্ট আপনার স্কোরে প্রভাব ফেলে, তবে সময়মতো পেমেন্ট ও সক্রিয় থাকলে আপনি পুনরায় স্কোর বাড়াতে পারেন।",
            },
        ],
    },
};

function FAQContent({ lang }) {
    const sectionRef = useRef(null);
    const containerRef = useRef(null);
    const [openIndex, setOpenIndex] = useState(null);
    const currentContent = content[lang] || content.en;

    useGSAP(() => {
        const section = sectionRef.current;
        const container = containerRef.current;
        if (!section || !container) return;

        // Animate header and FAQ items
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=200%",
                pin: container,
                scrub: 0.5,
                // markers:true,
                anticipatePin: 1,
            },
        });

        tl.fromTo(".faq-subtitle",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.2 },
            0
        );
        tl.fromTo(".faq-title",
            { opacity: 0, y: 40, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.2 },
            0.05
        );
        tl.fromTo(".faq-description",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.2 },
            0.1
        );
        tl.fromTo(".faq-item",
            { opacity: 0, x: 60, scale: 0.95 },
            { opacity: 1, x: 0, scale: 1, duration: 0.25, stagger: 0.08, ease: "power2.out" },
            0.2
        );

        return () => {
            if (tl.scrollTrigger) tl.scrollTrigger.kill();
            tl.kill();
        };
    }, { scope: sectionRef });

    return (
        <section
            ref={sectionRef}
            className="relative min-h-[250vh] bg-bg"
        >
            <div
                ref={containerRef}
                className="min-h-screen flex flex-col items-center justify-center px-4 md:px-8 lg:px-16 py-20"
            >
                {/* Background Effects */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-pink-500/10 rounded-full blur-[100px]" />
                </div>

                {/* Header */}
                <div className="relative z-10 text-center mb-16">
                    <span className="faq-subtitle text-accent font-semibold uppercase tracking-wider text-sm mb-3 block opacity-0">
                        {currentContent.subtitle}
                    </span>
                    <h2 className="faq-title text-4xl md:text-5xl lg:text-6xl font-bold text-fg mb-4 opacity-0">
                        {currentContent.title}
                    </h2>
                    <p className="faq-description text-lg text-text-secondary max-w-xl mx-auto opacity-0">
                        {currentContent.description}
                    </p>
                </div>

                {/* FAQ Items */}
                <div className="relative z-10 w-full max-w-2xl mx-auto space-y-6">
                    {currentContent.faqs.map((faq, idx) => (
                        <div
                            key={idx}
                            className="faq-item bg-surface-alt rounded-2xl shadow-lg p-6 transition-all duration-300 cursor-pointer opacity-0"
                            onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                        >
                            <div className="flex items-center justify-between">
                                <h4 className="text-lg md:text-xl font-semibold text-fg">
                                    {faq.q}
                                </h4>
                                <span className={`ml-4 text-accent text-2xl transition-transform duration-300 ${openIndex === idx ? 'rotate-45' : ''}`}>+</span>
                            </div>
                            <div
                                className={`overflow-hidden transition-all duration-300 ${openIndex === idx ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}
                            >
                                <p className="text-text-secondary text-base md:text-lg">
                                    {faq.a}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function FAQ() {
    const { lang } = useLang();
    return <FAQContent key={lang} lang={lang} />;
}
