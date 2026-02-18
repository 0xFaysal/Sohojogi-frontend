"use client";

import {useRef, useState, useEffect, Suspense} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import api from "@/services/api";
import {useAuthStore} from "@/store/authStore";

gsap.registerPlugin(useGSAP);

function OTPVerificationForm() {
    const {t} = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef(null);
    const inputRefs = useRef([]);

    const setAuthFromVerification = useAuthStore(
        (s) => s.setAuthFromVerification,
    );

    const type = searchParams.get("type") || "register"; // register, forgot-password, login
    const email = searchParams.get("email") || "";
    const phone = searchParams.get("phone") || "";
    const role = searchParams.get("role") || "user";
    const userId = searchParams.get("user_id") || "";
    const rememberMe = searchParams.get("remember") === "1";

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [resendTimer, setResendTimer] = useState(60);

    // Derive canResend from timer
    const canResend = resendTimer === 0;

    useGSAP(
        () => {
            gsap.set(".otp-element", {
                opacity: 0,
                y: 20,
            });

            gsap.to(".otp-element", {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
            });
        },
        {scope: containerRef},
    );

    // Countdown timer for resend
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(
                () => setResendTimer(resendTimer - 1),
                1000,
            );
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    const handleChange = (index, value) => {
        // Only allow numbers
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1); // Only take last character
        setOtp(newOtp);
        setError("");

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Handle backspace
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
        // Handle left arrow
        if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            inputRefs.current[index - 1]?.focus();
        }
        // Handle right arrow
        if (e.key === "ArrowRight" && index < 5) {
            e.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split("").forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtp(newOtp);

        // Focus last filled or next empty input
        const focusIndex = Math.min(pastedData.length, 5);
        inputRefs.current[focusIndex]?.focus();
    };

    const handleResend = async () => {
        if (!canResend) return;

        setResendTimer(60);
        setError("");
        setSuccess("");

        try {
            const isShop = role === "shop";
            const isAdmin = role === "admin";

            let resendEndpoint;
            let resendPayload;

            if (isAdmin) {
                resendEndpoint = "/admin/resend-otp";
                resendPayload = {
                    identifier: userId,
                };
            } else if (isShop) {
                resendEndpoint = "/shop/resend-otp";
                resendPayload = {
                    shop_id: userId,
                    purpose: type === "login" ? "LOGIN" : "REGISTRATION",
                };
            } else if (role === "bank") {
                resendEndpoint = "/bank/resend-otp";
                resendPayload = {
                    bank_id: userId,
                    purpose: "LOGIN",
                };
            } else {
                resendEndpoint = "/user/resend-otp";
                resendPayload = {
                    identifier: email || phone || userId,
                    purpose:
                        type === "forgot-password"
                            ? "PASSWORD_RESET"
                            : type === "login"
                              ? "LOGIN"
                              : "REGISTRATION",
                    channel: email ? "EMAIL" : "SMS",
                };
            }

            const {data, error: apiErr} = await api.post(
                resendEndpoint,
                resendPayload,
            );

            if (apiErr) {
                setError(apiErr);
                return;
            }

            setSuccess(
                data?.data?.message || data?.message || t("auth.otpResent"),
            );
        } catch {
            setError(t("auth.errorNetwork") || "Network error");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const otpCode = otp.join("");

        if (otpCode.length !== 6) {
            setError(t("auth.otpIncomplete"));
            return;
        }

        setIsLoading(true);
        setError("");
        setSuccess("");

        try {
            // Determine purpose based on type
            const purposeMap = {
                register: "REGISTRATION",
                "forgot-password": "PASSWORD_RESET",
                login: "LOGIN",
            };

            const isShop = role === "shop";
            const isAdmin = role === "admin";
            const isBank = role === "bank";

            let verifyEndpoint;
            let verifyPayload;

            if (isAdmin) {
                verifyEndpoint = "/admin/verify-otp";
                verifyPayload = {
                    identifier: userId,
                    otp: otpCode,
                    purpose: "2FA",
                };
            } else if (isBank) {
                verifyEndpoint = "/bank/verify-otp";
                verifyPayload = {
                    identifier: userId,
                    otp: otpCode,
                    purpose: "LOGIN",
                };
            } else if (isShop) {
                verifyEndpoint = "/shop/verify-otp";
                verifyPayload = {
                    shop_id: userId,
                    otp_code: otpCode,
                    purpose: purposeMap[type] || "REGISTRATION",
                    remember_me: type === "login" ? rememberMe : undefined,
                };
            } else {
                verifyEndpoint = "/user/verify-otp";
                verifyPayload = {
                    entity_type: "USER",
                    entity_id: userId || undefined,
                    identifier: !userId ? email || phone : undefined,
                    otp_code: otpCode,
                    purpose: purposeMap[type] || "REGISTRATION",
                    remember_me: type === "login" ? rememberMe : undefined,
                };
            }

            const {data, error: apiErr} = await api.post(
                verifyEndpoint,
                verifyPayload,
            );

            if (apiErr) {
                setError(apiErr);
                setIsLoading(false);
                return;
            }

            setIsLoading(false);

            // Extract response data (handle nested data.data or flat data)
            const responseData = data?.data || data;

            // Redirect based on type
            if (type === "forgot-password") {
                const resetToken = responseData?.reset_token || "";
                router.push(
                    `/auth/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(resetToken)}`,
                );
            } else if (
                role === "shop" &&
                responseData?.verified &&
                !responseData?.access_token
            ) {
                // Shop email verified — no tokens returned, awaiting admin approval
                router.push(`/auth/login?role=shop&verified=true&pending=true`);
            } else if (
                responseData?.access_token &&
                (responseData?.user ||
                    responseData?.shop ||
                    responseData?.admin ||
                    responseData?.bank)
            ) {
                // Registration or Login OTP verify — save credentials & redirect to dashboard
                // Normalize: shop response has `shop` key instead of `user`
                if (responseData.shop && !responseData.user) {
                    responseData.user = responseData.shop;
                }
                // Normalize: admin response has `admin` key instead of `user`
                if (responseData.admin && !responseData.user) {
                    responseData.user = responseData.admin;
                }
                // Normalize: bank response has `bank` key instead of `user`
                if (responseData.bank && !responseData.user) {
                    responseData.user = responseData.bank;
                }
                const isRemember = responseData.remember_me ?? rememberMe;
                setAuthFromVerification(responseData, role, isRemember);
                router.push(`/dashboard/${role}`);
            } else {
                // Fallback: verification succeeded but no tokens
                router.push(`/auth/login?role=${role}&verified=true`);
            }
        } catch {
            setError(
                t("auth.errorNetwork") || "Network error. Please try again.",
            );
            setIsLoading(false);
        }
    };

    const typeConfig = {
        register: {
            icon: "✉️",
            title: t("auth.verifyAccount"),
            subtitle: t("auth.otpSentTo"),
            color: "from-purple-500 to-pink-500",
            gradient: "from-purple-600 to-pink-600",
        },
        "forgot-password": {
            icon: "🔐",
            title: t("auth.verifyIdentity"),
            subtitle: t("auth.otpSentTo"),
            color: "from-blue-500 to-cyan-500",
            gradient: "from-blue-600 to-cyan-600",
        },
        login: {
            icon: "🔒",
            title: t("auth.twoFactorAuth"),
            subtitle: t("auth.otpSentTo"),
            color: "from-green-500 to-emerald-500",
            gradient: "from-green-600 to-emerald-600",
        },
    };

    const currentType = typeConfig[type] || typeConfig.register;
    const maskedContact = email
        ? email.replace(/(.{2})(.*)(@.*)/, "$1***$3")
        : phone.replace(/(.{4})(.*)(.{2})/, "$1****$3");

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
                                id='otp-dots'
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
                            fill='url(#otp-dots)'
                        />
                    </svg>
                </div>

                {/* Animated Circles */}
                <div className='absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse' />
                <div className='absolute bottom-1/4 right-1/4 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-700' />

                {/* Content */}
                <div className='relative z-10 text-white text-center max-w-lg'>
                    <div className='mb-8 flex justify-center'>
                        <Logo variant='white' />
                    </div>
                    <div className='w-24 h-24 mx-auto mb-8 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-5xl shadow-2xl'>
                        {currentType.icon}
                    </div>
                    <h2
                        className='text-4xl font-bold mb-6'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        {t("auth.secureVerification")}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.otpSecurityText")}
                    </p>

                    {/* Security Features */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>🔒</span>
                            <span>{t("auth.otpFeature1")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>⏱️</span>
                            <span>{t("auth.otpFeature2")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>✅</span>
                            <span>{t("auth.otpFeature3")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className='flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg'>
                {/* Mobile Logo */}
                <div className='otp-element lg:hidden mb-8'>
                    <Logo />
                </div>

                <div className='w-full max-w-md'>
                    {/* Back Link */}
                    <Link
                        href={
                            type === "forgot-password"
                                ? "/auth/forgot-password"
                                : type === "login"
                                  ? `/auth/login?role=${role}`
                                  : "/auth/register"
                        }
                        className='otp-element inline-flex items-center gap-2 text-text-secondary hover:text-text mb-6 transition-colors'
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
                        {t("auth.back")}
                    </Link>

                    {/* Icon & Title */}
                    <div className='otp-element text-center mb-8'>
                        <div
                            className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-linear-to-br ${currentType.color} flex items-center justify-center text-4xl shadow-lg`}
                        >
                            {currentType.icon}
                        </div>
                        <h1
                            className='text-3xl font-bold mb-2'
                            style={{fontFamily: "var(--font-logo)"}}
                        >
                            {currentType.title}
                        </h1>
                        <p className='text-text-secondary'>
                            {currentType.subtitle}
                        </p>
                        <p className='text-text font-medium mt-1'>
                            {maskedContact}
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className='otp-element mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm text-center'>
                            {error}
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className='otp-element mb-6 p-4 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-800 rounded-xl text-green-600 dark:text-green-400 text-sm text-center'>
                            {success}
                        </div>
                    )}

                    {/* OTP Form */}
                    <form onSubmit={handleSubmit} className='space-y-8'>
                        {/* OTP Input */}
                        <div className='otp-element'>
                            <label className='block text-sm font-medium mb-4 text-center'>
                                {t("auth.enterOtp")}
                            </label>
                            <div className='flex justify-center gap-2 sm:gap-3'>
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) =>
                                            (inputRefs.current[index] = el)
                                        }
                                        type='text'
                                        inputMode='numeric'
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) =>
                                            handleChange(index, e.target.value)
                                        }
                                        onKeyDown={(e) =>
                                            handleKeyDown(index, e)
                                        }
                                        onPaste={handlePaste}
                                        className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold bg-surface border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                                            digit
                                                ? "border-purple-500"
                                                : "border-border"
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Timer & Resend */}
                        <div className='otp-element text-center'>
                            {!canResend ? (
                                <p className='text-text-secondary text-sm'>
                                    {t("auth.resendIn")}{" "}
                                    <span className='font-bold text-purple-500'>
                                        {resendTimer}s
                                    </span>
                                </p>
                            ) : (
                                <button
                                    type='button'
                                    onClick={handleResend}
                                    className='text-purple-500 hover:text-purple-600 font-medium text-sm hover:underline transition-colors'
                                >
                                    {t("auth.resendOtp")}
                                </button>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            disabled={isLoading || otp.join("").length !== 6}
                            className={`otp-element w-full py-4 bg-linear-to-r ${currentType.gradient} text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0`}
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
                                    {t("auth.verifying")}
                                </span>
                            ) : (
                                t("auth.verifyOtp")
                            )}
                        </button>
                    </form>

                    {/* Help Text */}
                    <p className='otp-element text-center mt-8 text-text-secondary text-sm'>
                        {t("auth.didntReceiveOtp")}{" "}
                        <Link
                            href='/contact'
                            className='text-purple-500 hover:underline'
                        >
                            {t("auth.contactSupport")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function VerifyOTPPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <OTPVerificationForm />
        </Suspense>
    );
}
