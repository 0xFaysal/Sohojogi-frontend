"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function DigitalKhata() {
    const { t } = useLang();
    const sectionRef = useRef(null);

    useGSAP(() => {
        gsap.set(".khata-element", {
            opacity: 0,
            y: 40,
        });

        gsap.set(".khata-card", {
            opacity: 0,
            x: 50,
        });

        gsap.set(".transaction-item", {
            opacity: 0,
            x: -20,
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 60%",
                toggleActions: "play none none none",
            },
        });

        tl.to(".khata-element", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
        })
        .to(".khata-card", {
            opacity: 1,
            x: 0,
            duration: 0.8,
            ease: "power3.out",
        }, "-=0.4")
        .to(".transaction-item", {
            opacity: 1,
            x: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out",
        }, "-=0.3");

    }, { scope: sectionRef });

    const transactions = [
        { type: "credit", amount: "৳500", shop: "Karim Store", date: "Today", status: "pending" },
        { type: "payment", amount: "৳1,200", shop: "Rahim Grocery", date: "Yesterday", status: "completed" },
        { type: "credit", amount: "৳350", shop: "City Mart", date: "3 days ago", status: "pending" },
        { type: "payment", amount: "৳800", shop: "Green Shop", date: "5 days ago", status: "completed" },
    ];

    const features = [
        {
            icon: "📱",
            titleKey: "features.khataFeature1Title",
            descKey: "features.khataFeature1Desc",
        },
        {
            icon: "🔄",
            titleKey: "features.khataFeature2Title",
            descKey: "features.khataFeature2Desc",
        },
        {
            icon: "📊",
            titleKey: "features.khataFeature3Title",
            descKey: "features.khataFeature3Desc",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-7xl mx-auto">
                    {/* Left: Mock Phone/App UI */}
                    <div className="khata-card order-2 lg:order-1 flex justify-center">
                        <div className="relative">
                            {/* Phone Frame */}
                            <div className="w-72 md:w-80 bg-surface rounded-[2.5rem] border-4 border-border shadow-2xl p-2">
                                <div className="bg-bg rounded-[2rem] overflow-hidden">
                                    {/* Status Bar */}
                                    <div className="h-8 bg-linear-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                                        <div className="w-20 h-5 bg-black/20 rounded-full" />
                                    </div>
                                    
                                    {/* App Header */}
                                    <div className="p-4 bg-linear-to-r from-purple-500 to-pink-500 text-white">
                                        <h4 className="font-bold text-lg">{t("features.khataAppTitle")}</h4>
                                        <p className="text-sm opacity-80">{t("features.khataAppSubtitle")}</p>
                                    </div>

                                    {/* Balance Card */}
                                    <div className="p-4">
                                        <div className="bg-linear-to-br from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-xl p-4 border border-purple-500/20">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm text-text-secondary">{t("features.totalDue")}</span>
                                                <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-full">3 {t("features.shops")}</span>
                                            </div>
                                            <div className="text-3xl font-bold gradient-text">৳2,850</div>
                                        </div>
                                    </div>

                                    {/* Transactions List */}
                                    <div className="px-4 pb-4">
                                        <h5 className="font-semibold mb-3 text-sm">{t("features.recentTransactions")}</h5>
                                        <div className="space-y-2">
                                            {transactions.map((tx, index) => (
                                                <div 
                                                    key={index}
                                                    className="transaction-item flex items-center justify-between p-3 bg-surface rounded-lg border border-border"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-red-100 dark:bg-red-900/30 text-red-500' : 'bg-green-100 dark:bg-green-900/30 text-green-500'}`}>
                                                            {tx.type === 'credit' ? '↓' : '↑'}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium">{tx.shop}</div>
                                                            <div className="text-xs text-text-secondary">{tx.date}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`font-semibold ${tx.type === 'credit' ? 'text-red-500' : 'text-green-500'}`}>
                                                            {tx.type === 'credit' ? '-' : '+'}{tx.amount}
                                                        </div>
                                                        <div className={`text-xs ${tx.status === 'completed' ? 'text-green-500' : 'text-orange-500'}`}>
                                                            {tx.status === 'completed' ? t("features.paid") : t("features.pending")}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute -top-6 -right-6 w-20 h-20 bg-linear-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-12">
                                <span className="text-3xl">📝</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Content */}
                    <div className="order-1 lg:order-2">
                        <div className="khata-element inline-flex items-center gap-3 px-5 py-2 bg-linear-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-full border border-purple-500/20 mb-6">
                            <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-sm font-semibold gradient-text">{t("features.khataBadge")}</span>
                        </div>

                        <h2 
                            className="khata-element text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
                            style={{ fontFamily: "var(--font-logo)" }}
                        >
                            {t("features.khataTitle")}
                        </h2>

                        <p className="khata-element text-lg text-text-secondary mb-8 leading-relaxed">
                            {t("features.khataDesc")}
                        </p>

                        {/* Features List */}
                        <div className="space-y-6">
                            {features.map((feature, index) => (
                                <div key={index} className="khata-element flex gap-4">
                                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-linear-to-br from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 border border-purple-500/20 flex items-center justify-center text-2xl">
                                        {feature.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold mb-1">{t(feature.titleKey)}</h4>
                                        <p className="text-sm text-text-secondary">{t(feature.descKey)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
