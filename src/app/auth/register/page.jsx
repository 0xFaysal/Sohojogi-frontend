"use client";

import { useRef, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";
import { Logo } from "@/components/common/Logo";

gsap.registerPlugin(useGSAP);

function RegisterForm() {
    const { t } = useLang();
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef(null);
    
    const initialRole = useMemo(() => {
        const roleParam = searchParams.get("role");
        if (roleParam && ["user", "shop"].includes(roleParam)) {
            return roleParam;
        }
        return "user";
    }, [searchParams]);
    
    const [role] = useState(initialRole);
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // User form data
    const [userData, setUserData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        nid: "",
        tinNumber: "",
        dateOfBirth: "",
        address: "",
        agreeTerms: false,
    });

    // Shop form data
    const [shopData, setShopData] = useState({
        ownerName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        shopName: "",
        shopCategory: "",
        shopAddress: "",
        tradeLicense: "",
        nid: "",
        tinNumber: "",
        agreeTerms: false,
    });

    useGSAP(() => {
        gsap.set(".register-element", {
            opacity: 0,
            y: 20,
        });

        gsap.to(".register-element", {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
        });
    }, { scope: containerRef, dependencies: [step] });

    const handleUserChange = (e) => {
        const { name, value, type, checked } = e.target;
        setUserData({
            ...userData,
            [name]: type === "checkbox" ? checked : value,
        });
        setError("");
    };

    const handleShopChange = (e) => {
        const { name, value, type, checked } = e.target;
        setShopData({
            ...shopData,
            [name]: type === "checkbox" ? checked : value,
        });
        setError("");
    };

    const validateStep = () => {
        if (role === "user") {
            if (step === 1) {
                if (!userData.firstName || !userData.lastName || !userData.email || !userData.phone) {
                    setError(t("auth.errorRequired"));
                    return false;
                }
            } else if (step === 2) {
                if (!userData.password || !userData.confirmPassword || !userData.nid || !userData.tinNumber) {
                    setError(t("auth.errorRequired"));
                    return false;
                }
                if (userData.password !== userData.confirmPassword) {
                    setError(t("auth.errorPasswordMatch"));
                    return false;
                }
                if (userData.password.length < 8) {
                    setError(t("auth.errorPasswordLength"));
                    return false;
                }
            }
        } else {
            if (step === 1) {
                if (!shopData.ownerName || !shopData.email || !shopData.phone || !shopData.nid || !shopData.tinNumber) {
                    setError(t("auth.errorRequired"));
                    return false;
                }
            } else if (step === 2) {
                if (!shopData.shopName || !shopData.shopCategory || !shopData.shopAddress || !shopData.tradeLicense) {
                    setError(t("auth.errorRequired"));
                    return false;
                }
            } else if (step === 3) {
                if (!shopData.password || !shopData.confirmPassword) {
                    setError(t("auth.errorRequired"));
                    return false;
                }
                if (shopData.password !== shopData.confirmPassword) {
                    setError(t("auth.errorPasswordMatch"));
                    return false;
                }
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep()) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        setStep(step - 1);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep()) return;

        const data = role === "user" ? userData : shopData;
        if (!data.agreeTerms) {
            setError(t("auth.errorTerms"));
            return;
        }

        setIsLoading(true);
        setError("");

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log("Register:", { role, data });
        setIsLoading(false);
        // router.push("/auth/verify-email");
    };

    const roleConfig = {
        user: {
            icon: "👤",
            title: t("auth.roleUser"),
            color: "from-purple-500 to-pink-500",
            gradient: "from-purple-600 to-pink-600",
            totalSteps: 3,
        },
        shop: {
            icon: "🏪",
            title: t("auth.roleShop"),
            color: "from-blue-500 to-cyan-500",
            gradient: "from-blue-600 to-cyan-600",
            totalSteps: 4,
        },
    };

    const currentRole = roleConfig[role];
    const totalSteps = currentRole.totalSteps;

    const shopCategories = [
        { value: "grocery", label: t("auth.categoryGrocery") },
        { value: "pharmacy", label: t("auth.categoryPharmacy") },
        { value: "electronics", label: t("auth.categoryElectronics") },
        { value: "clothing", label: t("auth.categoryClothing") },
        { value: "restaurant", label: t("auth.categoryRestaurant") },
        { value: "hardware", label: t("auth.categoryHardware") },
        { value: "other", label: t("auth.categoryOther") },
    ];

    return (
        <div 
            ref={containerRef}
            className="min-h-screen flex relative overflow-hidden"
        >
            {/* Left Side - Decorative */}
            <div className={`hidden lg:flex lg:w-1/2 relative bg-linear-to-br ${role === "user" ? "from-purple-600 via-purple-700 to-pink-600" : "from-blue-600 via-blue-700 to-cyan-600"} items-center justify-center p-12`}>
                {/* Pattern */}
                <div className="absolute inset-0 opacity-20">
                    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="register-dots" width="30" height="30" patternUnits="userSpaceOnUse">
                                <circle cx="15" cy="15" r="2" fill="white"/>
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#register-dots)"/>
                    </svg>
                </div>

                {/* Content */}
                <div className="relative z-10 text-white text-center max-w-lg">
                    <div className="mb-8 flex justify-center">
                        <Logo variant="white" />
                    </div>
                    <h2 className="text-4xl font-bold mb-6" style={{ fontFamily: "var(--font-logo)" }}>
                        {role === "user" ? t("auth.registerUserTitle") : t("auth.registerShopTitle")}
                    </h2>
                    <p className="text-xl text-white/80 mb-8">
                        {role === "user" ? t("auth.registerUserText") : t("auth.registerShopText")}
                    </p>

                    {/* Benefits */}
                    <div className="space-y-4 text-left">
                        {role === "user" ? (
                            <>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">📊</span>
                                    <span>{t("auth.userBenefit1")}</span>
                                </div>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">🏪</span>
                                    <span>{t("auth.userBenefit2")}</span>
                                </div>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">💰</span>
                                    <span>{t("auth.userBenefit3")}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">📝</span>
                                    <span>{t("auth.shopBenefit1")}</span>
                                </div>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">✅</span>
                                    <span>{t("auth.shopBenefit2")}</span>
                                </div>
                                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                    <span className="text-2xl">📈</span>
                                    <span>{t("auth.shopBenefit3")}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-12 bg-bg overflow-y-auto">
                {/* Mobile Logo */}
                <div className="register-element lg:hidden mb-6">
                    <Link href="/">
                        <Logo />
                    </Link>
                </div>

                <div className="w-full max-w-md">
                    {/* Back Link */}
                    <Link 
                        href="/auth?type=register"
                        className="register-element inline-flex items-center gap-2 text-text-secondary hover:text-text mb-4 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        {t("auth.backToOptions")}
                    </Link>

                    {/* Role Indicator & Progress */}
                    <div className="register-element flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${currentRole.color} flex items-center justify-center text-xl shadow-lg`}>
                                {currentRole.icon}
                            </div>
                            <div>
                                <p className="text-sm text-text-secondary">{t("auth.registerAs")}</p>
                                <p className="font-bold" style={{ fontFamily: "var(--font-logo)" }}>{currentRole.title}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-text-secondary">{t("auth.step")}</p>
                            <p className="font-bold">{step} / {totalSteps}</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="register-element w-full h-2 bg-border rounded-full mb-8 overflow-hidden">
                        <div 
                            className={`h-full bg-linear-to-r ${currentRole.gradient} transition-all duration-500`}
                            style={{ width: `${(step / totalSteps) * 100}%` }}
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="register-element mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* USER REGISTRATION STEPS */}
                        {role === "user" && (
                            <>
                                {/* Step 1: Personal Info */}
                                {step === 1 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.personalInfo")}
                                        </h2>
                                        
                                        <div className="register-element grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">{t("auth.firstName")}</label>
                                                <input
                                                    type="text"
                                                    name="firstName"
                                                    value={userData.firstName}
                                                    onChange={handleUserChange}
                                                    placeholder={t("auth.firstNamePlaceholder")}
                                                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">{t("auth.lastName")}</label>
                                                <input
                                                    type="text"
                                                    name="lastName"
                                                    value={userData.lastName}
                                                    onChange={handleUserChange}
                                                    placeholder={t("auth.lastNamePlaceholder")}
                                                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.email")}</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={userData.email}
                                                onChange={handleUserChange}
                                                placeholder={t("auth.emailPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.phone")}</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={userData.phone}
                                                onChange={handleUserChange}
                                                placeholder="+880 1XXX-XXXXXX"
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Security */}
                                {step === 2 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.securityInfo")}
                                        </h2>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.password")}</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    value={userData.password}
                                                    onChange={handleUserChange}
                                                    placeholder={t("auth.passwordPlaceholder")}
                                                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text transition-colors"
                                                >
                                                    {showPassword ? "🙈" : "👁️"}
                                                </button>
                                            </div>
                                            <p className="text-xs text-text-secondary mt-2">{t("auth.passwordHint")}</p>
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.confirmPassword")}</label>
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                value={userData.confirmPassword}
                                                onChange={handleUserChange}
                                                placeholder={t("auth.confirmPasswordPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.nid")} <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                name="nid"
                                                value={userData.nid}
                                                onChange={handleUserChange}
                                                placeholder={t("auth.nidPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.tinNumber")} <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                name="tinNumber"
                                                value={userData.tinNumber}
                                                onChange={handleUserChange}
                                                placeholder={t("auth.tinNumberPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Step 3: Confirmation */}
                                {step === 3 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.confirmDetails")}
                                        </h2>

                                        <div className="register-element p-6 bg-surface rounded-xl border border-border space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.name")}:</span>
                                                <span className="font-medium">{userData.firstName} {userData.lastName}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.email")}:</span>
                                                <span className="font-medium">{userData.email}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.phone")}:</span>
                                                <span className="font-medium">{userData.phone}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.nid")}:</span>
                                                <span className="font-medium">{userData.nid}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.tinNumber")}:</span>
                                                <span className="font-medium">{userData.tinNumber}</span>
                                            </div>
                                        </div>

                                        <div className="register-element">
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name="agreeTerms"
                                                    checked={userData.agreeTerms}
                                                    onChange={handleUserChange}
                                                    className="w-5 h-5 mt-0.5 rounded border-border text-purple-500 focus:ring-purple-500"
                                                />
                                                <span className="text-sm text-text-secondary">
                                                    {t("auth.agreeTerms")}{" "}
                                                    <Link href="/terms" className="text-purple-500 hover:underline">{t("auth.termsLink")}</Link>{" "}
                                                    {t("auth.and")}{" "}
                                                    <Link href="/privacy" className="text-purple-500 hover:underline">{t("auth.privacyLink")}</Link>
                                                </span>
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* SHOP REGISTRATION STEPS */}
                        {role === "shop" && (
                            <>
                                {/* Step 1: Owner Info */}
                                {step === 1 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.ownerInfo")}
                                        </h2>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.ownerName")}</label>
                                            <input
                                                type="text"
                                                name="ownerName"
                                                value={shopData.ownerName}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.ownerNamePlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.email")}</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={shopData.email}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.emailPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.phone")}</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={shopData.phone}
                                                onChange={handleShopChange}
                                                placeholder="+880 1XXX-XXXXXX"
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.nid")} <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                name="nid"
                                                value={shopData.nid}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.nidPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.tinNumber")} <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                name="tinNumber"
                                                value={shopData.tinNumber}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.tinNumberPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Shop Info */}
                                {step === 2 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.shopInfo")}
                                        </h2>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.shopName")}</label>
                                            <input
                                                type="text"
                                                name="shopName"
                                                value={shopData.shopName}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.shopNamePlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.shopCategory")}</label>
                                            <select
                                                name="shopCategory"
                                                value={shopData.shopCategory}
                                                onChange={handleShopChange}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            >
                                                <option value="">{t("auth.selectCategory")}</option>
                                                {shopCategories.map((cat) => (
                                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.shopAddress")}</label>
                                            <textarea
                                                name="shopAddress"
                                                value={shopData.shopAddress}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.shopAddressPlaceholder")}
                                                rows={3}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                            />
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">
                                                {t("auth.tradeLicense")} <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="tradeLicense"
                                                value={shopData.tradeLicense}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.tradeLicensePlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Step 3: Security */}
                                {step === 3 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.securityInfo")}
                                        </h2>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.password")}</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    value={shopData.password}
                                                    onChange={handleShopChange}
                                                    placeholder={t("auth.passwordPlaceholder")}
                                                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-12"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text transition-colors"
                                                >
                                                    {showPassword ? "🙈" : "👁️"}
                                                </button>
                                            </div>
                                            <p className="text-xs text-text-secondary mt-2">{t("auth.passwordHint")}</p>
                                        </div>

                                        <div className="register-element">
                                            <label className="block text-sm font-medium mb-2">{t("auth.confirmPassword")}</label>
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                value={shopData.confirmPassword}
                                                onChange={handleShopChange}
                                                placeholder={t("auth.confirmPasswordPlaceholder")}
                                                className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Step 4: Confirmation */}
                                {step === 4 && (
                                    <div className="space-y-4">
                                        <h2 className="register-element text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-logo)" }}>
                                            {t("auth.confirmDetails")}
                                        </h2>

                                        <div className="register-element p-6 bg-surface rounded-xl border border-border space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.ownerName")}:</span>
                                                <span className="font-medium">{shopData.ownerName}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.shopName")}:</span>
                                                <span className="font-medium">{shopData.shopName}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.shopCategory")}:</span>
                                                <span className="font-medium">{shopCategories.find(c => c.value === shopData.shopCategory)?.label}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.email")}:</span>
                                                <span className="font-medium">{shopData.email}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-text-secondary">{t("auth.phone")}:</span>
                                                <span className="font-medium">{shopData.phone}</span>
                                            </div>
                                        </div>

                                        <div className="register-element">
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name="agreeTerms"
                                                    checked={shopData.agreeTerms}
                                                    onChange={handleShopChange}
                                                    className="w-5 h-5 mt-0.5 rounded border-border text-blue-500 focus:ring-blue-500"
                                                />
                                                <span className="text-sm text-text-secondary">
                                                    {t("auth.agreeTerms")}{" "}
                                                    <Link href="/terms" className="text-blue-500 hover:underline">{t("auth.termsLink")}</Link>{" "}
                                                    {t("auth.and")}{" "}
                                                    <Link href="/privacy" className="text-blue-500 hover:underline">{t("auth.privacyLink")}</Link>
                                                </span>
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Navigation Buttons */}
                        <div className="register-element flex gap-4 mt-8">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="flex-1 py-4 bg-surface border border-border text-text font-semibold rounded-xl hover:bg-surface-alt transition-colors"
                                >
                                    {t("auth.back")}
                                </button>
                            )}
                            
                            {step < totalSteps ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className={`flex-1 py-4 bg-linear-to-r ${currentRole.gradient} text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5`}
                                >
                                    {t("auth.next")}
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`flex-1 py-4 bg-linear-to-r ${currentRole.gradient} text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0`}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            {t("auth.creating")}
                                        </span>
                                    ) : (
                                        t("auth.createAccount")
                                    )}
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Login Link */}
                    <p className="register-element text-center mt-8 text-text-secondary">
                        {t("auth.haveAccount")}{" "}
                        <Link href="/auth/login" className="text-purple-500 font-semibold hover:underline">
                            {t("auth.signIn")}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-bg">
                <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
            </div>
        }>
            <RegisterForm />
        </Suspense>
    );
}
