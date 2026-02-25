"use client";

import {useState, useEffect, useRef} from "react";
import {useUserStore} from "@/store/userStore";
import {useUIStore} from "@/store/uiStore";

// Icons
const LockIcon = () => (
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
            d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
        />
    </svg>
);

const ShieldIcon = () => (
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
            d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
        />
    </svg>
);

const PaletteIcon = () => (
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
            d='M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01'
        />
    </svg>
);

const CheckIcon = () => (
    <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
        <path
            fillRule='evenodd'
            d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
            clipRule='evenodd'
        />
    </svg>
);

const EmailIcon = () => (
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
);

const EyeIcon = () => (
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
);

const EyeOffIcon = () => (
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
);

export function UserSettingsTab({user}) {
    const {
        changePasswordSendOtp,
        changePassword,
        updatePreferences,
        preferences,
        fetchPreferences,
    } = useUserStore();

    const setGlobalTheme = useUIStore((s) => s.setTheme);

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);

    // OTP step state
    const [passwordStep, setPasswordStep] = useState("form"); // "form" | "otp"
    const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
    const [otpResendTimer, setOtpResendTimer] = useState(0);
    const otpInputRefs = useRef([]);

    // Preferences
    const theme = useUIStore((s) => s.theme);
    const [prefSaving, setPrefSaving] = useState(false);

    // Sync backend preferences into global UI store on load
    useEffect(() => {
        if (preferences) {
            if (preferences.dark_mode === true) setGlobalTheme("dark");
            else if (preferences.dark_mode === false) setGlobalTheme("light");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preferences]);

    // OTP resend countdown
    useEffect(() => {
        if (otpResendTimer > 0) {
            const timer = setTimeout(
                () => setOtpResendTimer(otpResendTimer - 1),
                1000,
            );
            return () => clearTimeout(timer);
        }
    }, [otpResendTimer]);

    const handleThemeChange = async (newTheme) => {
        setGlobalTheme(newTheme);
        setPrefSaving(true);
        await updatePreferences({dark_mode: newTheme === "dark"});
        setPrefSaving(false);
    };

    const handlePasswordSendOtp = async (e) => {
        e.preventDefault();
        setPasswordError("");
        setPasswordSuccess(false);

        if (newPassword.length < 8) {
            setPasswordError("Password must be at least 8 characters long");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }
        if (currentPassword === newPassword) {
            setPasswordError(
                "New password must be different from current password",
            );
            return;
        }

        setPasswordLoading(true);
        const result = await changePasswordSendOtp(currentPassword);
        setPasswordLoading(false);

        if (result?.error) {
            setPasswordError(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to send verification code",
            );
            return;
        }

        // Move to OTP step
        setPasswordStep("otp");
        setOtpCode(["", "", "", "", "", ""]);
        setOtpResendTimer(60);
        setPasswordError("");
        // Auto-focus first OTP input
        setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otpCode];
        newOtp[index] = value.slice(-1);
        setOtpCode(newOtp);
        setPasswordError("");
        if (value && index < 5) {
            otpInputRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otpCode[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            otpInputRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowRight" && index < 5) {
            e.preventDefault();
            otpInputRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").slice(0, 6);
        if (!/^\d+$/.test(pasted)) return;
        const newOtp = [...otpCode];
        pasted.split("").forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtpCode(newOtp);
        const focusIdx = Math.min(pasted.length, 5);
        otpInputRefs.current[focusIdx]?.focus();
    };

    const handleResendOtp = async () => {
        if (otpResendTimer > 0) return;
        setPasswordError("");
        setPasswordLoading(true);
        const result = await changePasswordSendOtp(currentPassword);
        setPasswordLoading(false);
        if (result?.error) {
            setPasswordError(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to resend code",
            );
            return;
        }
        setOtpResendTimer(60);
        setOtpCode(["", "", "", "", "", ""]);
        setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    };

    const handlePasswordConfirmOtp = async (e) => {
        e.preventDefault();
        const code = otpCode.join("");
        if (code.length !== 6) {
            setPasswordError("Please enter the 6-digit verification code");
            return;
        }

        setPasswordLoading(true);
        setPasswordError("");
        const result = await changePassword(currentPassword, newPassword, code);
        setPasswordLoading(false);

        if (result?.error) {
            setPasswordError(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to change password",
            );
            return;
        }

        setPasswordSuccess(true);
        setTimeout(() => {
            setShowPasswordModal(false);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordSuccess(false);
            setPasswordStep("form");
            setOtpCode(["", "", "", "", "", ""]);
        }, 2000);
    };

    const resetPasswordModal = () => {
        setShowPasswordModal(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
        setPasswordSuccess(false);
        setPasswordLoading(false);
        setPasswordStep("form");
        setOtpCode(["", "", "", "", "", ""]);
    };

    return (
        <div className='space-y-6 max-w-2xl'>
            {/* Security Section */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <LockIcon />
                    Security
                </h3>
                <div className='space-y-4'>
                    {/* Password Change */}
                    <div className='flex items-center justify-between p-4 bg-surface-alt rounded-xl'>
                        <div className='flex items-center gap-3'>
                            <div className='p-2 bg-purple-500/20 rounded-lg text-purple-400'>
                                <LockIcon />
                            </div>
                            <div>
                                <p className='font-medium'>Password</p>
                                <p className='text-sm text-text-secondary'>
                                    Last changed 30 days ago
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowPasswordModal(true)}
                            className='px-4 py-2 border border-border rounded-xl text-sm hover:border-purple-500/50 hover:bg-purple-500/10 transition-all'
                        >
                            Change Password
                        </button>
                    </div>

                    {/* 2FA - Always Enabled */}
                    <div className='p-4 bg-surface-alt rounded-xl border border-green-500/20'>
                        <div className='flex items-center justify-between mb-3'>
                            <div className='flex items-center gap-3'>
                                <div className='p-2 bg-green-500/20 rounded-lg text-green-400'>
                                    <ShieldIcon />
                                </div>
                                <div>
                                    <p className='font-medium'>
                                        Two-Factor Authentication (2FA)
                                    </p>
                                    <p className='text-sm text-text-secondary'>
                                        Extra security layer via email OTP
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-2 px-3 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-medium'>
                                <CheckIcon />
                                <span>Enabled</span>
                            </div>
                        </div>
                        <div className='p-3 bg-background rounded-lg'>
                            <div className='flex items-center gap-2 text-sm'>
                                <EmailIcon />
                                <span className='text-text-secondary'>
                                    Verification codes sent to:
                                </span>
                                <span className='font-medium'>
                                    {user.email}
                                </span>
                            </div>
                        </div>
                        <p className='text-xs text-text-secondary mt-3'>
                            🔒 2FA is enabled by default for all accounts and
                            cannot be disabled. This ensures maximum security
                            for your financial data.
                        </p>
                    </div>
                </div>
            </div>

            {/* Preferences Section */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <PaletteIcon />
                    Preferences
                </h3>
                <div className='space-y-4'>
                    {/* Theme Selection */}
                    <div className='p-4 bg-surface-alt rounded-xl'>
                        <div className='flex items-center gap-3 mb-4'>
                            <div className='p-2 bg-purple-500/20 rounded-lg text-purple-400'>
                                <PaletteIcon />
                            </div>
                            <div>
                                <p className='font-medium'>Appearance</p>
                                <p className='text-sm text-text-secondary'>
                                    Choose your preferred theme
                                </p>
                            </div>
                        </div>
                        {prefSaving && (
                            <p className='text-xs text-purple-400 mb-2'>
                                Saving preferences...
                            </p>
                        )}
                        <div className='grid grid-cols-2 gap-3'>
                            <button
                                onClick={() => handleThemeChange("light")}
                                className={`p-4 rounded-xl border-2 transition-all ${
                                    theme === "light"
                                        ? "border-purple-500 bg-purple-500/10"
                                        : "border-border hover:border-purple-500/50"
                                }`}
                            >
                                <div className='w-full h-16 bg-white rounded-lg mb-3 flex items-center justify-center border border-gray-200'>
                                    <div className='w-8 h-8 rounded-full bg-gray-200'></div>
                                </div>
                                <div className='flex items-center justify-between'>
                                    <span className='font-medium text-sm'>
                                        Light
                                    </span>
                                    {theme === "light" && (
                                        <span className='text-purple-400'>
                                            <CheckIcon />
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => handleThemeChange("dark")}
                                className={`p-4 rounded-xl border-2 transition-all ${
                                    theme === "dark"
                                        ? "border-purple-500 bg-purple-500/10"
                                        : "border-border hover:border-purple-500/50"
                                }`}
                            >
                                <div className='w-full h-16 bg-gray-900 rounded-lg mb-3 flex items-center justify-center border border-gray-700'>
                                    <div className='w-8 h-8 rounded-full bg-gray-700'></div>
                                </div>
                                <div className='flex items-center justify-between'>
                                    <span className='font-medium text-sm'>
                                        Dark
                                    </span>
                                    {theme === "dark" && (
                                        <span className='text-purple-400'>
                                            <CheckIcon />
                                        </span>
                                    )}
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Change Modal */}
            {showPasswordModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={resetPasswordModal}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                        {/* ── Step 1: Password Form ── */}
                        {passwordStep === "form" && (
                            <>
                                <h3 className='text-xl font-bold mb-2'>
                                    Change Password
                                </h3>
                                <p className='text-sm text-text-secondary mb-6'>
                                    Enter your current password and choose a new
                                    secure password. We&apos;ll send a
                                    verification code to confirm.
                                </p>

                                <form
                                    onSubmit={handlePasswordSendOtp}
                                    className='space-y-4'
                                >
                                    {/* Current Password */}
                                    <div>
                                        <label className='block text-sm text-text-secondary mb-2'>
                                            Current Password
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type={
                                                    showCurrentPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                value={currentPassword}
                                                onChange={(e) =>
                                                    setCurrentPassword(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder='Enter current password'
                                                required
                                                className='w-full px-4 py-3 pr-12 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none transition-colors'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    setShowCurrentPassword(
                                                        !showCurrentPassword,
                                                    )
                                                }
                                                className='absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text'
                                            >
                                                {showCurrentPassword ? (
                                                    <EyeOffIcon />
                                                ) : (
                                                    <EyeIcon />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* New Password */}
                                    <div>
                                        <label className='block text-sm text-text-secondary mb-2'>
                                            New Password
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type={
                                                    showNewPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                value={newPassword}
                                                onChange={(e) =>
                                                    setNewPassword(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder='Enter new password'
                                                required
                                                className='w-full px-4 py-3 pr-12 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none transition-colors'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    setShowNewPassword(
                                                        !showNewPassword,
                                                    )
                                                }
                                                className='absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text'
                                            >
                                                {showNewPassword ? (
                                                    <EyeOffIcon />
                                                ) : (
                                                    <EyeIcon />
                                                )}
                                            </button>
                                        </div>
                                        <p className='text-xs text-text-secondary mt-1'>
                                            Min 8 chars with uppercase,
                                            lowercase, number &amp; special
                                            character
                                        </p>
                                    </div>

                                    {/* Confirm Password */}
                                    <div>
                                        <label className='block text-sm text-text-secondary mb-2'>
                                            Confirm New Password
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type={
                                                    showConfirmPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                value={confirmPassword}
                                                onChange={(e) =>
                                                    setConfirmPassword(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder='Confirm new password'
                                                required
                                                className='w-full px-4 py-3 pr-12 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none transition-colors'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword,
                                                    )
                                                }
                                                className='absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text'
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOffIcon />
                                                ) : (
                                                    <EyeIcon />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Error */}
                                    {passwordError && (
                                        <div className='p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400'>
                                            {passwordError}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className='flex gap-3 pt-2'>
                                        <button
                                            type='button'
                                            onClick={resetPasswordModal}
                                            className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type='submit'
                                            disabled={passwordLoading}
                                            className='flex-1 px-4 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50'
                                        >
                                            {passwordLoading
                                                ? "Sending Code..."
                                                : "Continue"}
                                        </button>
                                    </div>
                                </form>

                                <p className='text-xs text-text-secondary mt-4 p-3 bg-surface-alt rounded-lg'>
                                    🔐 A verification code will be sent to your
                                    email ({user.email}) to confirm this change.
                                </p>
                            </>
                        )}

                        {/* ── Step 2: OTP Verification ── */}
                        {passwordStep === "otp" && (
                            <>
                                <div className='flex items-center gap-3 mb-2'>
                                    <button
                                        onClick={() => {
                                            setPasswordStep("form");
                                            setPasswordError("");
                                        }}
                                        className='p-1.5 rounded-lg hover:bg-surface-alt transition-colors text-text-secondary hover:text-text'
                                    >
                                        <svg
                                            className='w-5 h-5'
                                            fill='none'
                                            viewBox='0 0 24 24'
                                            stroke='currentColor'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M15 19l-7-7 7-7'
                                            />
                                        </svg>
                                    </button>
                                    <h3 className='text-xl font-bold'>
                                        Verify Your Identity
                                    </h3>
                                </div>
                                <p className='text-sm text-text-secondary mb-6'>
                                    We sent a 6-digit code to{" "}
                                    <span className='font-medium text-text'>
                                        {user.email?.replace(
                                            /(.{2})(.*)(@.*)/,
                                            "$1***$3",
                                        )}
                                    </span>
                                    . Enter it below to confirm the password
                                    change.
                                </p>

                                <form
                                    onSubmit={handlePasswordConfirmOtp}
                                    className='space-y-5'
                                >
                                    {/* OTP Input Boxes */}
                                    <div className='flex justify-center gap-3'>
                                        {otpCode.map((digit, i) => (
                                            <input
                                                key={i}
                                                ref={(el) =>
                                                    (otpInputRefs.current[i] =
                                                        el)
                                                }
                                                type='text'
                                                inputMode='numeric'
                                                maxLength={1}
                                                value={digit}
                                                onChange={(e) =>
                                                    handleOtpChange(
                                                        i,
                                                        e.target.value,
                                                    )
                                                }
                                                onKeyDown={(e) =>
                                                    handleOtpKeyDown(i, e)
                                                }
                                                onPaste={
                                                    i === 0
                                                        ? handleOtpPaste
                                                        : undefined
                                                }
                                                className='w-12 h-14 text-center text-xl font-bold bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none transition-all'
                                            />
                                        ))}
                                    </div>

                                    {/* Error */}
                                    {passwordError && (
                                        <div className='p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400'>
                                            {passwordError}
                                        </div>
                                    )}

                                    {/* Success */}
                                    {passwordSuccess && (
                                        <div className='p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-sm text-green-400 flex items-center gap-2'>
                                            <CheckIcon />
                                            Password changed successfully!
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className='flex gap-3'>
                                        <button
                                            type='button'
                                            onClick={resetPasswordModal}
                                            className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type='submit'
                                            disabled={
                                                passwordLoading ||
                                                passwordSuccess ||
                                                otpCode.join("").length !== 6
                                            }
                                            className='flex-1 px-4 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50'
                                        >
                                            {passwordLoading
                                                ? "Verifying..."
                                                : passwordSuccess
                                                  ? "Done!"
                                                  : "Change Password"}
                                        </button>
                                    </div>
                                </form>

                                {/* Resend */}
                                <div className='text-center mt-4'>
                                    {otpResendTimer > 0 ? (
                                        <p className='text-xs text-text-secondary'>
                                            Resend code in{" "}
                                            <span className='font-medium text-purple-400'>
                                                {otpResendTimer}s
                                            </span>
                                        </p>
                                    ) : (
                                        <button
                                            onClick={handleResendOtp}
                                            disabled={passwordLoading}
                                            className='text-sm text-purple-400 hover:text-purple-300 transition-colors disabled:opacity-50'
                                        >
                                            Resend verification code
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
