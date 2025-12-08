"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang"; 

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
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
                    {/* Contact Form */}
                    <div ref={formRef}>
                        <div className="p-8 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-3xl border border-border shadow-xl">
                            <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                                {t("contact.formTitle")}
                            </h2>
                            <p className="text-text-secondary mb-8">
                                {t("contact.formSubtitle")}
                            </p>

                            {submitted ? (
                                <div className="p-6 bg-linear-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-2xl text-center">
                                    <div className="w-16 h-16 bg-linear-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{t("contact.successTitle")}</h3>
                                    <p className="text-text-secondary">{t("contact.successMessage")}</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            {t("contact.name")} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                            placeholder={t("contact.namePlaceholder")}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                {t("contact.email")} <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                                placeholder={t("contact.emailPlaceholder")}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-2">
                                                {t("contact.phone")}
                                            </label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                                placeholder={t("contact.phonePlaceholder")}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            {t("contact.subject")} <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                                            placeholder={t("contact.subjectPlaceholder")}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            {t("contact.message")} <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows={6}
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
                                            placeholder={t("contact.messagePlaceholder")}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full gradient-btn px-6 py-4 rounded-xl text-white font-semibold hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300"
                                    >
                                        {t("contact.submit")}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div ref={infoRef} className="space-y-6">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                                {t("contact.infoTitle")}
                            </h2>
                            <p className="text-text-secondary">
                                {t("contact.infoSubtitle")}
                            </p>
                        </div>

                        {contactInfo.map((info, index) => (
                            <a
                                key={index}
                                href={info.link}
                                className="block p-6 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 group"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                                        {info.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1">{info.title}</h3>
                                        <p className="text-text-secondary">{info.value}</p>
                                    </div>
                                </div>
                            </a>
                        ))}

                        {/* Map placeholder */}
                        <div className="p-6 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border overflow-hidden">
                            <div className="aspect-video bg-linear-to-br from-purple-500/10 to-pink-500/10 rounded-xl overflow-hidden relative">
                                <Image 
                                    src="/map/map.png" 
                                    alt="Office Location Map" 
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
