"use client";

import {useRef, useState, Suspense} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {toast} from "react-toastify";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import api from "@/services/api";

gsap.registerPlugin(useGSAP);

function ForgotPasswordForm() {
    const {t} = useLang();
    const router = useRouter();
    const containerRef = useRef(null);

    const [step, setStep] = useState(1); // 1: Enter email, 2: Success message
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useGSAP(
        () => {
            gsap.set(".forgot-element", {
                opacity: 0,
                y: 20,
            });

            gsap.to(".forgot-element", {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
            });
        },
        {scope: containerRef, dependencies: [step]},
    );

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email) {
            toast.error(t("auth.errorRequired") || "Please enter your email");
            return;
        }

        if (!isValidEmail(email)) {
            toast.error(
                t("auth.errorInvalidEmail") || "Please enter a valid email",
            );
            return;
        }

        setIsLoading(true);

        try {
            const {data, error: apiError} = await api.post(
                "/user/forgot-password",
                {
                    identifier: email,
                    channel: "EMAIL",
                },
            );

            if (apiError) {
                toast.error(apiError || t("auth.errorNetwork"));
                return;
            }

            // Backend sends OTP + reset token to user's email
            // Navigate to OTP verification page
            router.push(
                `/auth/verify-otp?type=forgot-password&email=${encodeURIComponent(email)}&role=user`,
            );
        } catch {
            toast.error(
                t("auth.errorNetwork") || "Network error. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            ref={containerRef}
            className='min-h-screen flex relative overflow-hidden'
        >
            {/* Left Side - Decorative */}
            <div className='hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-blue-600 via-blue-700 to-cyan-600 items-center justify-center p-12'>
                {/* Pattern */}
                <div className='absolute inset-0 opacity-20'>
                    <svg
                        className='absolute inset-0 w-full h-full'
                        xmlns='http://www.w3.org/2000/svg'
                    >
                        <defs>
                            <pattern
                                id='forgot-dots'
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
                            fill='url(#forgot-dots)'
                        />
                    </svg>
                </div>

                {/* Animated Circles */}
                <div className='absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse' />
                <div className='absolute bottom-1/4 right-1/4 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-700' />

                {/* Content */}
                <div className='relative z-10 text-white text-center max-w-lg'>
                    <div className='mb-8 flex justify-center'>
                        <Logo variant='white' />
                    </div>
                    <div className='w-24 h-24 mx-auto mb-8 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-5xl shadow-2xl'>
                        🔐
                    </div>
                    <h2
                        className='text-4xl font-bold mb-6'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        {t("auth.forgotPasswordTitle")}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.forgotPasswordSideText")}
                    </p>

                    {/* Steps */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <div className='w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold'>
                                1
                            </div>
                            <span>{t("auth.forgotStep1")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <div className='w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold'>
                                2
                            </div>
                            <span>{t("auth.forgotStep2")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <div className='w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold'>
                                3
                            </div>
                            <span>{t("auth.forgotStep3")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className='flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg'>
                {/* Mobile Logo */}
                <div className='forgot-element lg:hidden mb-8'>
                    <Link href='/'>
                        <Logo />
                    </Link>
                </div>

                <div className='w-full max-w-md'>
                    {/* Back Link */}
                    <Link
                        href='/auth/login'
                        className='forgot-element inline-flex items-center gap-2 text-text-secondary hover:text-text mb-6 transition-colors'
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
                        {t("auth.backToLogin")}
                    </Link>

                    {/* Icon & Title */}
                    <div className='forgot-element text-center mb-8'>
                        <div className='w-20 h-20 mx-auto mb-6 rounded-2xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl shadow-lg'>
                            🔑
                        </div>
                        <h1
                            className='text-3xl font-bold mb-2'
                            style={{fontFamily: "var(--font-logo)"}}
                        >
                            {t("auth.forgotPasswordHeading")}
                        </h1>
                        <p className='text-text-secondary'>
                            {t("auth.forgotPasswordSubtitle")}
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className='space-y-6'>
                        {/* Email Input */}
                        <div className='forgot-element'>
                            <label className='block text-sm font-medium mb-2'>
                                {t("auth.email")}
                            </label>
                            <div className='relative'>
                                <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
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
                                            d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
                                        />
                                    </svg>
                                </div>
                                <input
                                    type='email'
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                    }}
                                    placeholder={t("auth.emailPlaceholder")}
                                    className='w-full pl-12 pr-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                />
                            </div>
                            <p className='mt-2 text-sm text-text-secondary'>
                                {t("auth.forgotPasswordEmailHint")}
                            </p>
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            disabled={isLoading}
                            className='forgot-element w-full py-4 bg-linear-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0'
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
                                    {t("auth.sending")}
                                </span>
                            ) : (
                                t("auth.sendResetCode")
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className='forgot-element flex items-center gap-4 my-8'>
                        <div className='flex-1 h-px bg-border'></div>
                        <span className='text-text-secondary text-sm'>
                            {t("auth.or")}
                        </span>
                        <div className='flex-1 h-px bg-border'></div>
                    </div>

                    {/* Alternative Options */}
                    <div className='forgot-element space-y-4'>
                        <Link
                            href='/auth/login'
                            className='w-full py-3 px-4 border border-border rounded-xl flex items-center justify-center gap-2 hover:bg-surface transition-colors'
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
                                    d='M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'
                                />
                            </svg>
                            {t("auth.rememberPassword")}
                        </Link>
                        <Link
                            href='/auth/register'
                            className='w-full py-3 px-4 border border-border rounded-xl flex items-center justify-center gap-2 hover:bg-surface transition-colors'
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
                                    d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
                                />
                            </svg>
                            {t("auth.createNewAccount")}
                        </Link>
                    </div>

                    {/* Help Text */}
                    <p className='forgot-element text-center mt-8 text-text-secondary text-sm'>
                        {t("auth.needHelp")}{" "}
                        <Link
                            href='/contact'
                            className='text-blue-500 hover:underline'
                        >
                            {t("auth.contactSupport")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function ForgotPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <ForgotPasswordForm />
        </Suspense>
    );
}
