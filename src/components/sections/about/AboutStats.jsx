"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function AboutStats() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const statsRef = useRef(null);
    const usersRef = useRef(null);
    const shopsRef = useRef(null);
    const transactionsRef = useRef(null);
    const repaymentRef = useRef(null);
    const hasAnimatedRef = useRef(false);

    useGSAP(
        () => {
            gsap.set(statsRef.current, {
                opacity: 0,
                y: 50,
            });

            gsap.to(statsRef.current, {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 70%",
                    toggleActions: "play none none none",
                    once: true,
                    onEnter: () => {
                        // Only animate numbers once
                        if (hasAnimatedRef.current) return;
                        hasAnimatedRef.current = true;

                        // Animate numbers
                        gsap.to(
                            {value: 0},
                            {
                                value: 5000,
                                duration: 2.5,
                                ease: "power4.out",
                                onUpdate: function () {
                                    if (usersRef.current) {
                                        usersRef.current.textContent =
                                            Math.round(
                                                this.targets()[0].value
                                            ).toLocaleString() + "+";
                                    }
                                },
                            }
                        );

                        gsap.to(
                            {value: 0},
                            {
                                value: 1000,
                                duration: 2.5,
                                ease: "power4.out",
                                delay: 0.15,
                                onUpdate: function () {
                                    if (shopsRef.current) {
                                        shopsRef.current.textContent =
                                            Math.round(
                                                this.targets()[0].value
                                            ).toLocaleString() + "+";
                                    }
                                },
                            }
                        );

                        gsap.to(
                            {value: 0},
                            {
                                value: 50000,
                                duration: 2.5,
                                ease: "power4.out",
                                delay: 0.3,
                                onUpdate: function () {
                                    if (transactionsRef.current) {
                                        transactionsRef.current.textContent =
                                            Math.round(
                                                this.targets()[0].value
                                            ).toLocaleString() + "+";
                                    }
                                },
                            }
                        );

                        gsap.to(
                            {value: 0},
                            {
                                value: 95,
                                duration: 2.5,
                                ease: "power4.out",
                                delay: 0.45,
                                onUpdate: function () {
                                    if (repaymentRef.current) {
                                        repaymentRef.current.textContent =
                                            Math.round(
                                                this.targets()[0].value
                                            ) + "%";
                                    }
                                },
                            }
                        );
                    },
                },
            });
        },
        {scope: sectionRef}
    );

    const stats = [
        {
            ref: usersRef,
            labelKey: "about.statUsers",
            color: "from-purple-500 to-pink-500",
        },
        {
            ref: shopsRef,
            labelKey: "about.statShops",
            color: "from-blue-500 to-cyan-500",
        },
        {
            ref: transactionsRef,
            labelKey: "about.statTransactions",
            color: "from-green-500 to-emerald-500",
        },
        {
            ref: repaymentRef,
            labelKey: "about.statRepayment",
            color: "from-orange-500 to-red-500",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-4">
                <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="text-center p-8 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border"
                        >
                            <div className={`text-4xl md:text-5xl font-bold mb-2 bg-linear-to-r ${stat.color} bg-clip-text text-transparent`}>
                                <span ref={stat.ref}>0</span>
                            </div>
                            <p className="text-sm md:text-base text-text-secondary font-medium">
                                {t(stat.labelKey)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
