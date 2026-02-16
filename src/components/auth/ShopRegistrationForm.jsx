"use client";

import {useRef, useState, useCallback} from "react";
import Link from "next/link";
import Image from "next/image";
import {useRouter} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import api from "@/services/api";

gsap.registerPlugin(useGSAP);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/jpg"];

export default function ShopRegistrationForm() {
    const {t} = useLang();
    const router = useRouter();
    const containerRef = useRef(null);

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Page 1: Shop Information
    const [shopInfo, setShopInfo] = useState({
        shopName: "",
        shopEmail: "",
        shopPassword: "",
        confirmPassword: "",
        shopPhone: "",
        shopType: "",
        shopTypeOther: "",
        shopAddress: "",
    });

    // Page 2: Owner & Documents
    const [ownerDocs, setOwnerDocs] = useState({
        ownerUsername: "",
        tinNumber: "",
        tradeLicenseNo: "",
    });
    const [tinCertImage, setTinCertImage] = useState(null);
    const [tinCertPreview, setTinCertPreview] = useState(null);
    const [tradeLicenseImage, setTradeLicenseImage] = useState(null);
    const [tradeLicensePreview, setTradeLicensePreview] = useState(null);

    const totalSteps = 2;

    const shopCategories = [
        {value: "grocery", label: t("auth.categoryGrocery") || "Grocery"},
        {value: "pharmacy", label: t("auth.categoryPharmacy") || "Pharmacy"},
        {
            value: "electronics",
            label: t("auth.categoryElectronics") || "Electronics",
        },
        {value: "hardware", label: t("auth.categoryHardware") || "Hardware"},
        {value: "clothing", label: t("auth.categoryClothing") || "Clothing"},
        {
            value: "vegetables",
            label: t("auth.categoryVegetables") || "Vegetables",
        },
        {
            value: "restaurant",
            label: t("auth.categoryRestaurant") || "Restaurant",
        },
        {value: "other", label: t("auth.categoryOther") || "Other"},
    ];

    // GSAP animation on step change
    useGSAP(
        () => {
            gsap.set(".register-element", {opacity: 0, y: 20});
            gsap.to(".register-element", {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.06,
                ease: "power3.out",
            });
        },
        {scope: containerRef, dependencies: [step]},
    );

    // --- Handlers ---
    const handleShopInfoChange = (e) => {
        const {name, value} = e.target;
        setShopInfo((prev) => ({...prev, [name]: value}));
        setError("");
    };

    const handleOwnerDocsChange = (e) => {
        const {name, value} = e.target;
        setOwnerDocs((prev) => ({...prev, [name]: value}));
        setError("");
    };

    const handleImageUpload = useCallback(
        (type) => (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                setError(
                    t("auth.errorImageType") ||
                        "Only JPG/PNG images are allowed",
                );
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                setError(
                    t("auth.errorImageSize") || "Image must be less than 5MB",
                );
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                if (type === "tin") {
                    setTinCertImage(file);
                    setTinCertPreview(reader.result);
                } else {
                    setTradeLicenseImage(file);
                    setTradeLicensePreview(reader.result);
                }
            };
            reader.readAsDataURL(file);
            setError("");
        },
        [t],
    );

    const removeImage = (type) => {
        if (type === "tin") {
            setTinCertImage(null);
            setTinCertPreview(null);
        } else {
            setTradeLicenseImage(null);
            setTradeLicensePreview(null);
        }
    };

    // --- Validation ---
    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const isValidPhone = (phone) => {
        const digitsOnly = phone.replace(/[^0-9]/g, "");
        return digitsOnly.length >= 11 && /^[0-9+\-\s()]+$/.test(phone);
    };

    const isValidTIN = (tin) => /^[0-9]+$/.test(tin) && tin.length >= 12;

    const isValidPassword = (password) => {
        return (
            password.length >= 8 &&
            /[A-Z]/.test(password) &&
            /[0-9]/.test(password) &&
            /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
        );
    };

    const validateStep = () => {
        if (step === 1) {
            const {
                shopName,
                shopEmail,
                shopPassword,
                confirmPassword,
                shopPhone,
                shopType,
                shopTypeOther,
                shopAddress,
            } = shopInfo;

            if (
                !shopName ||
                !shopEmail ||
                !shopPassword ||
                !confirmPassword ||
                !shopPhone ||
                !shopType ||
                !shopAddress
            ) {
                setError(t("auth.errorRequired"));
                return false;
            }
            if (shopName.length < 3) {
                setError(
                    t("auth.errorShopNameMin") ||
                        "Shop name must be at least 3 characters",
                );
                return false;
            }
            if (!isValidEmail(shopEmail)) {
                setError(t("auth.errorInvalidEmail"));
                return false;
            }
            if (!isValidPassword(shopPassword)) {
                setError(
                    t("auth.errorPasswordWeak") ||
                        "Password must be 8+ chars with uppercase, number, and special character",
                );
                return false;
            }
            if (shopPassword !== confirmPassword) {
                setError(t("auth.errorPasswordMatch"));
                return false;
            }
            if (!isValidPhone(shopPhone)) {
                setError(t("auth.errorInvalidPhone"));
                return false;
            }
            if (shopType === "other" && !shopTypeOther) {
                setError(t("auth.errorRequired"));
                return false;
            }
            if (shopAddress.length < 10) {
                setError(
                    t("auth.errorShopAddressMin") ||
                        "Shop address must be at least 10 characters",
                );
                return false;
            }
        } else if (step === 2) {
            const {ownerUsername, tinNumber, tradeLicenseNo} = ownerDocs;

            if (!ownerUsername || !tinNumber || !tradeLicenseNo) {
                setError(t("auth.errorRequired"));
                return false;
            }
            if (!isValidTIN(tinNumber)) {
                setError(
                    t("auth.errorInvalidTIN") ||
                        "TIN must be at least 12 digits",
                );
                return false;
            }
            if (!tinCertImage) {
                setError(
                    t("auth.errorTinCertRequired") ||
                        "TIN certificate image is required",
                );
                return false;
            }
            if (!tradeLicenseImage) {
                setError(
                    t("auth.errorTradeLicenseImageRequired") ||
                        "Trade license image is required",
                );
                return false;
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep()) {
            setStep(step + 1);
            setError("");
        }
    };

    const handleBack = () => {
        setStep(step - 1);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep()) return;

        setIsLoading(true);
        setError("");

        try {
            const formData = new FormData();

            // Shop info
            Object.entries(shopInfo).forEach(([key, value]) => {
                formData.append(key, value);
            });

            // Owner & documents
            formData.append("ownerUsername", ownerDocs.ownerUsername);
            formData.append("tinNumber", ownerDocs.tinNumber);
            formData.append("tradeLicenseNo", ownerDocs.tradeLicenseNo);
            if (tinCertImage) formData.append("tinCertificate", tinCertImage);
            if (tradeLicenseImage)
                formData.append("tradeLicense", tradeLicenseImage);

            formData.append("role", "shop");

            const {data, error: apiError} = await api.post(
                "/auth/register/shop",
                formData,
            );

            if (apiError) {
                setError(
                    apiError ||
                        t("auth.errorRegistration") ||
                        "Registration failed",
                );
                return;
            }

            // Redirect to email verification
            router.push(
                "/auth/verify-otp?email=" +
                    encodeURIComponent(shopInfo.shopEmail) +
                    "&type=shop",
            );
        } catch (err) {
            setError(
                t("auth.errorNetwork") || "Network error. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    // --- Image Upload Component ---
    const renderImageUpload = (type, label, preview, image) => (
        <div className='register-element'>
            <label className='block text-sm font-medium mb-2'>
                {label} <span className='text-red-500'>*</span>
            </label>
            {preview ? (
                <div className='relative rounded-xl border border-border overflow-hidden bg-surface'>
                    <Image
                        src={preview}
                        alt={label}
                        width={400}
                        height={250}
                        className='w-full h-48 object-cover'
                    />
                    <button
                        type='button'
                        onClick={() => removeImage(type)}
                        className='absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors'
                    >
                        ✕
                    </button>
                    <div className='p-2 text-center text-xs text-text-secondary'>
                        {image?.name}
                    </div>
                </div>
            ) : (
                <label className='flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-blue-500 hover:bg-blue-500/5 transition-all'>
                    <svg
                        className='w-10 h-10 text-text-secondary mb-3'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={1.5}
                            d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                        />
                    </svg>
                    <span className='text-sm font-medium text-text-secondary'>
                        {t("auth.uploadImage") || "Upload Image"}
                    </span>
                    <span className='text-xs text-text-secondary mt-1'>
                        JPG/PNG, max 5MB
                    </span>
                    <input
                        type='file'
                        accept='image/jpeg,image/png,image/jpg'
                        onChange={handleImageUpload(type)}
                        className='hidden'
                    />
                </label>
            )}
        </div>
    );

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
                                id='register-dots'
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
                            fill='url(#register-dots)'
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
                        {t("auth.registerShopTitle") || "Register Your Shop"}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.registerShopText") ||
                            "Digitize your khata and manage your business with Sohojogi"}
                    </p>

                    {/* Benefits */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>📝</span>
                            <span>
                                {t("auth.shopBenefit1") ||
                                    "Digital khata management"}
                            </span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>✅</span>
                            <span>
                                {t("auth.shopBenefit2") ||
                                    "Verify customer credit scores"}
                            </span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>📈</span>
                            <span>
                                {t("auth.shopBenefit3") ||
                                    "Grow your business digitally"}
                            </span>
                        </div>
                    </div>

                    {/* Prerequisite Notice */}
                    <div className='mt-8 p-4 bg-yellow-500/20 backdrop-blur-sm rounded-xl border border-yellow-400/30'>
                        <p className='text-sm text-yellow-100 flex items-center gap-2'>
                            <span className='text-lg'>⚠️</span>
                            {t("auth.shopPrerequisite") ||
                                "The shop owner must have a verified user account before registering a shop."}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className='flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg overflow-y-auto'>
                {/* Mobile Logo */}
                <div className='register-element lg:hidden mb-6'>
                    <Logo />
                </div>

                <div className='w-full max-w-md'>
                    {/* Back Link */}
                    <Link
                        href='/auth?type=register'
                        className='register-element inline-flex items-center gap-2 text-text-secondary hover:text-text mb-4 transition-colors'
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
                        {t("auth.backToOptions") || "Back to options"}
                    </Link>

                    {/* Role Indicator & Progress */}
                    <div className='register-element flex items-center justify-between mb-6'>
                        <div className='flex items-center gap-3'>
                            <div className='w-12 h-12 rounded-xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xl shadow-lg'>
                                🏪
                            </div>
                            <div>
                                <p className='text-sm text-text-secondary'>
                                    {t("auth.registerAs") || "Register as"}
                                </p>
                                <p
                                    className='font-bold'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.roleShop") || "Shop"}
                                </p>
                            </div>
                        </div>
                        <div className='text-right'>
                            <p className='text-sm text-text-secondary'>
                                {t("auth.step") || "Step"}
                            </p>
                            <p className='font-bold'>
                                {step} / {totalSteps}
                            </p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className='register-element w-full h-2 bg-border rounded-full mb-8 overflow-hidden'>
                        <div
                            className='h-full bg-linear-to-r from-blue-600 to-cyan-600 transition-all duration-500'
                            style={{width: `${(step / totalSteps) * 100}%`}}
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className='register-element mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm'>
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* ===== STEP 1: SHOP INFORMATION ===== */}
                        {step === 1 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.shopInfo") || "Shop Information"}
                                </h2>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopName") || "Shop Name"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='shopName'
                                        value={shopInfo.shopName}
                                        onChange={handleShopInfoChange}
                                        placeholder={
                                            t("auth.shopNamePlaceholder") ||
                                            "Enter shop name"
                                        }
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopEmail") || "Shop Email"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='email'
                                        name='shopEmail'
                                        value={shopInfo.shopEmail}
                                        onChange={handleShopInfoChange}
                                        placeholder={
                                            t("auth.shopEmailPlaceholder") ||
                                            "Enter shop email"
                                        }
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                </div>

                                <div className='register-element grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.shopPassword") ||
                                                "Password"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name='shopPassword'
                                                value={shopInfo.shopPassword}
                                                onChange={handleShopInfoChange}
                                                placeholder='••••••••'
                                                className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-12'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    setShowPassword(
                                                        !showPassword,
                                                    )
                                                }
                                                className='absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text transition-colors'
                                            >
                                                {showPassword ? "🙈" : "👁️"}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.confirmPassword") ||
                                                "Confirm"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='password'
                                            name='confirmPassword'
                                            value={shopInfo.confirmPassword}
                                            onChange={handleShopInfoChange}
                                            placeholder='••••••••'
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                </div>
                                <p className='register-element text-xs text-text-secondary -mt-2'>
                                    {t("auth.passwordHint") ||
                                        "Min 8 chars, 1 uppercase, 1 number, 1 special character"}
                                </p>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopPhone") || "Shop Phone"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='tel'
                                        name='shopPhone'
                                        value={shopInfo.shopPhone}
                                        onChange={handleShopInfoChange}
                                        placeholder='+880 1XXX-XXXXXX'
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopCategory") || "Shop Type"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <select
                                        name='shopType'
                                        value={shopInfo.shopType}
                                        onChange={handleShopInfoChange}
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    >
                                        <option value=''>
                                            {t("auth.selectCategory") ||
                                                "Select Category"}
                                        </option>
                                        {shopCategories.map((cat) => (
                                            <option
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {shopInfo.shopType === "other" && (
                                    <div className='register-element'>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.shopTypeOther") ||
                                                "Specify Shop Type"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='text'
                                            name='shopTypeOther'
                                            value={shopInfo.shopTypeOther}
                                            onChange={handleShopInfoChange}
                                            placeholder={
                                                t(
                                                    "auth.shopTypeOtherPlaceholder",
                                                ) || "Enter your shop type"
                                            }
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                )}

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopAddress") ||
                                            "Shop Address"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <textarea
                                        name='shopAddress'
                                        value={shopInfo.shopAddress}
                                        onChange={handleShopInfoChange}
                                        placeholder={
                                            t("auth.shopAddressPlaceholder") ||
                                            "Enter full shop address"
                                        }
                                        rows={3}
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none'
                                    />
                                </div>
                            </div>
                        )}

                        {/* ===== STEP 2: OWNER & DOCUMENTS ===== */}
                        {step === 2 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.ownerAndDocuments") ||
                                        "Owner & Documents"}
                                </h2>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.ownerUsername") ||
                                            "Owner Username"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='ownerUsername'
                                        value={ownerDocs.ownerUsername}
                                        onChange={handleOwnerDocsChange}
                                        placeholder={
                                            t(
                                                "auth.ownerUsernamePlaceholder",
                                            ) ||
                                            "Enter verified user account username"
                                        }
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                    <p className='text-xs text-text-secondary mt-1 flex items-center gap-1'>
                                        <span>⚠️</span>
                                        {t("auth.ownerUsernameHint") ||
                                            "Must be an existing verified user account"}
                                    </p>
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.tinNumber") || "TIN Number"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='tinNumber'
                                        value={ownerDocs.tinNumber}
                                        onChange={handleOwnerDocsChange}
                                        placeholder={
                                            t("auth.tinNumberPlaceholder") ||
                                            "Enter 12-digit TIN number"
                                        }
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.tradeLicense") ||
                                            "Trade License No."}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='tradeLicenseNo'
                                        value={ownerDocs.tradeLicenseNo}
                                        onChange={handleOwnerDocsChange}
                                        placeholder={
                                            t("auth.tradeLicensePlaceholder") ||
                                            "Enter trade license number"
                                        }
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    />
                                </div>

                                {/* TIN Certificate Upload */}
                                {renderImageUpload(
                                    "tin",
                                    t("auth.tinCertificate") ||
                                        "TIN Certificate",
                                    tinCertPreview,
                                    tinCertImage,
                                )}

                                {/* Trade License Upload */}
                                {renderImageUpload(
                                    "tradeLicense",
                                    t("auth.tradeLicenseImage") ||
                                        "Trade License",
                                    tradeLicensePreview,
                                    tradeLicenseImage,
                                )}
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className='register-element flex gap-4 mt-8'>
                            {step > 1 && (
                                <button
                                    type='button'
                                    onClick={handleBack}
                                    className='flex-1 py-4 bg-surface border border-border text-text font-semibold rounded-xl hover:bg-surface-alt transition-colors'
                                >
                                    {t("auth.back") || "Back"}
                                </button>
                            )}

                            {step < totalSteps ? (
                                <button
                                    type='button'
                                    onClick={handleNext}
                                    className='flex-1 py-4 bg-linear-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                                >
                                    {t("auth.next") || "Next"}
                                </button>
                            ) : (
                                <button
                                    type='submit'
                                    disabled={isLoading}
                                    className='flex-1 py-4 bg-linear-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0'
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
                                            {t("auth.submitting") ||
                                                "Submitting..."}
                                        </span>
                                    ) : (
                                        t("auth.submit") || "Submit"
                                    )}
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Login Link */}
                    <p className='register-element text-center mt-8 text-text-secondary'>
                        {t("auth.haveAccount") || "Already have an account?"}{" "}
                        <Link
                            href='/auth/login'
                            className='text-blue-500 font-semibold hover:underline'
                        >
                            {t("auth.signIn") || "Sign In"}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
