"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ContactCTA() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const contentRef = useRef(null);
    const glowRef1 = useRef(null);
    const glowRef2 = useRef(null);

    useGSAP(() => {
        gsap.set(contentRef.current, {
            opacity: 0,
            y: 50,
        });
        gsap.set([glowRef1.current, glowRef2.current], {
            opacity: 0,
            scale: 0.8,
        });
        gsap.set(".cta-card", {
            opacity: 0,
            y: 40,
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 75%",
                toggleActions: "play none none none",
            },
        });

        tl.to([glowRef1.current, glowRef2.current], {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            stagger: 0.2,
            ease: "power2.out",
        })
        .to(contentRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
        }, "-=0.8")
        .to(".cta-card", {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.15,
            ease: "power3.out",
        }, "-=0.4");
    }, { scope: sectionRef });

    const contactMethods = [
        {
            icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            ),
            title: t("about.contactEmail"),
            desc: t("about.contactEmailDesc"),
            color: "from-purple-500 to-pink-500",
        },
        {
            icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            title: t("about.contactChat"),
            desc: t("about.contactChatDesc"),
            color: "from-blue-500 to-cyan-500",
        },
        {
            icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
            title: t("about.contactVisit"),
            desc: t("about.contactVisitDesc"),
            color: "from-green-500 to-emerald-500",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            {/* Background - matching AboutHero style */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-pink-50 dark:from-violet-950/20 dark:via-transparent dark:to-pink-950/20" />
            
            {/* Glow effects - same as other sections */}
            <div
                ref={glowRef1}
                className="absolute top-10 right-[10%] w-[400px] h-[400px] bg-linear-to-br from-purple-300/30 to-pink-300/30 dark:from-purple-600/15 dark:to-pink-600/15 rounded-full blur-[100px]"
            />
            <div
                ref={glowRef2}
                className="absolute bottom-[20%] left-[5%] w-[500px] h-[500px] bg-linear-to-br from-blue-200/40 to-violet-300/40 dark:from-violet-600/10 dark:to-blue-600/10 rounded-full blur-[120px]"
            />

            <div className="container mx-auto px-4 relative z-10">
                <div ref={contentRef} className="text-center mb-16">
                    {/* Badge - matching other sections */}
                    <div className="inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-6">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span className="text-sm font-semibold gradient-text">{t("about.ctaBadge")}</span>
                    </div>

                    {/* Title */}
                    <h2 
                        className="text-4xl md:text-5xl font-bold mb-6"
                        style={{ fontFamily: "var(--font-logo)" }}
                    >
                        {t("about.ctaTitle")}
                    </h2>

                    {/* Subtitle */}
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-10">
                        {t("about.ctaSubtitle")}
                    </p>

                    {/* CTA Button */}
                    <Link 
                        href="/contact"
                        className="inline-flex items-center gap-3 gradient-btn px-8 py-4 text-white font-semibold text-lg rounded-xl hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 group"
                    >
                        {t("about.ctaButton")}
                        <svg 
                            className="w-5 h-5 group-hover:translate-x-1 transition-transform" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </div>

                {/* Contact Method Cards - matching feature cards style */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                    {contactMethods.map((method, index) => (
                        <div 
                            key={index}
                            className="cta-card group"
                        >
                            <div className="h-full p-8 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10">
                                <div className={`w-14 h-14 rounded-xl bg-linear-to-br ${method.color} flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                    {method.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-logo)" }}>
                                    {method.title}
                                </h3>
                                <p className="text-text-secondary leading-relaxed">
                                    {method.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Trust Indicators */}
                <div className="flex flex-wrap items-center justify-center gap-8 mt-12">
                    <div className="flex items-center gap-2 text-text-secondary">
                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium">{t("about.trustResponse")}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                        <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium">{t("about.trustSupport")}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                        <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium">{t("about.trustSecure")}</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
