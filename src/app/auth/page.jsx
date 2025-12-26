"use client";

import { useRef, Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";
import { Logo } from "@/components/common/Logo";

gsap.registerPlugin(useGSAP);

function AuthContent() {
    const { t } = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef(null);

    // Get auth type from URL params
    const authType = useMemo(() => {
        return searchParams.get("type") || "login";
    }, [searchParams]);

    useGSAP(() => {
        gsap.set(".auth-element", {
            opacity: 0,
            y: 30,
        });

        gsap.to(".auth-element", {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power3.out",
        });

        // Floating animation
        gsap.to(".float-icon", {
            y: -10,
            duration: 2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            stagger: 0.3,
        });
    }, { scope: containerRef });

    const loginRoles = [
        {
            id: "user",
            icon: "👤",
            title: t("auth.roleUser"),
            desc: t("auth.roleUserDesc"),
            color: "from-purple-500 to-pink-500",
        },
        {
            id: "shop",
            icon: "🏪",
            title: t("auth.roleShop"),
            desc: t("auth.roleShopDesc"),
            color: "from-blue-500 to-cyan-500",
        },
        {
            id: "bank",
            icon: "🏦",
            title: t("auth.roleBank"),
            desc: t("auth.roleBankDesc"),
            color: "from-green-500 to-emerald-500",
        },
        {
            id: "admin",
            icon: "⚙️",
            title: t("auth.roleAdmin"),
            desc: t("auth.roleAdminDesc"),
            color: "from-orange-500 to-red-500",
        },
    ];

    const registerRoles = [
        {
            id: "user",
            icon: "👤",
            title: t("auth.roleUser"),
            desc: t("auth.registerUserDesc"),
            color: "from-purple-500 to-pink-500",
        },
        {
            id: "shop",
            icon: "🏪",
            title: t("auth.roleShop"),
            desc: t("auth.registerShopDesc"),
            color: "from-blue-500 to-cyan-500",
        },
    ];

    const handleRoleSelect = (role) => {
        if (authType === "login") {
            router.push(`/auth/login?role=${role}`);
        } else {
            router.push(`/auth/register?role=${role}`);
        }
    };

    return (
        <div 
            ref={containerRef}
            className="min-h-screen flex flex-col items-center justify-center py-12 px-4 relative overflow-hidden"
        >
            {/* Background */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-50/50 via-transparent to-pink-50/50 dark:from-violet-900/20 dark:via-transparent dark:to-pink-900/20" />
            
            {/* Grid Pattern */}
            <div className="absolute inset-0 opacity-30 dark:opacity-20">
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="auth-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-purple-300 dark:text-purple-800"/>
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#auth-grid)"/>
                </svg>
            </div>

            {/* Gradient Orbs */}
            <div className="absolute top-[10%] right-[10%] w-[300px] h-[300px] bg-linear-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-[10%] left-[10%] w-[250px] h-[250px] bg-linear-to-br from-blue-500/20 to-violet-500/20 rounded-full blur-[100px]" />

            {/* Floating Icons */}
            <div className="float-icon absolute top-[15%] left-[8%] text-4xl opacity-30 hidden md:block">💳</div>
            <div className="float-icon absolute top-[20%] right-[12%] text-3xl opacity-30 hidden md:block">📊</div>
            <div className="float-icon absolute bottom-[25%] left-[5%] text-3xl opacity-30 hidden md:block">🔒</div>
            <div className="float-icon absolute bottom-[15%] right-[8%] text-4xl opacity-30 hidden md:block">✨</div>

            {/* Content */}
            <div className="relative z-10 w-full max-w-4xl mx-auto">
                {/* Logo */}
                <div className="auth-element flex justify-center mb-8">
                    <Link href="/">
                        <Logo />
                    </Link>
                </div>

                {/* Role Selection */}
                <div className="auth-element text-center mb-10">
                    <h1 
                        className="text-3xl md:text-4xl font-bold mb-3"
                        style={{ fontFamily: "var(--font-logo)" }}
                    >
                        {authType === "login" ? t("auth.loginAs") : t("auth.registerAs")}
                    </h1>
                    <p className="text-text-secondary">
                        {authType === "login" ? t("auth.selectLoginRole") : t("auth.selectRegisterRole")}
                    </p>
                </div>

                <div className={`auth-element grid gap-4 max-w-3xl mx-auto ${authType === "login" ? "md:grid-cols-2" : "md:grid-cols-2"}`}>
                    {(authType === "login" ? loginRoles : registerRoles).map((role) => (
                        <button
                            key={role.id}
                            onClick={() => handleRoleSelect(role.id)}
                            className="group p-6 bg-surface/80 dark:bg-surface/60 backdrop-blur-md rounded-2xl border border-border hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-1 text-left flex items-start gap-4"
                        >
                            <div className={`w-14 h-14 rounded-xl bg-linear-to-br ${role.color} flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                                {role.icon}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-logo)" }}>
                                    {role.title}
                                </h3>
                                <p className="text-sm text-text-secondary">
                                    {role.desc}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Switch between login/register */}
                <div className="auth-element mt-10 text-center">
                    {authType === "login" ? (
                        <p className="text-text-secondary">
                            {t("auth.noAccount")}{" "}
                            <Link href="/auth?type=register" className="text-purple-500 hover:underline font-medium">
                                {t("auth.register")}
                            </Link>
                        </p>
                    ) : (
                        <p className="text-text-secondary">
                            {t("auth.haveAccount")}{" "}
                            <Link href="/auth?type=login" className="text-purple-500 hover:underline font-medium">
                                {t("auth.login")}
                            </Link>
                        </p>
                    )}
                </div>

                {/* Footer Links */}
                <div className="auth-element mt-8 text-center text-sm text-text-secondary">
                    <p>
                        {t("auth.terms1")}{" "}
                        <Link href="/terms" className="text-purple-500 hover:underline">
                            {t("auth.termsLink")}
                        </Link>{" "}
                        {t("auth.terms2")}{" "}
                        <Link href="/privacy" className="text-purple-500 hover:underline">
                            {t("auth.privacyLink")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AuthPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <AuthContent />
        </Suspense>
    );
}
