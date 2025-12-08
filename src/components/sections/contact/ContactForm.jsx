"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang"; 

// Dynamic import with loading fallback - no SSR for the entire map component
const LocationMap = dynamic(() => import("./LocationMap"), { 
    ssr: false,
    loading: () => (
        <div className="aspect-video rounded-xl overflow-hidden relative z-10 border-2 border-border/50 bg-surface-alt flex items-center justify-center">
            <div className="animate-pulse text-text-secondary">Loading map...</div>
        </div>
    )
});

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ContactForm() {
    const { t } = useLang();
    const sectionRef = useRef(null);
    const formRef = useRef(null);
    const infoRef = useRef(null);
    
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
    });
    
    const [submitted, setSubmitted] = useState(false);

    useGSAP(() => {
        gsap.set([formRef.current, infoRef.current], {
            opacity: 0,
            y: 50,
        });

        gsap.to([formRef.current, infoRef.current], {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none none",
            },
        });
    }, { scope: sectionRef });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle form submission
        console.log(formData);
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({
                name: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
            });
        }, 3000);
    };

    const contactInfo = [
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            ),
            title: t("contact.email"),
            value: "support@sohojogi.com",
            link: "mailto:support@sohojogi.com",
        },
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
            ),
            title: t("contact.phone"),
            value: "+880 1XXX-XXXXXX",
            link: "tel:+8801XXXXXXXXX",
        },
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
            title: t("contact.address"),
            value: "Dhaka, Bangladesh",
            link: "#",
        },
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            title: t("contact.hours"),
            value: t("contact.hoursValue"),
            link: "#",
        },
    ];

    return (
        <section ref={sectionRef} className="py-20 relative overflow-hidden">

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
                    {/* Contact Form */}
                    <div ref={formRef}>
                        <div className="relative p-8 bg-surface/90 dark:bg-surface/70 backdrop-blur-xl rounded-3xl border border-border shadow-2xl overflow-hidden group">
                            {/* Gradient border effect */}
                            <div className="absolute inset-0 bg-linear-to-br from-purple-500/20 via-transparent to-pink-500/20 opacity-0 group-hover:opacity-30 transition-opacity duration-500 rounded-3xl" />
                            
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    {/* <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full" /> */}
                                    <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--font-logo)" }}>
                                        {t("contact.formTitle")}
                                    </h2>
                                </div>
                                <p className="text-text-secondary mb-8 ml-5">
                                    {t("contact.formSubtitle")}
                                </p>

                                {submitted ? (
                                    <div className="p-8 bg-linear-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/30 rounded-2xl text-center backdrop-blur-sm">
                                        <div className="w-20 h-20 bg-linear-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/50 animate-bounce">
                                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <h3 className="text-2xl font-bold mb-2">{t("contact.successTitle")}</h3>
                                        <p className="text-text-secondary text-lg">{t("contact.successMessage")}</p>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="group">
                                            <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                                {t("contact.name")} <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-4 py-3 bg-surface-alt border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-300"
                                                placeholder={t("contact.namePlaceholder")}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="group">
                                                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                                    <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                                                    {t("contact.email")} <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full px-4 py-3 bg-surface-alt border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 hover:border-pink-300"
                                                    placeholder={t("contact.emailPlaceholder")}
                                                />
                                            </div>

                                            <div className="group">
                                                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                                    {t("contact.phone")}
                                                </label>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-3 bg-surface-alt border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover:border-blue-300"
                                                    placeholder={t("contact.phonePlaceholder")}
                                                />
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                                <span className="w-2 h-2 bg-violet-500 rounded-full"></span>
                                                {t("contact.subject")} <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="subject"
                                                value={formData.subject}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-4 py-3 bg-surface-alt border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-300 hover:border-violet-300"
                                                placeholder={t("contact.subjectPlaceholder")}
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                                                {t("contact.message")} <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                name="message"
                                                value={formData.message}
                                                onChange={handleChange}
                                                required
                                                rows={6}
                                                className="w-full px-4 py-3 bg-surface-alt border-2 border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 resize-none hover:border-indigo-300"
                                                placeholder={t("contact.messagePlaceholder")}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="w-full gradient-btn px-6 py-4 rounded-xl text-white font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group"
                                        >
                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                {t("contact.submit")}
                                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                </svg>
                                            </span>
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div ref={infoRef} className="space-y-6">
                        <div className="mb-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-1 h-8 bg-linear-to-b from-blue-500 to-purple-500 rounded-full" />
                                <h2 className="text-3xl font-bold" style={{ fontFamily: "var(--font-logo)" }}>
                                    {t("contact.infoTitle")}
                                </h2>
                            </div>
                            <p className="text-text-secondary ml-5">
                                {t("contact.infoSubtitle")}
                            </p>
                        </div>

                        {contactInfo.map((info, index) => (
                            <a
                                key={index}
                                href={info.link}
                                className="block p-6 bg-surface/90 dark:bg-surface/70 backdrop-blur-xl rounded-2xl border-2 border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-linear-to-br from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/5 group-hover:to-pink-500/5 transition-all duration-300" />
                                <div className="flex items-start gap-4 relative z-10">
                                    <div className="w-14 h-14 rounded-xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg shadow-purple-500/30">
                                        {info.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg mb-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{info.title}</h3>
                                        <p className="text-text-secondary">{info.value}</p>
                                    </div>
                                </div>
                            </a>
                        ))}

                        {/* Interactive Map */}
                        <div className="p-6 bg-surface/90 dark:bg-surface/70 backdrop-blur-xl rounded-2xl border-2 border-border overflow-hidden shadow-xl relative group">
                            <div className="absolute inset-0 bg-linear-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="mb-4 relative z-10">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                                    United International University
                                </h3>
                                <p className="text-sm text-text-secondary">Dhaka, Bangladesh</p>
                            </div>
                            <LocationMap />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
