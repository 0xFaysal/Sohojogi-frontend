"use client";

import {useRef, useState, Suspense} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {toast} from "react-toastify";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import api from "@/services/api";

gsap.registerPlugin(useGSAP);

function ResetPasswordForm() {
    const {t} = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef(null);

    const email = searchParams.get("email") || "";
    const token = searchParams.get("token") || "";

    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useGSAP(
        () => {
            gsap.set(".reset-element", {
                opacity: 0,
                y: 20,
            });

            gsap.to(".reset-element", {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
            });
        },
        {scope: containerRef, dependencies: [success]},
    );

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData({...formData, [name]: value});
    };

    // Password strength checker
    const getPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(formData.password);
    const strengthLabels = [
        t("auth.strengthVeryWeak"),
        t("auth.strengthWeak"),
        t("auth.strengthFair"),
        t("auth.strengthGood"),
        t("auth.strengthStrong"),
    ];
    const strengthColors = [
        "bg-red-500",
        "bg-orange-500",
        "bg-yellow-500",
        "bg-blue-500",
        "bg-green-500",
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.password || !formData.confirmPassword) {
            toast.error(t("auth.errorRequired") || "Please fill in all fields");
            return;
        }

        if (formData.password.length < 8) {
            toast.error(
                t("auth.errorPasswordLength") ||
                    "Password must be at least 8 characters",
            );
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error(
                t("auth.errorPasswordMatch") || "Passwords do not match",
            );
            return;
        }

        if (!token) {
            toast.error(
                t("auth.errorInvalidResetLink") ||
                    "Invalid reset link. Please request a new password reset.",
            );
            return;
        }

        setIsLoading(true);

        try {
            const {data, error: apiError} = await api.post(
                "/user/reset-password",
                {
                    identifier: email,
                    token,
                    new_password: formData.password,
                    confirm_password: formData.confirmPassword,
                },
            );

            if (apiError) {
                toast.error(apiError || t("auth.errorNetwork"));
                return;
            }

            setSuccess(true);
            toast.success(
                t("auth.passwordResetSuccess") || "Password reset successful!",
            );
        } catch {
            toast.error(
                t("auth.errorNetwork") || "Network error. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div
                ref={containerRef}
                className='min-h-screen flex items-center justify-center bg-bg px-4'
            >
                <div className='w-full max-w-md text-center'>
                    <div className='reset-element w-24 h-24 mx-auto mb-8 rounded-2xl bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center text-5xl shadow-lg'>
                        ✓
                    </div>
                    <h1
                        className='reset-element text-3xl font-bold mb-4'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        {t("auth.passwordResetSuccess")}
                    </h1>
                    <p className='reset-element text-text-secondary mb-8'>
                        {t("auth.passwordResetSuccessText")}
                    </p>
                    <Link
                        href='/auth/login'
                        className='reset-element inline-flex items-center justify-center gap-2 w-full py-4 bg-linear-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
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
                        {t("auth.goToLogin")}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className='min-h-screen flex relative overflow-hidden'
        >
            {/* Left Side - Decorative */}
            <div className='hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-green-600 via-emerald-600 to-teal-600 items-center justify-center p-12'>
                {/* Pattern */}
                <div className='absolute inset-0 opacity-20'>
                    <svg
                        className='absolute inset-0 w-full h-full'
                        xmlns='http://www.w3.org/2000/svg'
                    >
                        <defs>
                            <pattern
                                id='reset-dots'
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
                            fill='url(#reset-dots)'
                        />
                    </svg>
                </div>

                {/* Animated Circles */}
                <div className='absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse' />
                <div className='absolute bottom-1/4 right-1/4 w-48 h-48 bg-teal-500/20 rounded-full blur-3xl animate-pulse delay-700' />

                {/* Content */}
                <div className='relative z-10 text-white text-center max-w-lg'>
                    <div className='mb-8 flex justify-center'>
                        <Logo variant='white' />
                    </div>
                    <div className='w-24 h-24 mx-auto mb-8 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-5xl shadow-2xl'>
                        🔒
                    </div>
                    <h2
                        className='text-4xl font-bold mb-6'
                        style={{fontFamily: "var(--font-logo)"}}
                    >
                        {t("auth.createNewPassword")}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.resetPasswordSideText")}
                    </p>

                    {/* Password Tips */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>📏</span>
                            <span>{t("auth.passwordTip1")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>🔠</span>
                            <span>{t("auth.passwordTip2")}</span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>🔢</span>
                            <span>{t("auth.passwordTip3")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className='flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg'>
                {/* Mobile Logo */}
                <div className='reset-element lg:hidden mb-8'>
                    <Link href='/'>
                        <Logo />
                    </Link>
                </div>

                <div className='w-full max-w-md'>
                    {/* Icon & Title */}
                    <div className='reset-element text-center mb-8'>
                        <div className='w-20 h-20 mx-auto mb-6 rounded-2xl bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center text-4xl shadow-lg'>
                            🔐
                        </div>
                        <h1
                            className='text-3xl font-bold mb-2'
                            style={{fontFamily: "var(--font-logo)"}}
                        >
                            {t("auth.resetPasswordHeading")}
                        </h1>
                        <p className='text-text-secondary'>
                            {t("auth.resetPasswordSubtitle")}
                        </p>
                        {email && (
                            <p className='text-text font-medium mt-1 text-sm'>
                                {email.replace(/(.{2})(.*)(@.*)/, "$1***$3")}
                            </p>
                        )}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className='space-y-6'>
                        {/* New Password */}
                        <div className='reset-element'>
                            <label className='block text-sm font-medium mb-2'>
                                {t("auth.newPassword")}
                            </label>
                            <div className='relative'>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name='password'
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder={t(
                                        "auth.newPasswordPlaceholder",
                                    )}
                                    className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all pr-12'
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

                            {/* Password Strength Indicator */}
                            {formData.password && (
                                <div className='mt-3'>
                                    <div className='flex gap-1 mb-1'>
                                        {[...Array(5)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={`h-1.5 flex-1 rounded-full transition-all ${
                                                    i < passwordStrength
                                                        ? strengthColors[
                                                              passwordStrength -
                                                                  1
                                                          ]
                                                        : "bg-border"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <p className='text-xs text-text-secondary'>
                                        {t("auth.passwordStrength")}:{" "}
                                        <span className='font-medium'>
                                            {strengthLabels[
                                                passwordStrength - 1
                                            ] || t("auth.strengthVeryWeak")}
                                        </span>
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className='reset-element'>
                            <label className='block text-sm font-medium mb-2'>
                                {t("auth.confirmNewPassword")}
                            </label>
                            <div className='relative'>
                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name='confirmPassword'
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder={t(
                                        "auth.confirmNewPasswordPlaceholder",
                                    )}
                                    className={`w-full px-4 py-3 bg-surface border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all pr-12 ${
                                        formData.confirmPassword &&
                                        formData.password !==
                                            formData.confirmPassword
                                            ? "border-red-500"
                                            : formData.confirmPassword &&
                                                formData.password ===
                                                    formData.confirmPassword
                                              ? "border-green-500"
                                              : "border-border"
                                    }`}
                                />
                                <button
                                    type='button'
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword,
                                        )
                                    }
                                    className='absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text transition-colors'
                                >
                                    {showConfirmPassword ? (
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
                            {formData.confirmPassword &&
                                formData.password !==
                                    formData.confirmPassword && (
                                    <p className='mt-2 text-sm text-red-500'>
                                        {t("auth.errorPasswordMatch")}
                                    </p>
                                )}
                            {formData.confirmPassword &&
                                formData.password ===
                                    formData.confirmPassword && (
                                    <p className='mt-2 text-sm text-green-500 flex items-center gap-1'>
                                        <svg
                                            className='w-4 h-4'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 24 24'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M5 13l4 4L19 7'
                                            />
                                        </svg>
                                        {t("auth.passwordsMatch")}
                                    </p>
                                )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            disabled={isLoading}
                            className='reset-element w-full py-4 bg-linear-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0'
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
                                    {t("auth.resetting")}
                                </span>
                            ) : (
                                t("auth.resetPassword")
                            )}
                        </button>
                    </form>

                    {/* Help Text */}
                    <p className='reset-element text-center mt-8 text-text-secondary text-sm'>
                        {t("auth.needHelp")}{" "}
                        <Link
                            href='/contact'
                            className='text-green-500 hover:underline'
                        >
                            {t("auth.contactSupport")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}
