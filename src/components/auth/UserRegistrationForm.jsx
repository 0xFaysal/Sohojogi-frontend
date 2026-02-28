"use client";

import {useRef, useState, useCallback, useEffect} from "react";
import Link from "next/link";
import Image from "next/image";
import {useRouter} from "next/navigation";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useLang} from "@/hooks/useLang";
import {Logo} from "@/components/common/Logo";
import {
    getDivisions,
    getDistricts,
    getThanas,
    getPostOffices,
} from "@/data/bangladeshGeo";
import api from "@/services/api";
import {uploadToCloudinary} from "@/services/cloudinaryUpload";
import {toast} from "react-toastify";
import {useGeoLocation} from "@/hooks/useGeoLocation";
import LocationPermissionBanner from "@/components/auth/LocationPermissionBanner";

gsap.registerPlugin(useGSAP);

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/jpg"];

export default function UserRegistrationForm() {
    const {t} = useLang();
    const router = useRouter();
    const containerRef = useRef(null);

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        location,
        error: geoError,
        isLoading: geoLoading,
        requestLocation,
    } = useGeoLocation();

    // Availability check state
    const [availability, setAvailability] = useState({
        username: {checking: false, available: null, message: ""},
        email: {checking: false, available: null, message: ""},
        phone: {checking: false, available: null, message: ""},
        nid_number: {checking: false, available: null, message: ""},
    });
    const debounceTimers = useRef({});

    // Page 1: Basic Info
    const [basicInfo, setBasicInfo] = useState({
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        dateOfBirth: "",
        gender: "",
    });
    const [termsAccepted, setTermsAccepted] = useState(false);

    // Page 2: Address
    const [sameAsPresentAddress, setSameAsPresentAddress] = useState(false);
    const [presentAddress, setPresentAddress] = useState({
        division: "",
        district: "",
        thana: "",
        postOffice: "",
        detailedAddress: "",
    });
    const [permanentAddress, setPermanentAddress] = useState({
        division: "",
        district: "",
        thana: "",
        postOffice: "",
        detailedAddress: "",
    });

    // Page 3: NID Verification
    const [nidData, setNidData] = useState({
        nidNumber: "",
    });
    const [nidFrontImage, setNidFrontImage] = useState(null);
    const [nidFrontPreview, setNidFrontPreview] = useState(null);
    const [nidBackImage, setNidBackImage] = useState(null);
    const [nidBackPreview, setNidBackPreview] = useState(null);

    const totalSteps = 3;

    // --- Dynamic border class based on availability ---
    const getInputBorderClass = (field) => {
        const status = availability[field];
        if (!status || status.checking) return "border-border";
        if (status.available === true)
            return "border-green-500 ring-1 ring-green-500/30";
        if (status.available === false)
            return "border-red-500 ring-1 ring-red-500/30";
        return "border-border";
    };

    // --- Availability Status Indicator ---
    const AvailabilityHint = ({field}) => {
        const status = availability[field];
        if (!status) return null;
        if (status.checking) {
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
                    {t("auth.checking") || "Checking availability..."}
                </p>
            );
        }
        if (status.available === true) {
            return (
                <p className='text-xs text-green-500 mt-1 flex items-center gap-1 font-medium'>
                    <svg
                        className='w-3.5 h-3.5'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                    >
                        <path
                            fillRule='evenodd'
                            d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                            clipRule='evenodd'
                        />
                    </svg>
                    {status.message || t("auth.available") || "Available"}
                </p>
            );
        }
        if (status.available === false) {
            return (
                <p className='text-xs text-red-500 mt-1 flex items-center gap-1 font-medium'>
                    <svg
                        className='w-3.5 h-3.5'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                    >
                        <path
                            fillRule='evenodd'
                            d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
                            clipRule='evenodd'
                        />
                    </svg>
                    {status.message ||
                        t("auth.notAvailable") ||
                        "Already taken"}
                </p>
            );
        }
        return null;
    };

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

    // --- Validation (defined before handlers so checkAvailability can use them) ---
    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    // Bangladesh phone: optional +88 or 88 prefix, then 01[3-9] followed by 8 digits
    const isValidPhone = (phone) => {
        const cleaned = phone.replace(/[\s\-()]/g, "");
        return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleaned);
    };

    const isValidUsername = (username) => /^[a-zA-Z0-9_]{4,20}$/.test(username);

    const isValidNID = (nid) =>
        /^[0-9]+$/.test(nid) && (nid.length === 10 || nid.length === 17);

    const isValidPassword = (password) => {
        return (
            password.length >= 8 &&
            /[A-Z]/.test(password) &&
            /[0-9]/.test(password) &&
            /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
        );
    };

    // --- Handlers ---
    const checkAvailability = useCallback(
        async (field, value) => {
            // Clear previous timer
            if (debounceTimers.current[field]) {
                clearTimeout(debounceTimers.current[field]);
            }

            // Reset if empty
            if (!value) {
                setAvailability((prev) => ({
                    ...prev,
                    [field]: {checking: false, available: null, message: ""},
                }));
                return;
            }

            // Validate format before checking availability
            if (field === "username" && !isValidUsername(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    username: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidUsername") ||
                            "Username must be 4-20 chars, letters, numbers, underscore",
                    },
                }));
                return;
            }
            if (field === "email" && !isValidEmail(value)) {
                setAvailability((prev) => ({
                    ...prev,
                    email: {
                        checking: false,
                        available: false,
                        message:
                            t("auth.errorInvalidEmail") ||
                            "Invalid email format",
                    },
                }));
                return;
            }
            if (field === "phone" && !isValidPhone(value)) {
                // Only show error if user has typed enough chars to be attempting a number
                const cleaned = value.replace(/[\s\-()]/g, "");
                if (cleaned.length >= 4) {
                    setAvailability((prev) => ({
                        ...prev,
                        phone: {
                            checking: false,
                            available: false,
                            message:
                                t("auth.errorInvalidPhone") ||
                                "Enter a valid Bangladeshi number (e.g. 01712345678)",
                        },
                    }));
                }
                return;
            }
            if (field === "nid_number" && !isValidNID(value)) {
                if (value.length >= 4) {
                    setAvailability((prev) => ({
                        ...prev,
                        nid_number: {
                            checking: false,
                            available: false,
                            message:
                                t("auth.errorInvalidNID") ||
                                "NID must be 10 or 17 digits",
                        },
                    }));
                }
                return;
            }

            // Set checking state
            setAvailability((prev) => ({
                ...prev,
                [field]: {checking: true, available: null, message: ""},
            }));

            // Debounce 600ms
            debounceTimers.current[field] = setTimeout(async () => {
                try {
                    const {data, error: apiErr} = await api.post(
                        "/user/check-availability",
                        {[field]: value},
                    );

                    if (apiErr) {
                        setAvailability((prev) => ({
                            ...prev,
                            [field]: {
                                checking: false,
                                available: null,
                                message: apiErr,
                            },
                        }));
                        return;
                    }

                    const result = data?.data?.[field] || data?.[field];
                    setAvailability((prev) => ({
                        ...prev,
                        [field]: {
                            checking: false,
                            available: result?.available ?? null,
                            message: result?.message || "",
                        },
                    }));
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

    // Cleanup debounce timers
    useEffect(() => {
        const timers = debounceTimers.current;
        return () => {
            Object.values(timers).forEach(clearTimeout);
        };
    }, []);

    const handleBasicInfoChange = (e) => {
        const {name, value} = e.target;
        setBasicInfo((prev) => ({...prev, [name]: value}));

        // Trigger availability check for specific fields
        if (name === "username") checkAvailability("username", value);
        if (name === "email") checkAvailability("email", value);
        if (name === "phone") checkAvailability("phone", value);
    };

    const handlePresentAddressChange = (e) => {
        const {name, value} = e.target;
        const field = name.replace("present_", "");
        const updated = {...presentAddress, [field]: value};

        // Reset cascading fields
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

        setPresentAddress(updated);
        if (sameAsPresentAddress) setPermanentAddress(updated);
    };

    const handlePermanentAddressChange = (e) => {
        const {name, value} = e.target;
        const field = name.replace("permanent_", "");
        const updated = {...permanentAddress, [field]: value};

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

        setPermanentAddress(updated);
    };

    const handleSameAddressToggle = (e) => {
        const checked = e.target.checked;
        setSameAsPresentAddress(checked);
        if (checked) {
            setPermanentAddress({...presentAddress});
        }
    };

    const handleNidChange = (e) => {
        const {name, value} = e.target;
        setNidData((prev) => ({...prev, [name]: value}));

        // Trigger NID availability check
        if (name === "nidNumber") checkAvailability("nid_number", value);
    };

    const handleImageUpload = useCallback(
        (side) => (e) => {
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
                if (side === "front") {
                    setNidFrontImage(file);
                    setNidFrontPreview(reader.result);
                } else {
                    setNidBackImage(file);
                    setNidBackPreview(reader.result);
                }
            };
            reader.readAsDataURL(file);
        },
        [t],
    );

    const removeImage = (side) => {
        if (side === "front") {
            setNidFrontImage(null);
            setNidFrontPreview(null);
        } else {
            setNidBackImage(null);
            setNidBackPreview(null);
        }
    };

    // --- Validation is defined above handlers ---

    const validateStep = () => {
        if (step === 1) {
            const {
                firstName,
                lastName,
                username,
                email,
                password,
                confirmPassword,
                phone,
                dateOfBirth,
            } = basicInfo;

            if (
                !firstName ||
                !lastName ||
                !username ||
                !email ||
                !password ||
                !confirmPassword ||
                !phone ||
                !dateOfBirth ||
                !basicInfo.gender
            ) {
                toast.error(t("auth.errorRequired"));
                return false;
            }
            if (!termsAccepted) {
                toast.error(
                    t("auth.errorTerms") ||
                        "Please agree to the terms and conditions",
                );
                return false;
            }
            if (firstName.length < 2) {
                toast.error(
                    t("auth.errorFirstNameMin") ||
                        "First name must be at least 2 characters",
                );
                return false;
            }
            if (lastName.length < 2) {
                toast.error(
                    t("auth.errorLastNameMin") ||
                        "Last name must be at least 2 characters",
                );
                return false;
            }
            if (!isValidUsername(username)) {
                toast.error(
                    t("auth.errorInvalidUsername") ||
                        "Username must be 4-20 characters, alphanumeric or underscore",
                );
                return false;
            }
            if (!isValidEmail(email)) {
                toast.error(t("auth.errorInvalidEmail"));
                return false;
            }
            if (!isValidPassword(password)) {
                toast.error(
                    t("auth.errorPasswordWeak") ||
                        "Password must be 8+ chars with uppercase, number, and special character",
                );
                return false;
            }
            if (password !== confirmPassword) {
                toast.error(t("auth.errorPasswordMatch"));
                return false;
            }
            if (!isValidPhone(phone)) {
                toast.error(t("auth.errorInvalidPhone"));
                return false;
            }
            // Check age >= 18
            const dob = new Date(dateOfBirth);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
            if (age < 18) {
                toast.error(
                    t("auth.errorAgeMin") ||
                        "You must be at least 18 years old",
                );
                return false;
            }
        } else if (step === 2) {
            const {division, district, thana, postOffice, detailedAddress} =
                presentAddress;
            if (
                !division ||
                !district ||
                !thana ||
                !postOffice ||
                !detailedAddress
            ) {
                toast.error(
                    t("auth.errorAddressRequired") ||
                        "All present address fields are required",
                );
                return false;
            }
            if (detailedAddress.length < 10) {
                toast.error(
                    t("auth.errorDetailedAddressMin") ||
                        "Detailed address must be at least 10 characters",
                );
                return false;
            }

            if (!sameAsPresentAddress) {
                const perm = permanentAddress;
                if (
                    !perm.division ||
                    !perm.district ||
                    !perm.thana ||
                    !perm.postOffice ||
                    !perm.detailedAddress
                ) {
                    toast.error(
                        t("auth.errorPermanentAddressRequired") ||
                            "All permanent address fields are required",
                    );
                    return false;
                }
                if (perm.detailedAddress.length < 10) {
                    toast.error(
                        t("auth.errorDetailedAddressMin") ||
                            "Detailed address must be at least 10 characters",
                    );
                    return false;
                }
            }
        } else if (step === 3) {
            if (!nidData.nidNumber) {
                toast.error(t("auth.errorRequired"));
                return false;
            }
            if (!isValidNID(nidData.nidNumber)) {
                toast.error(
                    t("auth.errorInvalidNID") || "NID must be 10 or 17 digits",
                );
                return false;
            }
            if (!nidFrontImage) {
                toast.error(
                    t("auth.errorNidFrontRequired") ||
                        "NID front image is required",
                );
                return false;
            }
            if (!nidBackImage) {
                toast.error(
                    t("auth.errorNidBackRequired") ||
                        "NID back image is required",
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
            // 1. Upload NID images directly to Cloudinary (bypasses Vercel 4.5 MB limit)
            let nidFrontUrl = "";
            let nidBackUrl = "";

            if (nidFrontImage) {
                toast.info("Uploading NID front image...", {autoClose: 2000});
                const result = await uploadToCloudinary(
                    nidFrontImage,
                    "sohojogi/nid",
                );
                nidFrontUrl = result.url;
            }

            if (nidBackImage) {
                toast.info("Uploading NID back image...", {autoClose: 2000});
                const result = await uploadToCloudinary(
                    nidBackImage,
                    "sohojogi/nid",
                );
                nidBackUrl = result.url;
            }

            // 2. Build JSON payload with Cloudinary URLs instead of files
            const formatAddress = (addr) => ({
                division: addr.division,
                district: addr.district,
                thana: addr.thana,
                post_office: addr.postOffice || null,
                detailed_address: addr.detailedAddress,
            });

            const payload = {
                first_name: basicInfo.firstName,
                last_name: basicInfo.lastName,
                username: basicInfo.username,
                email: basicInfo.email,
                password: basicInfo.password,
                confirm_password: basicInfo.confirmPassword,
                phone: basicInfo.phone,
                date_of_birth: basicInfo.dateOfBirth,
                gender: basicInfo.gender,
                terms_accepted: true,
                present_address: formatAddress(presentAddress),
                same_as_present: sameAsPresentAddress,
                permanent_address: formatAddress(
                    sameAsPresentAddress ? presentAddress : permanentAddress,
                ),
                nid_number: nidData.nidNumber,
                nid_front_url: nidFrontUrl,
                nid_back_url: nidBackUrl,
                role: "user",
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    accuracy: location.accuracy,
                },
            };

            const {data, error: apiError} = await api.post(
                "/user/register",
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

            // Redirect to OTP verification with user_id from backend
            const userId = data?.data?.user?.id || data?.user?.id || "";
            router.push(
                "/auth/verify-otp?type=register" +
                    "&email=" +
                    encodeURIComponent(basicInfo.email) +
                    "&user_id=" +
                    encodeURIComponent(userId) +
                    "&role=user",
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

    // --- Address Dropdown Helpers ---
    const renderAddressFields = (prefix, address, onChange) => {
        const divisions = getDivisions();
        const districts = address.division
            ? getDistricts(address.division)
            : [];
        const thanas = address.district ? getThanas(address.district) : [];
        const postOffices = address.thana ? getPostOffices(address.thana) : [];

        return (
            <>
                <div className='register-element'>
                    <label className='block text-sm font-medium mb-2'>
                        {t("auth.division") || "Division"}{" "}
                        <span className='text-red-500'>*</span>
                    </label>
                    <select
                        name={`${prefix}_division`}
                        value={address.division}
                        onChange={onChange}
                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                    >
                        <option value=''>
                            {t("auth.selectDivision") || "Select Division"}
                        </option>
                        {divisions.map((d) => (
                            <option key={d.value} value={d.value}>
                                {d.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className='register-element'>
                    <label className='block text-sm font-medium mb-2'>
                        {t("auth.district") || "District"}{" "}
                        <span className='text-red-500'>*</span>
                    </label>
                    <select
                        name={`${prefix}_district`}
                        value={address.district}
                        onChange={onChange}
                        disabled={!address.division}
                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50'
                    >
                        <option value=''>
                            {t("auth.selectDistrict") || "Select District"}
                        </option>
                        {districts.map((d) => (
                            <option key={d.value} value={d.value}>
                                {d.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className='register-element'>
                    <label className='block text-sm font-medium mb-2'>
                        {t("auth.thana") || "Thana/Upazila"}{" "}
                        <span className='text-red-500'>*</span>
                    </label>
                    <select
                        name={`${prefix}_thana`}
                        value={address.thana}
                        onChange={onChange}
                        disabled={!address.district}
                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50'
                    >
                        <option value=''>
                            {t("auth.selectThana") || "Select Thana/Upazila"}
                        </option>
                        {thanas.map((th) => (
                            <option key={th.value} value={th.value}>
                                {th.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className='register-element'>
                    <label className='block text-sm font-medium mb-2'>
                        {t("auth.postOffice") || "Post Office"}{" "}
                        <span className='text-red-500'>*</span>
                    </label>
                    <select
                        name={`${prefix}_postOffice`}
                        value={address.postOffice}
                        onChange={onChange}
                        disabled={!address.thana}
                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50'
                    >
                        <option value=''>
                            {t("auth.selectPostOffice") || "Select Post Office"}
                        </option>
                        {postOffices.map((po) => (
                            <option key={po.value} value={po.value}>
                                {po.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className='register-element'>
                    <label className='block text-sm font-medium mb-2'>
                        {t("auth.detailedAddress") || "Detailed Address"}{" "}
                        <span className='text-red-500'>*</span>
                    </label>
                    <textarea
                        name={`${prefix}_detailedAddress`}
                        value={address.detailedAddress}
                        onChange={onChange}
                        placeholder={
                            t("auth.detailedAddressPlaceholder") ||
                            "House/Road/Village/Area"
                        }
                        rows={2}
                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none'
                    />
                </div>
            </>
        );
    };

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
                        {t("auth.registerUserTitle") || "Create Your Account"}
                    </h2>
                    <p className='text-xl text-white/80 mb-8'>
                        {t("auth.registerUserText") ||
                            "Join Sohojogi and manage your finances digitally"}
                    </p>

                    {/* Benefits */}
                    <div className='space-y-4 text-left'>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>📊</span>
                            <span>
                                {t("auth.userBenefit1") ||
                                    "Track your credit score"}
                            </span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>🏪</span>
                            <span>
                                {t("auth.userBenefit2") ||
                                    "Connect with local shops"}
                            </span>
                        </div>
                        <div className='flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4'>
                            <span className='text-2xl'>💰</span>
                            <span>
                                {t("auth.userBenefit3") ||
                                    "Manage dues digitally"}
                            </span>
                        </div>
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
                            <div className='w-12 h-12 rounded-xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl shadow-lg'>
                                👤
                            </div>
                            <div>
                                <p className='text-sm text-text-secondary'>
                                    {t("auth.registerAs") || "Register as"}
                                </p>
                                <p
                                    className='font-bold'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.roleUser") || "User"}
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
                            className='h-full bg-linear-to-r from-purple-600 to-pink-600 transition-all duration-500'
                            style={{width: `${(step / totalSteps) * 100}%`}}
                        />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <LocationPermissionBanner
                            error={geoError}
                            isLoading={geoLoading}
                            onRetry={requestLocation}
                        />
                        {/* ===== STEP 1: BASIC INFO ===== */}
                        {step === 1 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.basicInfo") || "Basic Information"}
                                </h2>

                                <div className='register-element grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.firstName") ||
                                                "First Name"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='text'
                                            name='firstName'
                                            value={basicInfo.firstName}
                                            onChange={handleBasicInfoChange}
                                            placeholder={
                                                t(
                                                    "auth.firstNamePlaceholder",
                                                ) || "Enter first name"
                                            }
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.lastName") || "Last Name"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='text'
                                            name='lastName'
                                            value={basicInfo.lastName}
                                            onChange={handleBasicInfoChange}
                                            placeholder={
                                                t("auth.lastNamePlaceholder") ||
                                                "Enter last name"
                                            }
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.username") || "Username"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='username'
                                        value={basicInfo.username}
                                        onChange={handleBasicInfoChange}
                                        placeholder={
                                            t("auth.usernamePlaceholder") ||
                                            "Choose a username (4-20 chars)"
                                        }
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("username")} rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='username' />
                                    <p className='text-xs text-text-secondary mt-1'>
                                        {t("auth.usernameHint") ||
                                            "4-20 characters, letters, numbers, and underscore only"}
                                    </p>
                                </div>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.email") || "Email"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='email'
                                        name='email'
                                        value={basicInfo.email}
                                        onChange={handleBasicInfoChange}
                                        placeholder={
                                            t("auth.emailPlaceholder") ||
                                            "Enter your email"
                                        }
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("email")} rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='email' />
                                </div>

                                <div className='register-element grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.password") || "Password"}{" "}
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
                                                value={basicInfo.password}
                                                onChange={handleBasicInfoChange}
                                                placeholder='••••••••'
                                                className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12'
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
                                            value={basicInfo.confirmPassword}
                                            onChange={handleBasicInfoChange}
                                            placeholder='••••••••'
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                </div>
                                <p className='register-element text-xs text-text-secondary -mt-2'>
                                    {t("auth.passwordHint") ||
                                        "Min 8 chars, 1 uppercase, 1 number, 1 special character"}
                                </p>

                                <div className='register-element grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.phone") || "Phone"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='tel'
                                            name='phone'
                                            value={basicInfo.phone}
                                            onChange={handleBasicInfoChange}
                                            placeholder='+880 1XXX-XXXXXX'
                                            className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("phone")} rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all`}
                                        />
                                        <AvailabilityHint field='phone' />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium mb-2'>
                                            {t("auth.dateOfBirth") ||
                                                "Date of Birth"}{" "}
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type='date'
                                            name='dateOfBirth'
                                            value={basicInfo.dateOfBirth}
                                            onChange={handleBasicInfoChange}
                                            className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                                        />
                                    </div>
                                </div>

                                {/* Gender */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.gender") || "Gender"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <select
                                        name='gender'
                                        value={basicInfo.gender}
                                        onChange={handleBasicInfoChange}
                                        className='w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all'
                                    >
                                        <option value=''>
                                            {t("auth.selectGender") ||
                                                "Select Gender"}
                                        </option>
                                        <option value='MALE'>
                                            {t("auth.genderMale") || "Male"}
                                        </option>
                                        <option value='FEMALE'>
                                            {t("auth.genderFemale") || "Female"}
                                        </option>
                                        <option value='OTHER'>
                                            {t("auth.genderOther") || "Other"}
                                        </option>
                                    </select>
                                </div>

                                {/* Terms & Conditions */}
                                <div className='register-element'>
                                    <label className='flex items-start gap-3 cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            checked={termsAccepted}
                                            onChange={(e) => {
                                                setTermsAccepted(
                                                    e.target.checked,
                                                );
                                            }}
                                            className='w-5 h-5 mt-0.5 rounded border-border text-purple-500 focus:ring-purple-500'
                                        />
                                        <span className='text-sm text-text-secondary'>
                                            {t("auth.agreeTerms") ||
                                                "I agree to the"}{" "}
                                            <Link
                                                href='/terms'
                                                className='text-purple-500 hover:underline'
                                            >
                                                {t("auth.termsLink") ||
                                                    "Terms of Service"}
                                            </Link>{" "}
                                            {t("auth.and") || "and"}{" "}
                                            <Link
                                                href='/privacy'
                                                className='text-purple-500 hover:underline'
                                            >
                                                {t("auth.privacyLink") ||
                                                    "Privacy Policy"}
                                            </Link>
                                        </span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ===== STEP 2: PERSONAL DETAILS / ADDRESS ===== */}
                        {step === 2 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.personalDetails") ||
                                        "Personal Details"}
                                </h2>

                                {/* Present Address */}
                                <div className='register-element'>
                                    <h3 className='text-lg font-semibold text-purple-500 mb-3 flex items-center gap-2'>
                                        🏠{" "}
                                        {t("auth.presentAddress") ||
                                            "Present Address"}
                                    </h3>
                                </div>
                                {renderAddressFields(
                                    "present",
                                    presentAddress,
                                    handlePresentAddressChange,
                                )}

                                {/* Permanent Address */}
                                <div className='register-element border-t border-border pt-4 mt-6'>
                                    <h3 className='text-lg font-semibold text-purple-500 mb-3 flex items-center gap-2'>
                                        🏡{" "}
                                        {t("auth.permanentAddress") ||
                                            "Permanent Address"}
                                    </h3>
                                    <label className='flex items-center gap-3 cursor-pointer mb-4'>
                                        <input
                                            type='checkbox'
                                            checked={sameAsPresentAddress}
                                            onChange={handleSameAddressToggle}
                                            className='w-5 h-5 rounded border-border text-purple-500 focus:ring-purple-500'
                                        />
                                        <span className='text-sm text-text-secondary'>
                                            {t("auth.sameAsPresentAddress") ||
                                                "Same as present address"}
                                        </span>
                                    </label>
                                </div>

                                {!sameAsPresentAddress &&
                                    renderAddressFields(
                                        "permanent",
                                        permanentAddress,
                                        handlePermanentAddressChange,
                                    )}
                            </div>
                        )}

                        {/* ===== STEP 3: NID VERIFICATION ===== */}
                        {step === 3 && (
                            <div className='space-y-4'>
                                <h2
                                    className='register-element text-2xl font-bold mb-4'
                                    style={{fontFamily: "var(--font-logo)"}}
                                >
                                    {t("auth.nidVerification") ||
                                        "NID Verification"}
                                </h2>

                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.nidNumber") || "NID Number"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='nidNumber'
                                        value={nidData.nidNumber}
                                        onChange={handleNidChange}
                                        placeholder={
                                            t("auth.nidPlaceholder") ||
                                            "Enter 10 or 17 digit NID number"
                                        }
                                        className={`w-full px-4 py-3 bg-surface border ${getInputBorderClass("nid_number")} rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all`}
                                    />
                                    <AvailabilityHint field='nid_number' />
                                    <p className='text-xs text-text-secondary mt-1'>
                                        {t("auth.nidHint") ||
                                            "Your National ID card number (10 or 17 digits)"}
                                    </p>
                                </div>

                                {/* NID Front Image */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.nidFrontImage") ||
                                            "NID Front Image"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    {nidFrontPreview ? (
                                        <div className='relative rounded-xl border border-border overflow-hidden bg-surface'>
                                            <Image
                                                src={nidFrontPreview}
                                                alt='NID Front'
                                                width={400}
                                                height={250}
                                                className='w-full h-48 object-cover'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    removeImage("front")
                                                }
                                                className='absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors'
                                            >
                                                ✕
                                            </button>
                                            <div className='p-2 text-center text-xs text-text-secondary'>
                                                {nidFrontImage?.name}
                                            </div>
                                        </div>
                                    ) : (
                                        <label className='flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-purple-500 hover:bg-purple-500/5 transition-all'>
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
                                                {t("auth.uploadNidFront") ||
                                                    "Upload NID Front"}
                                            </span>
                                            <span className='text-xs text-text-secondary mt-1'>
                                                JPG/PNG, max 5MB
                                            </span>
                                            <input
                                                type='file'
                                                accept='image/jpeg,image/png,image/jpg'
                                                onChange={handleImageUpload(
                                                    "front",
                                                )}
                                                className='hidden'
                                            />
                                        </label>
                                    )}
                                </div>

                                {/* NID Back Image */}
                                <div className='register-element'>
                                    <label className='block text-sm font-medium mb-2'>
                                        {t("auth.nidBackImage") ||
                                            "NID Back Image"}{" "}
                                        <span className='text-red-500'>*</span>
                                    </label>
                                    {nidBackPreview ? (
                                        <div className='relative rounded-xl border border-border overflow-hidden bg-surface'>
                                            <Image
                                                src={nidBackPreview}
                                                alt='NID Back'
                                                width={400}
                                                height={250}
                                                className='w-full h-48 object-cover'
                                            />
                                            <button
                                                type='button'
                                                onClick={() =>
                                                    removeImage("back")
                                                }
                                                className='absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors'
                                            >
                                                ✕
                                            </button>
                                            <div className='p-2 text-center text-xs text-text-secondary'>
                                                {nidBackImage?.name}
                                            </div>
                                        </div>
                                    ) : (
                                        <label className='flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-purple-500 hover:bg-purple-500/5 transition-all'>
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
                                                {t("auth.uploadNidBack") ||
                                                    "Upload NID Back"}
                                            </span>
                                            <span className='text-xs text-text-secondary mt-1'>
                                                JPG/PNG, max 5MB
                                            </span>
                                            <input
                                                type='file'
                                                accept='image/jpeg,image/png,image/jpg'
                                                onChange={handleImageUpload(
                                                    "back",
                                                )}
                                                className='hidden'
                                            />
                                        </label>
                                    )}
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
                                    className='flex-1 py-4 bg-linear-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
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
                                    className='flex-1 py-4 bg-linear-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0'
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
                            className='text-purple-500 font-semibold hover:underline'
                        >
                            {t("auth.signIn") || "Sign In"}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
