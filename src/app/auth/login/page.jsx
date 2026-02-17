"use client";

import {useRef, useState, useMemo, Suspense} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";

gsap.registerPlugin(useGSAP);

function LoginForm() {
    const {t} = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef(null);

    const initialRole = useMemo(() => {
        const roleParam = searchParams.get("role");
        if (
            roleParam &&
            ["user", "shop", "bank", "admin"].includes(roleParam)
        ) {
            return roleParam;
        }
        return "user";
    }, [searchParams]);

    const [role] = useState(initialRole);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        remember: false,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Check for verified / pending approval status from query params
    const isVerified = searchParams.get("verified") === "true";
    const isPendingApproval = searchParams.get("pending") === "true";

    useGSAP(
        () => {
            gsap.set(".login-element", {
                opacity: 0,
                y: 20,
            });

            gsap.to(".login-element", {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
            });
        },
        {scope: containerRef},
    );

    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        // Simulate API call < -------------------------------->

        // Demo validation
        if (!formData.email || !formData.password) {
            setError(t("auth.errorRequired"));
            setIsLoading(false);
            return;
        }

        // Redirect based on role
        console.log("Login:", {role, ...formData});
        setIsLoading(false);
        // router.push(`/dashboard/${role}`);
    };

    const roleConfig = {
        user: {
            icon: "👤",
            title: t("auth.roleUser"),
            color: "from-purple-500 to-pink-500",
            gradient: "from-purple-600 to-pink-600",
        },
        shop: {
            icon: "🏪",
            title: t("auth.roleShop"),
            color: "from-blue-500 to-cyan-500",
            gradient: "from-blue-600 to-cyan-600",
        },
        bank: {
            icon: "🏦",
            title: t("auth.roleBank"),
            color: "from-green-500 to-emerald-500",
            gradient: "from-green-600 to-emerald-600",
        },
        admin: {
            icon: "⚙️",
            title: t("auth.roleAdmin"),
            color: "from-orange-500 to-red-500",
            gradient: "from-orange-600 to-red-600",
        },
    };

    const currentRole = roleConfig[role];

    return (
        <div
            ref={containerRef}
            className='min-h-screen flex relative overflow-hidden'
        >
            {/* Left Side - Decorative */}
            <div className='hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-purple-600 via-purple-700 to-pink-600 items-center justify-center p-12'>
                {/* Pattern */}
                <div className='absolute inset-0 opacity-20'>
                    <svg
                        className='absolute inset-0 w-full h-full'
                        xmlns='http://www.w3.org/2000/svg'
                    >
                        <defs>
                            <pattern
                                id='login-dots'
                                width='30'
                                height='30'
                                patternUnits='userSpaceOnUse'
                            >
                                <circle cx='15' cy='15' r='2' fill='white' />
                            </pattern>
                        </defs>
                        <rect
                            width='100%'
                            height='100%'
                            fill='url(#login-dots)'
                        />
                    </svg>
                </div>

                {/* Content */}
                <div className='relative z-10 text-white text-center max-w-lg'>
                    <div className='mb-8 flex justify-center'>
                        <Logo variant='white' />
                    </div>
                    <h2
                        className='text-4xl font-bold mb-6'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        {t("auth.welcomeBack")}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.loginSideText")}
                    </p>

                    {/* Features */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>📊</span>
                            <span>{t("auth.feature1")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>💳</span>
                            <span>{t("auth.feature2")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>🔒</span>
                            <span>{t("auth.feature3")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className='flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg'>
                {/* Mobile Logo */}
                <div className='login-element lg:hidden mb-8'>
                    <Logo />
                </div>

                <div className='w-full max-w-md'>
                    {/* Back Link */}
                    <Link
                        href='/auth?type=login'
                        className='login-element inline-flex items-center gap-2 text-text-secondary hover:text-text mb-6 transition-colors'
                    >
                        <svg
                            className='w-5 h-5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M15 19l-7-7 7-7'
                            />
                        </svg>
                        {t("auth.backToOptions")}
                    </Link>

                    {/* Role Indicator */}
                    <div className='login-element flex items-center gap-3 mb-6'>
                        <div
                            className={`w-12 h-12 rounded-xl bg-linear-to-br ${currentRole.color} flex items-center justify-center text-xl shadow-lg`}
                        >
                            {currentRole.icon}
                        </div>
                        <div>
                            <p className='text-sm text-text-secondary'>
                                {t("auth.loginAs")}
                            </p>
                            <p
                                className='font-bold'
                                style={{fontFamily: "var(--font-logo)"}}
                            >
                                {currentRole.title}
                            </p>
                        </div>
                    </div>

                    {/* Title */}
                    <div className='login-element mb-8'>
                        <h1
                            className='text-3xl font-bold mb-2'
                            style={{fontFamily: "var(--font-logo)"}}
                        >
                            {t("auth.signIn")}
                        </h1>
                        <p className='text-text-secondary'>
                            {t("auth.signInSubtitle")}
                        </p>
                    </div>

                    {/* Success / Pending Approval Banner */}
                    {isPendingApproval && (
                        <div className='login-element mb-6 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl shadow-sm'>
                            <div className='flex items-start gap-3'>
                                <span className='text-2xl shrink-0'>⏳</span>
                                <div>
                                    <p className='font-semibold text-amber-900 dark:text-amber-200 text-sm'>
                                        {t("auth.shopPendingTitle") ||
                                            "Email Verified — Awaiting Approval"}
                                    </p>
                                    <p className='text-amber-800 dark:text-amber-300 text-xs mt-1'>
                                        {t("auth.shopPendingText") ||
                                            "Your shop email has been verified. An admin will review and approve your registration within 24-48 hours. You'll be notified by email once approved."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    {isVerified && !isPendingApproval && (
                        <div className='login-element mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl shadow-sm text-emerald-800 dark:text-emerald-300 text-sm'>
                            {t("auth.verifiedSuccess") ||
                                "Account verified successfully! You can now sign in."}
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className='login-element mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm'>
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className='space-y-5'>
                        {/* Email */}
                        <div className='login-element'>
                            <label className='block text-sm font-medium mb-2'>
                                {t("auth.email")}
                            </label>
                            <input
                                type='email'
                                name='email'
                                value={formData.email}
                                onChange={handleChange}
                                placeholder={t("auth.emailPlaceholder")}
                                className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                            />
                        </div>

                        {/* Password */}
                        <div className='login-element'>
                            <label className='block text-sm font-medium mb-2'>
                                {t("auth.password")}
                            </label>
                            <div className='relative'>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name='password'
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder={t("auth.passwordPlaceholder")}
                                    className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12'
                                />
                                <button
                                    type='button'
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text transition-colors'
                                >
                                    {showPassword ? (
                                        <svg
                                            className='w-5 h-5'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 24 24'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
                                            />
                                        </svg>
                                    ) : (
                                        <svg
                                            className='w-5 h-5'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 24 24'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                                            />
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                                            />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Remember & Forgot */}
                        <div className='login-element flex items-center justify-between'>
                            <label className='flex items-center gap-2 cursor-pointer'>
                                <input
                                    type='checkbox'
                                    name='remember'
                                    checked={formData.remember}
                                    onChange={handleChange}
                                    className='w-4 h-4 rounded border-border text-purple-500 focus:ring-purple-500'
                                />
                                <span className='text-sm text-text-secondary'>
                                    {t("auth.rememberMe")}
                                </span>
                            </label>
                            <Link
                                href='/auth/forgot-password'
                                className='text-sm text-purple-500 hover:underline'
                            >
                                {t("auth.forgotPassword")}
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            disabled={isLoading}
                            className={`login-element w-full py-4 bg-linear-to-r ${currentRole.gradient} text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0`}
                        >
                            {isLoading ? (
                                <span className='flex items-center justify-center gap-2'>
                                    <svg
                                        className='animate-spin w-5 h-5'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                    >
                                        <circle
                                            className='opacity-25'
                                            cx='12'
                                            cy='12'
                                            r='10'
                                            stroke='currentColor'
                                            strokeWidth='4'
                                        />
                                        <path
                                            className='opacity-75'
                                            fill='currentColor'
                                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                                        />
                                    </svg>
                                    {t("auth.signingIn")}
                                </span>
                            ) : (
                                t("auth.signIn")
                            )}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className='login-element text-center mt-8 text-text-secondary'>
                        {t("auth.noAccount")}{" "}
                        <Link
                            href='/auth/register'
                            className='text-purple-500 font-semibold hover:underline'
                        >
                            {t("auth.createAccount")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
