"use client";

import {useRef, useState, useCallback, useEffect} from "react";
import Link from "next/link";
import Image from "next/image";
import {useRouter} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import api from "@/services/api";
import {uploadToCloudinary} from "@/services/cloudinaryUpload";
import {toast} from "react-toastify";
import {useGeoLocation} from "@/hooks/useGeoLocation";
import LocationPermissionBanner from "@/components/auth/LocationPermissionBanner";
import {
    getDivisions,
    getDistricts,
    getThanas,
    getPostOffices,
} from "@/data/bangladeshGeo";

gsap.registerPlugin(useGSAP);

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/jpg"];
const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export default function ShopRegistrationForm() {
    const {t} = useLang();
    const router = useRouter();
    const containerRef = useRef(null);

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);

    const {
        location,
        error: geoError,
        isLoading: geoLoading,
        requestLocation,
    } = useGeoLocation();

    // Page 1: Shop Information
    const [shopInfo, setShopInfo] = useState({
        shopName: "",
        businessEmail: "",
        password: "",
        confirmPassword: "",
        businessPhone: "",
        shopTypeId: "",
    });

    // Shop address (cascading dropdowns)
    const [shopAddress, setShopAddress] = useState({
        division: "",
        district: "",
        thana: "",
        postOffice: "",
        detailedAddress: "",
    });

    // Page 2: Owner & Documents
    const [ownerDocs, setOwnerDocs] = useState({
        ownerUsername: "",
        tinNumber: "",
        tradeLicenseNumber: "",
    });
    const [tinCertImage, setTinCertImage] = useState(null);
    const [tinCertPreview, setTinCertPreview] = useState(null);
    const [tradeLicenseImage, setTradeLicenseImage] = useState(null);
    const [tradeLicensePreview, setTradeLicensePreview] = useState(null);

    // Availability / owner lookup state
    const [availability, setAvailability] = useState({
        business_email: {checking: false, available: null, message: ""},
        business_phone: {checking: false, available: null, message: ""},
        owner_username: {checking: false, available: null, message: ""},
        tin_number: {checking: false, available: null, message: ""},
        trade_license_number: {checking: false, available: null, message: ""},
    });

    // Shop types fetched from backend (or static fallback)
    const [shopTypes, setShopTypes] = useState([]);
    const [shopTypesLoading, setShopTypesLoading] = useState(true);

    const totalSteps = 2;

    // Fetch shop types from backend on mount
    useEffect(() => {
        const fallbackTypes = [
            {value: 1, label: "Grocery"},
            {value: 2, label: "Pharmacy"},
            {value: 3, label: "Electronics"},
            {value: 4, label: "Hardware"},
            {value: 5, label: "Clothing"},
            {value: 6, label: "Vegetables"},
            {value: 7, label: "Restaurant"},
            {value: 8, label: "Other"},
        ];

        const fetchShopTypes = async () => {
            try {
                const {data, error: apiErr} = await api.get("/shop/types");
                if (!apiErr && data?.data) {
                    setShopTypes(
                        data.data.map((st) => ({
                            value: st.id,
                            label: st.type_name,
                        })),
                    );
                } else {
                    setShopTypes(fallbackTypes);
                }
            } catch {
                setShopTypes(fallbackTypes);
            } finally {
                setShopTypesLoading(false);
            }
        };
        fetchShopTypes();
    }, []);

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

    // --- Validation helpers ---
    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isValidPhone = (phone) => BD_PHONE_REGEX.test(phone);
    const isValidTIN = (tin) => /^\d{12}$/.test(tin);
    const isValidTradeLicense = (lic) => /^[A-Za-z0-9-]{5,50}$/.test(lic);
    const isValidUsername = (u) =>
        u.length >= 4 && u.length <= 30 && /^[a-zA-Z0-9_]+$/.test(u);
    const isValidPassword = (password) =>
        password.length >= 8 &&
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

    // --- Debounced availability / owner lookup ---
    const checkTimers = useRef({});

    const checkAvailability = useCallback(
        (field, value) => {
            if (checkTimers.current[field]) {
                clearTimeout(checkTimers.current[field]);
            }

            if (!value || !value.trim()) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {checking: false, available: null, message: ""},
                }));
                return;
            }

            // Format validation before API call
            if (field === "business_email" && !isValidEmail(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidEmail") ||
                            "Enter a valid email",
                    },
                }));
                return;
            }
            if (field === "business_phone" && !isValidPhone(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidPhone") ||
                            "Enter a valid Bangladeshi phone number",
                    },
                }));
                return;
            }
            if (field === "owner_username" && !isValidUsername(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidUsername") ||
                            "4-30 chars, letters/numbers/underscore only",
                    },
                }));
                return;
            }
            if (field === "tin_number" && !isValidTIN(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidTIN") ||
                            "TIN must be exactly 12 digits",
                    },
                }));
                return;
            }
            if (
                field === "trade_license_number" &&
                !isValidTradeLicense(value)
            ) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidTradeLicense") ||
                            "5-50 alphanumeric characters or hyphens",
                    },
                }));
                return;
            }

            setAvailability((prev) => ({
                ...prev,
                [field]: {checking: true, available: null, message: ""},
            }));

            checkTimers.current[field] = setTimeout(async () => {
                try {
                    if (field === "owner_username") {
                        // Check user exists and is verified
                        const {data, error: apiErr} = await api.post(
                            "/user/check-availability",
                            {username: value},
                        );
                        if (apiErr) {
                            setAvailability((prev) => ({
                                ...prev,
                                [field]: {
                                    checking: false,
                                    available: null,
                                    message: "",
                                },
                            }));
                            return;
                        }
                        const result = data?.data || data;
                        const usernameResult = result?.username;
                        if (usernameResult) {
                            // For owner: we WANT user to EXIST (not available = user exists)
                            setAvailability((prev) => ({
                                ...prev,
                                [field]: {
                                    checking: false,
                                    available: !usernameResult.available,
                                    message: usernameResult.available
                                        ? t("auth.ownerNotFound") ||
                                          "No verified user found with this username"
                                        : t("auth.ownerFound") ||
                                          "Verified user found ✓",
                                },
                            }));
                        }
                    } else {
                        // For email, phone, TIN, trade license — check shop availability
                        const {data, error: apiErr} = await api.post(
                            "/shop/check-availability",
                            {[field]: value},
                        );
                        if (apiErr) {
                            setAvailability((prev) => ({
                                ...prev,
                                [field]: {
                                    checking: false,
                                    available: null,
                                    message: "",
                                },
                            }));
                            return;
                        }
                        const result = data?.data || data;
                        const fieldResult = result?.[field];
                        if (fieldResult) {
                            setAvailability((prev) => ({
                                ...prev,
                                [field]: {
                                    checking: false,
                                    available: fieldResult.available,
                                    message: fieldResult.message || "",
                                },
                            }));
                        }
                    }
                } catch {
                    setAvailability((prev) => ({
                        ...prev,
                        [field]: {
                            checking: false,
                            available: null,
                            message: "",
                        },
                    }));
                }
            }, 600);
        },
        [t],
    );

    // --- Dynamic border class ---
    const getInputBorderClass = (field) => {
        const state = availability[field];
        if (!state) return "border-border";
        if (state.available === true)
            return "border-green-500 ring-1 ring-green-500/30";
        if (state.available === false)
            return "border-red-500 ring-1 ring-red-500/30";
        return "border-border";
    };

    // --- Availability hint component ---
    const AvailabilityHint = ({field}) => {
        const state = availability[field];
        if (!state || (!state.checking && state.available === null))
            return null;

        if (state.checking) {
            return (
                <p className='text-xs text-yellow-500 mt-1 flex items-center gap-1'>
                    <svg
                        className='animate-spin w-3 h-3'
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
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z'
                        />
                    </svg>
                    {t("auth.checking") || "Checking..."}
                </p>
            );
        }

        if (state.available === true) {
            return (
                <p className='text-xs text-green-500 mt-1 flex items-center gap-1'>
                    <svg
                        className='w-3 h-3'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                        strokeWidth='3'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M5 13l4 4L19 7'
                        />
                    </svg>
                    {state.message}
                </p>
            );
        }

        if (state.available === false) {
            return (
                <p className='text-xs text-red-500 mt-1 flex items-center gap-1'>
                    <svg
                        className='w-3 h-3'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                        strokeWidth='3'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M6 18L18 6M6 6l12 12'
                        />
                    </svg>
                    {state.message}
                </p>
            );
        }

        return null;
    };

    // --- Handlers ---
    const handleShopInfoChange = (e) => {
        const {name, value} = e.target;
        setShopInfo((prev) => ({...prev, [name]: value}));

        if (name === "businessEmail")
            checkAvailability("business_email", value);
        if (name === "businessPhone")
            checkAvailability("business_phone", value);
    };

    const handleOwnerDocsChange = (e) => {
        const {name, value} = e.target;
        setOwnerDocs((prev) => ({...prev, [name]: value}));

        if (name === "ownerUsername")
            checkAvailability("owner_username", value);
        if (name === "tinNumber") checkAvailability("tin_number", value);
        if (name === "tradeLicenseNumber")
            checkAvailability("trade_license_number", value);
    };

    const handleAddressChange = (e) => {
        const field = e.target.name;
        const value = e.target.value;
        const updated = {...shopAddress, [field]: value};

        if (field === "division") {
            updated.district = "";
            updated.thana = "";
            updated.postOffice = "";
        } else if (field === "district") {
            updated.thana = "";
            updated.postOffice = "";
        } else if (field === "thana") {
            updated.postOffice = "";
        }

        setShopAddress(updated);
    };

    const handleImageUpload = useCallback(
        (type) => (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                toast.error(
                    t("auth.errorImageType") ||
                        "Only JPG/PNG images are allowed",
                );
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                toast.error(
                    t("auth.errorImageSize") || "Image must be less than 3MB",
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

    // --- Step validation ---
    const validateStep = () => {
        if (step === 1) {
            const {
                shopName,
                businessEmail,
                password,
                confirmPassword,
                businessPhone,
                shopTypeId,
            } = shopInfo;
            const {division, district, thana, detailedAddress} = shopAddress;

            if (
                !shopName ||
                !businessEmail ||
                !password ||
                !confirmPassword ||
                !businessPhone ||
                !shopTypeId
            ) {
                toast.error(
                    t("auth.errorRequired") || "All fields are required",
                );
                return false;
            }
            if (shopName.length < 3) {
                toast.error(
                    t("auth.errorShopNameMin") ||
                        "Shop name must be at least 3 characters",
                );
                return false;
            }
            if (!isValidEmail(businessEmail)) {
                toast.error(
                    t("auth.errorInvalidEmail") || "Enter a valid email",
                );
                return false;
            }
            if (!isValidPassword(password)) {
                toast.error(
                    t("auth.errorPasswordWeak") ||
                        "Password must be 8+ chars with uppercase, lowercase, number, and special character",
                );
                return false;
            }
            if (password !== confirmPassword) {
                toast.error(
                    t("auth.errorPasswordMatch") || "Passwords do not match",
                );
                return false;
            }
            if (!isValidPhone(businessPhone)) {
                toast.error(
                    t("auth.errorInvalidPhone") ||
                        "Enter a valid Bangladeshi phone number (e.g. 01712345678)",
                );
                return false;
            }
            if (!division || !district || !thana) {
                toast.error(
                    t("auth.errorAddressRequired") ||
                        "Please select division, district, and thana",
                );
                return false;
            }
            if (!detailedAddress || detailedAddress.length < 10) {
                toast.error(
                    t("auth.errorDetailedAddress") ||
                        "Detailed address must be at least 10 characters",
                );
                return false;
            }
        } else if (step === 2) {
            const {ownerUsername, tinNumber, tradeLicenseNumber} = ownerDocs;

            if (!ownerUsername || !tinNumber || !tradeLicenseNumber) {
                toast.error(
                    t("auth.errorRequired") || "All fields are required",
                );
                return false;
            }
            if (!isValidUsername(ownerUsername)) {
                toast.error(
                    t("auth.errorInvalidUsername") ||
                        "Username: 4-30 chars, letters/numbers/underscore only",
                );
                return false;
            }
            if (
                availability.owner_username.available === false &&
                !availability.owner_username.checking
            ) {
                toast.error(
                    t("auth.ownerNotFound") ||
                        "No verified user found with this username",
                );
                return false;
            }
            if (!isValidTIN(tinNumber)) {
                toast.error(
                    t("auth.errorInvalidTIN") ||
                        "TIN must be exactly 12 digits",
                );
                return false;
            }
            if (!isValidTradeLicense(tradeLicenseNumber)) {
                toast.error(
                    t("auth.errorInvalidTradeLicense") ||
                        "Trade license must be 5-50 alphanumeric characters",
                );
                return false;
            }
            if (!tinCertImage) {
                toast.error(
                    t("auth.errorTinCertRequired") ||
                        "TIN certificate image is required",
                );
                return false;
            }
            if (!tradeLicenseImage) {
                toast.error(
                    t("auth.errorTradeLicenseImageRequired") ||
                        "Trade license image is required",
                );
                return false;
            }
            if (!termsAccepted) {
                toast.error(
                    t("auth.errorTerms") ||
                        "You must accept the terms and conditions",
                );
                return false;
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
    };

    // --- Submit ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        // Prevent submission on non-final steps (Enter key in inputs triggers form submit)
        if (step < totalSteps) return;
        if (!validateStep()) return;

        if (!location || geoError) {
            toast.error("Please enable GPS location to continue.");
            return;
        }

        setIsLoading(true);

        try {
            // 1. Upload documents directly to Cloudinary (bypasses Vercel 4.5 MB limit)
            let tinCertUrl = "";
            let tradeLicenseUrl = "";

            if (tinCertImage) {
                toast.info("Uploading TIN certificate...", {autoClose: 2000});
                const result = await uploadToCloudinary(
                    tinCertImage,
                    "sohojogi/documents",
                );
                tinCertUrl = result.url;
            }

            if (tradeLicenseImage) {
                toast.info("Uploading trade license...", {autoClose: 2000});
                const result = await uploadToCloudinary(
                    tradeLicenseImage,
                    "sohojogi/documents",
                );
                tradeLicenseUrl = result.url;
            }

            // 2. Build JSON payload with Cloudinary URLs instead of files
            const payload = {
                shop_name: shopInfo.shopName,
                business_email: shopInfo.businessEmail,
                password: shopInfo.password,
                confirm_password: shopInfo.confirmPassword,
                business_phone: shopInfo.businessPhone,
                shop_type_id: Number(shopInfo.shopTypeId),
                shop_address: {
                    division: shopAddress.division,
                    district: shopAddress.district,
                    thana: shopAddress.thana,
                    post_office: shopAddress.postOffice || null,
                    detailed_address: shopAddress.detailedAddress,
                },
                owner_username: ownerDocs.ownerUsername,
                tin_number: ownerDocs.tinNumber,
                trade_license_number: ownerDocs.tradeLicenseNumber,
                tin_certificate_doc_url: tinCertUrl,
                trade_license_doc_url: tradeLicenseUrl,
                terms_accepted: true,
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    accuracy: location.accuracy,
                },
            };

            const {data, error: apiError} = await api.post(
                "/shop/register",
                payload,
            );

            if (apiError) {
                if (data?.error === "OUTSIDE_BANGLADESH") {
                    toast.error(
                        "This service is only available within Bangladesh.",
                    );
                } else {
                    toast.error(
                        apiError ||
                            t("auth.errorRegistration") ||
                            "Registration failed",
                    );
                }
                return;
            }

            // Redirect to OTP verification
            const shopId = data?.data?.shop?.id || data?.shop?.id || "";
            router.push(
                "/auth/verify-otp?type=register" +
                    "&email=" +
                    encodeURIComponent(shopInfo.businessEmail) +
                    "&user_id=" +
                    encodeURIComponent(shopId) +
                    "&role=shop",
            );
        } catch (err) {
            toast.error(
                err?.message ||
                    t("auth.errorNetwork") ||
                    "Network error. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    // --- Reusable image upload renderer ---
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

    // --- Address dropdown renderer ---
    const renderAddressDropdown = (name, label, options, value) => (
        <div className='register-element'>
            <label className='block text-sm font-medium mb-2'>
                {label} <span className='text-red-500'>*</span>
            </label>
            <select
                name={name}
                value={value}
                onChange={handleAddressChange}
                className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
            >
                <option value=''>Select {label}</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );

    // ==================== RENDER ====================
    return (
        <div
            ref={containerRef}
            className='min-h-screen flex relative overflow-hidden'
        >
            {/* Left Side - Decorative */}
            <div className='hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-blue-600 via-blue-700 to-cyan-600 items-center justify-center p-12'>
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

                    <form onSubmit={handleSubmit}>
                        <LocationPermissionBanner
                            error={geoError}
                            isLoading={geoLoading}
                            onRetry={requestLocation}
                        />
                        {/* ===== STEP 1: SHOP INFORMATION ===== */}
                        {step === 1 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.shopInfo") || "Shop Information"}
                                </h2>

                                {/* Shop Name */}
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

                                {/* Business Email */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopEmail") ||
                                            "Business Email"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='email'
                                        name='businessEmail'
                                        value={shopInfo.businessEmail}
                                        onChange={handleShopInfoChange}
                                        placeholder={
                                            t("auth.shopEmailPlaceholder") ||
                                            "Enter business email"
                                        }
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("business_email")} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='business_email' />
                                </div>

                                {/* Password + Confirm */}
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
                                                name='password'
                                                value={shopInfo.password}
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
                                        "Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character"}
                                </p>

                                {/* Business Phone */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopPhone") ||
                                            "Business Phone"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='tel'
                                        name='businessPhone'
                                        value={shopInfo.businessPhone}
                                        onChange={handleShopInfoChange}
                                        placeholder='01XXXXXXXXX'
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("business_phone")} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='business_phone' />
                                </div>

                                {/* Shop Type */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.shopCategory") || "Shop Type"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <select
                                        name='shopTypeId'
                                        value={shopInfo.shopTypeId}
                                        onChange={handleShopInfoChange}
                                        disabled={shopTypesLoading}
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                    >
                                        <option value=''>
                                            {shopTypesLoading
                                                ? "Loading..."
                                                : t("auth.selectCategory") ||
                                                  "Select a category"}
                                        </option>
                                        {shopTypes.map((cat) => (
                                            <option
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Shop Address */}
                                <div className='register-element'>
                                    <h3 className='text-lg font-semibold mb-3'>
                                        {t("auth.shopAddress") ||
                                            "Shop Address"}
                                    </h3>
                                </div>

                                {renderAddressDropdown(
                                    "division",
                                    t("auth.division") || "Division",
                                    getDivisions(),
                                    shopAddress.division,
                                )}

                                {shopAddress.division &&
                                    renderAddressDropdown(
                                        "district",
                                        t("auth.district") || "District",
                                        getDistricts(shopAddress.division),
                                        shopAddress.district,
                                    )}

                                {shopAddress.district &&
                                    renderAddressDropdown(
                                        "thana",
                                        t("auth.thana") || "Thana/Upazila",
                                        getThanas(shopAddress.district),
                                        shopAddress.thana,
                                    )}

                                {shopAddress.thana &&
                                    getPostOffices(shopAddress.thana).length >
                                        0 &&
                                    renderAddressDropdown(
                                        "postOffice",
                                        t("auth.postOffice") || "Post Office",
                                        getPostOffices(shopAddress.thana),
                                        shopAddress.postOffice,
                                    )}

                                {shopAddress.thana && (
                                    <div className='register-element'>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.detailedAddress") ||
                                                "Detailed Address"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <textarea
                                            name='detailedAddress'
                                            value={shopAddress.detailedAddress}
                                            onChange={handleAddressChange}
                                            placeholder={
                                                t(
                                                    "auth.detailedAddressPlaceholder",
                                                ) ||
                                                "House, Road, Area, etc. (min 10 characters)"
                                            }
                                            rows={3}
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none'
                                        />
                                    </div>
                                )}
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

                                {/* Owner Username */}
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
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("owner_username")} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='owner_username' />
                                    <p className='text-xs text-text-secondary mt-1 flex items-center gap-1'>
                                        <span>⚠️</span>
                                        {t("auth.ownerUsernameHint") ||
                                            "Must be an existing verified user account"}
                                    </p>
                                </div>

                                {/* TIN Number */}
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
                                        maxLength={12}
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("tin_number")} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='tin_number' />
                                </div>

                                {/* Trade License */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.tradeLicense") ||
                                            "Trade License No."}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='tradeLicenseNumber'
                                        value={ownerDocs.tradeLicenseNumber}
                                        onChange={handleOwnerDocsChange}
                                        placeholder={
                                            t("auth.tradeLicensePlaceholder") ||
                                            "Enter trade license number"
                                        }
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("trade_license_number")} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='trade_license_number' />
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

                                {/* Terms & Conditions */}
                                <div className='register-element'>
                                    <label className='flex items-start gap-3 cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            checked={termsAccepted}
                                            onChange={(e) =>
                                                setTermsAccepted(
                                                    e.target.checked,
                                                )
                                            }
                                            className='mt-1 w-5 h-5 rounded border-border text-blue-600 focus:ring-blue-500'
                                        />
                                        <span className='text-sm text-text-secondary'>
                                            {t("auth.agreeTerms") ||
                                                "I agree to the"}{" "}
                                            <Link
                                                href='/terms'
                                                className='text-blue-500 hover:underline'
                                            >
                                                {t("auth.termsLink") ||
                                                    "Terms of Service"}
                                            </Link>{" "}
                                            {t("auth.and") || "and"}{" "}
                                            <Link
                                                href='/privacy'
                                                className='text-blue-500 hover:underline'
                                            >
                                                {t("auth.privacyLink") ||
                                                    "Privacy Policy"}
                                            </Link>
                                        </span>
                                    </label>
                                </div>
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
                                    key='next-btn'
                                    type='button'
                                    onClick={handleNext}
                                    className='flex-1 py-4 bg-linear-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                                >
                                    {t("auth.next") || "Next"}
                                </button>
                            ) : (
                                <button
                                    key='submit-btn'
                                    type='submit'
                                    disabled={
                                        isLoading ||
                                        geoLoading ||
                                        (!location && !geoError)
                                    }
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
