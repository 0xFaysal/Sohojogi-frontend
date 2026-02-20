"use client";

import {useState, useEffect} from "react";
import {useUserStore} from "@/store/userStore";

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

const LanguageIcon = () => (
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
            d='M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129'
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
        changePassword,
        updatePreferences,
        preferences,
        fetchPreferences,
        deactivateAccount,
        requestAccountDeletion,
        confirmAccountDeletion,
    } = useUserStore();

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

    // Preferences
    const [theme, setTheme] = useState(preferences?.theme || "dark");
    const [language, setLanguage] = useState(preferences?.language || "en");
    const [prefSaving, setPrefSaving] = useState(false);

    // Danger zone
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    const [deleteReason, setDeleteReason] = useState("");
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    useEffect(() => {
        if (preferences) {
            setTheme(preferences.theme || "dark");
            setLanguage(preferences.language || "en");
        }
    }, [preferences]);

    const handleThemeChange = async (newTheme) => {
        setTheme(newTheme);
        setPrefSaving(true);
        await updatePreferences({theme: newTheme});
        setPrefSaving(false);
    };

    const handleLanguageChange = async (newLang) => {
        setLanguage(newLang);
        setPrefSaving(true);
        await updatePreferences({language: newLang});
        setPrefSaving(false);
    };

    const handlePasswordChange = async (e) => {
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
        const result = await changePassword(currentPassword, newPassword);
        setPasswordLoading(false);

        if (result?.error) {
            setPasswordError(result.error);
            return;
        }

        setPasswordSuccess(true);
        setTimeout(() => {
            setShowPasswordModal(false);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordSuccess(false);
        }, 2000);
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirmText !== "DELETE MY ACCOUNT") {
            setDeleteError("Please type 'DELETE MY ACCOUNT' to confirm");
            return;
        }
        if (!deletePassword) {
            setDeleteError("Password is required to delete your account");
            return;
        }
        setDeleteLoading(true);
        setDeleteError("");
        const result = await requestAccountDeletion(
            deletePassword,
            deleteReason,
            deleteConfirmText,
        );
        setDeleteLoading(false);
        if (result?.error) {
            setDeleteError(result.error);
        } else {
            // Redirect or show success
            window.location.href = "/auth/login";
        }
    };

    const languages = [
        {code: "en", name: "English", native: "English"},
        {code: "bn", name: "Bengali", native: "বাংলা"},
    ];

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

                    {/* Language Selection */}
                    <div className='p-4 bg-surface-alt rounded-xl'>
                        <div className='flex items-center gap-3 mb-4'>
                            <div className='p-2 bg-blue-500/20 rounded-lg text-blue-400'>
                                <LanguageIcon />
                            </div>
                            <div>
                                <p className='font-medium'>Language</p>
                                <p className='text-sm text-text-secondary'>
                                    Select your preferred language
                                </p>
                            </div>
                        </div>
                        <div className='space-y-2'>
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() =>
                                        handleLanguageChange(lang.code)
                                    }
                                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                                        language === lang.code
                                            ? "border-purple-500 bg-purple-500/10"
                                            : "border-border hover:border-purple-500/50"
                                    }`}
                                >
                                    <div className='flex items-center gap-3'>
                                        <span className='text-lg'>
                                            {lang.code === "en" ? "🇬🇧" : "🇧🇩"}
                                        </span>
                                        <div className='text-left'>
                                            <p className='font-medium text-sm'>
                                                {lang.name}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {lang.native}
                                            </p>
                                        </div>
                                    </div>
                                    {language === lang.code && (
                                        <span className='text-purple-400'>
                                            <CheckIcon />
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Account Info Notice */}
            <div className='dash-element p-4 bg-blue-500/10 rounded-xl border border-blue-500/20'>
                <div className='flex gap-3'>
                    <div className='p-2 bg-blue-500/20 rounded-lg text-blue-400 h-fit'>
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
                                d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                            />
                        </svg>
                    </div>
                    <div>
                        <p className='font-medium text-blue-400'>
                            Need to update your personal information?
                        </p>
                        <p className='text-sm text-text-secondary mt-1'>
                            Personal details like name, email, phone, and NID
                            cannot be changed from settings for security
                            reasons. Please contact our support team with valid
                            documentation to request changes.
                        </p>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-red-500/30'>
                <h3 className='font-semibold text-red-400 mb-4'>Danger Zone</h3>
                <p className='text-sm text-text-secondary mb-4'>
                    Once you delete your account, there is no going back. All
                    your data, transaction history, and credit score will be
                    permanently removed. Please be certain.
                </p>
                <button
                    onClick={() => setShowDeleteModal(true)}
                    className='px-4 py-2 border border-red-500/50 text-red-400 rounded-xl text-sm hover:bg-red-500/10 transition-all'
                >
                    Delete Account
                </button>
            </div>

            {/* Delete Account Modal */}
            {showDeleteModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => setShowDeleteModal(false)}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101 max-h-[90vh] overflow-y-auto'>
                        <h3 className='text-xl font-bold text-red-400 mb-2'>
                            Delete Account
                        </h3>
                        <p className='text-sm text-text-secondary mb-4'>
                            This action is irreversible. All your data,
                            transactions, credit score, and history will be
                            permanently deleted.
                        </p>
                        <div className='space-y-4'>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Current Password{" "}
                                    <span className='text-red-400'>*</span>
                                </label>
                                <input
                                    type='password'
                                    value={deletePassword}
                                    onChange={(e) =>
                                        setDeletePassword(e.target.value)
                                    }
                                    placeholder='Enter your current password'
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none transition-colors'
                                />
                            </div>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Reason (optional)
                                </label>
                                <textarea
                                    value={deleteReason}
                                    onChange={(e) =>
                                        setDeleteReason(e.target.value)
                                    }
                                    placeholder='Why are you deleting your account?'
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none resize-none h-20 transition-colors'
                                />
                            </div>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Type <strong>DELETE MY ACCOUNT</strong> to
                                    confirm
                                </label>
                                <input
                                    type='text'
                                    value={deleteConfirmText}
                                    onChange={(e) =>
                                        setDeleteConfirmText(e.target.value)
                                    }
                                    placeholder='DELETE MY ACCOUNT'
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none transition-colors'
                                />
                            </div>
                        </div>
                        {deleteError && (
                            <div className='mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400'>
                                {deleteError}
                            </div>
                        )}
                        <div className='flex gap-3 mt-4'>
                            <button
                                type='button'
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteConfirmText("");
                                    setDeletePassword("");
                                    setDeleteReason("");
                                    setDeleteError("");
                                }}
                                className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={
                                    deleteLoading ||
                                    deleteConfirmText !== "DELETE MY ACCOUNT" ||
                                    !deletePassword
                                }
                                className='flex-1 px-4 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-all disabled:opacity-50'
                            >
                                {deleteLoading
                                    ? "Deleting..."
                                    : "Permanently Delete"}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Password Change Modal */}
            {showPasswordModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => setShowPasswordModal(false)}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                        <h3 className='text-xl font-bold mb-2'>
                            Change Password
                        </h3>
                        <p className='text-sm text-text-secondary mb-6'>
                            Enter your current password and choose a new secure
                            password.
                        </p>

                        <form
                            onSubmit={handlePasswordChange}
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
                                            setCurrentPassword(e.target.value)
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
                                            setNewPassword(e.target.value)
                                        }
                                        placeholder='Enter new password'
                                        required
                                        className='w-full px-4 py-3 pr-12 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none transition-colors'
                                    />
                                    <button
                                        type='button'
                                        onClick={() =>
                                            setShowNewPassword(!showNewPassword)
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
                                    Minimum 8 characters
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
                                            setConfirmPassword(e.target.value)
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

                            {/* Error Message */}
                            {passwordError && (
                                <div className='p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400'>
                                    {passwordError}
                                </div>
                            )}

                            {/* Success Message */}
                            {passwordSuccess && (
                                <div className='p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-sm text-green-400 flex items-center gap-2'>
                                    <CheckIcon />
                                    Password changed successfully!
                                </div>
                            )}

                            {/* Form Actions */}
                            <div className='flex gap-3 pt-2'>
                                <button
                                    type='button'
                                    onClick={() => setShowPasswordModal(false)}
                                    className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                                >
                                    Cancel
                                </button>
                                <button
                                    type='submit'
                                    disabled={
                                        passwordSuccess || passwordLoading
                                    }
                                    className='flex-1 px-4 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50'
                                >
                                    {passwordLoading
                                        ? "Updating..."
                                        : passwordSuccess
                                          ? "Done!"
                                          : "Update Password"}
                                </button>
                            </div>
                        </form>

                        {/* 2FA Notice */}
                        <p className='text-xs text-text-secondary mt-4 p-3 bg-surface-alt rounded-lg'>
                            🔐 A verification code will be sent to your email (
                            {user.email}) to confirm this change.
                        </p>
                    </div>
                </>
            )}
        </div>
    );
}
