"use client";

import {useEffect, useState, useCallback, useMemo, useRef} from "react";
import dynamic from "next/dynamic";
import {toast} from "react-toastify";
import {ChatWithShopButton} from "@/components/chat";
import {useUserStore} from "@/store/userStore";

// ── Lazy-load the map (Leaflet needs window) ────────────
const ShopMap = dynamic(() => import("./ShopMap"), {ssr: false});

// ═══════════════════════════════════════════════════════════
// Icons
// ═══════════════════════════════════════════════════════════
const SearchIcon = () => (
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
            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
        />
    </svg>
);
const StarIcon = ({filled}) => (
    <svg
        className={`w-4 h-4 ${filled ? "text-yellow-400 fill-yellow-400" : "text-gray-500"}`}
        viewBox='0 0 24 24'
        stroke='currentColor'
        fill='none'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
        />
    </svg>
);
const HeartIcon = ({filled}) => (
    <svg
        className={`w-4 h-4 transition-colors ${filled ? "text-red-400 fill-red-400" : "text-text-secondary"}`}
        viewBox='0 0 24 24'
        stroke='currentColor'
        fill={filled ? "currentColor" : "none"}
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z'
        />
    </svg>
);
const MapPinIcon = () => (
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
            d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
        />
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
        />
    </svg>
);
const GridIcon = () => (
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
            d='M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z'
        />
    </svg>
);
const MapIcon = () => (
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
            d='M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7'
        />
    </svg>
);
const XIcon = () => (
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
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);
const ClockIcon = () => (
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
            d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);
const PhoneIcon = () => (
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
            d='M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
        />
    </svg>
);
const CreditIcon = () => (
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
            d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
        />
    </svg>
);
const LocateIcon = () => (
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
            d='M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z'
        />
    </svg>
);

// ═══════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════
function formatCurrency(n) {
    return `৳${(n || 0).toLocaleString("en-BD")}`;
}

const CATEGORY_ICONS = {
    grocery: "🛒",
    groceries: "🛒",
    pharma: "💊",
    pharmacy: "💊",
    medicine: "💊",
    electro: "📱",
    tech: "📱",
    electronics: "📱",
    cloth: "👗",
    fashion: "👗",
    clothing: "👗",
    restaurant: "🍜",
    food: "🍜",
    hardware: "🔧",
    bakery: "🍰",
    stationery: "📝",
    cosmetics: "💄",
    furniture: "🪑",
    jewelry: "💍",
    "mobile services": "📶",
    mobile: "📶",
    other: "🏪",
};

// Map Feather/Lucide icon name strings (from DB shop_types.icon) to emojis
const ICON_NAME_MAP = {
    "shopping-cart": "🛒",
    activity: "💊",
    smartphone: "📱",
    "shopping-bag": "👗",
    wifi: "📶",
    coffee: "🍰",
    tool: "🔧",
    book: "📝",
    award: "🍜",
    grid: "🏪",
};

function resolveIcon(iconName) {
    if (!iconName) return null;
    return ICON_NAME_MAP[iconName] || null;
}

function getCategoryEmoji(category) {
    const cat = (category || "").toLowerCase();
    for (const [key, emoji] of Object.entries(CATEGORY_ICONS)) {
        if (cat.includes(key)) return emoji;
    }
    return "🏪";
}

function renderStars(rating) {
    return (
        <div className='flex items-center gap-0.5'>
            {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon key={i} filled={i <= Math.round(rating)} />
            ))}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Skeleton Card
// ═══════════════════════════════════════════════════════════
function ShopCardSkeleton() {
    return (
        <div className='bg-surface rounded-2xl border border-border p-5 animate-pulse'>
            <div className='flex items-start gap-4 mb-4'>
                <div className='w-14 h-14 rounded-xl bg-surface-alt' />
                <div className='flex-1 space-y-2'>
                    <div className='h-4 bg-surface-alt rounded w-3/4' />
                    <div className='h-3 bg-surface-alt rounded w-1/2' />
                </div>
            </div>
            <div className='space-y-2 mb-4'>
                <div className='h-3 bg-surface-alt rounded w-full' />
                <div className='h-3 bg-surface-alt rounded w-2/3' />
            </div>
            <div className='flex gap-2'>
                <div className='h-9 bg-surface-alt rounded-xl flex-1' />
                <div className='h-9 bg-surface-alt rounded-xl flex-1' />
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Shop Detail Modal
// ═══════════════════════════════════════════════════════════
function ShopDetailModal({shopId, onClose, user}) {
    const {
        fetchShopDetail,
        fetchShopCreditPolicy,
        fetchShopReviews,
        addToFavorites,
        removeFromFavorites,
        createReview,
    } = useUserStore();
    const [shop, setShop] = useState(null);
    const [creditPolicy, setCreditPolicy] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("info");
    const [favLoading, setFavLoading] = useState(false);

    // Review form
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [reviewAnon, setReviewAnon] = useState(false);
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    useEffect(() => {
        if (!shopId) return;
        (async () => {
            setLoading(true);
            const [detail, policy, revs] = await Promise.all([
                fetchShopDetail(shopId),
                fetchShopCreditPolicy(shopId),
                fetchShopReviews(shopId, {limit: 5}),
            ]);
            setShop(detail);
            setCreditPolicy(policy);
            setReviews(revs || []);
            setLoading(false);
        })();
    }, [shopId, fetchShopDetail, fetchShopCreditPolicy, fetchShopReviews]);

    if (!shopId) return null;

    const handleToggleFavorite = async () => {
        if (!shop) return;
        setFavLoading(true);
        if (shop.is_favorited) {
            await removeFromFavorites(shop.id);
            setShop((s) => ({...s, is_favorited: false}));
            toast.success("Removed from favorites");
        } else {
            await addToFavorites(shop.id);
            setShop((s) => ({...s, is_favorited: true}));
            toast.success("Added to favorites!");
        }
        setFavLoading(false);
    };

    const handleSubmitReview = async () => {
        if (reviewRating < 1) return toast.error("Please select a rating");
        if (reviewText.trim().length < 10)
            return toast.error("Review must be at least 10 characters");
        setReviewSubmitting(true);
        const result = await createReview(shopId, {
            rating: reviewRating,
            review_text: reviewText.trim(),
            is_anonymous: reviewAnon,
        });
        setReviewSubmitting(false);
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Review submitted!");
            setShowReviewForm(false);
            setReviewRating(0);
            setReviewText("");
            // Refresh reviews
            const revs = await fetchShopReviews(shopId, {limit: 5});
            setReviews(revs || []);
        }
    };

    const sections = [
        {id: "info", label: "Info"},
        {id: "credit", label: "Credit"},
        {id: "reviews", label: "Reviews"},
    ];

    const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-0 right-0 sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full h-full sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-2xl bg-surface sm:rounded-2xl border-l sm:border border-border z-101 overflow-y-auto'>
                {loading ? (
                    <div className='p-12 flex items-center justify-center'>
                        <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                ) : !shop ? (
                    <div className='p-12 text-center'>
                        <p className='text-text-secondary'>Shop not found</p>
                        <button
                            onClick={onClose}
                            className='mt-4 text-purple-400'
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className='relative p-6 bg-linear-to-br from-purple-500/20 via-blue-500/10 to-transparent'>
                            <button
                                onClick={onClose}
                                className='absolute top-4 right-4 p-2 hover:bg-surface-alt rounded-xl transition-colors'
                            >
                                <XIcon />
                            </button>
                            <div className='flex items-start gap-4'>
                                <div className='w-16 h-16 rounded-2xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-3xl shadow-lg'>
                                    {resolveIcon(shop.shop_type_icon) ||
                                        getCategoryEmoji(shop.shop_type)}
                                </div>
                                <div className='flex-1'>
                                    <h2 className='text-xl font-bold'>
                                        {shop.shop_name}
                                    </h2>
                                    <p className='text-sm text-text-secondary capitalize'>
                                        {shop.shop_type}
                                    </p>
                                    <div className='flex items-center gap-3 mt-2'>
                                        <div className='flex items-center gap-1'>
                                            {renderStars(shop.avg_rating)}
                                            <span className='text-sm font-medium ml-1'>
                                                {Number(
                                                    shop.avg_rating,
                                                ).toFixed(1)}
                                            </span>
                                            <span className='text-xs text-text-secondary'>
                                                ({shop.review_count})
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className='flex gap-2 mt-4'>
                                <button
                                    onClick={handleToggleFavorite}
                                    disabled={favLoading}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                                        shop.is_favorited
                                            ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                            : "bg-surface-alt border border-border hover:border-purple-500/50"
                                    }`}
                                >
                                    <HeartIcon filled={shop.is_favorited} />
                                    {favLoading
                                        ? "..."
                                        : shop.is_favorited
                                          ? "Favorited"
                                          : "Favorite"}
                                </button>
                                <ChatWithShopButton
                                    shopId={shop.id}
                                    shopName={shop.shop_name}
                                    currentUserId={user?.id}
                                    variant='secondary'
                                />
                            </div>
                        </div>

                        {/* Section tabs */}
                        <div className='flex border-b border-border px-6'>
                            {sections.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setActiveSection(s.id)}
                                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                                        activeSection === s.id
                                            ? "border-purple-500 text-purple-400"
                                            : "border-transparent text-text-secondary hover:text-text"
                                    }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        <div className='p-6 space-y-5'>
                            {/* ─── Info Section ─── */}
                            {activeSection === "info" && (
                                <>
                                    {/* Address & Contact */}
                                    <div className='space-y-3'>
                                        <div className='flex items-start gap-3 text-sm'>
                                            <MapPinIcon />
                                            <span>
                                                {[
                                                    shop.detailed_address,
                                                    shop.thana_name,
                                                    shop.district_name,
                                                    shop.division_name,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </span>
                                        </div>
                                        {shop.shop_phone && (
                                            <div className='flex items-center gap-3 text-sm'>
                                                <PhoneIcon />
                                                <a
                                                    href={`tel:${shop.shop_phone}`}
                                                    className='text-purple-400 hover:underline'
                                                >
                                                    {shop.shop_phone}
                                                </a>
                                            </div>
                                        )}
                                        <div className='flex items-center gap-3 text-sm text-text-secondary'>
                                            <ClockIcon />
                                            <span>
                                                Member since{" "}
                                                {new Date(
                                                    shop.member_since,
                                                ).toLocaleDateString("en-US", {
                                                    month: "long",
                                                    year: "numeric",
                                                })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className='grid grid-cols-3 gap-3'>
                                        {[
                                            {
                                                label: "Customers",
                                                value:
                                                    shop.total_customers || 0,
                                            },
                                            {
                                                label: "Transactions",
                                                value:
                                                    shop.total_transactions ||
                                                    0,
                                            },
                                            {
                                                label: "Reviews",
                                                value: shop.review_count || 0,
                                            },
                                        ].map((s) => (
                                            <div
                                                key={s.label}
                                                className='p-3 bg-surface-alt rounded-xl text-center'
                                            >
                                                <p className='text-lg font-bold'>
                                                    {Number(
                                                        s.value,
                                                    ).toLocaleString()}
                                                </p>
                                                <p className='text-xs text-text-secondary'>
                                                    {s.label}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Working Hours */}
                                    {shop.working_hours?.length > 0 && (
                                        <div>
                                            <h4 className='font-semibold text-sm mb-3 flex items-center gap-2'>
                                                <ClockIcon /> Working Hours
                                            </h4>
                                            <div className='space-y-1'>
                                                {shop.working_hours.map(
                                                    (wh) => (
                                                        <div
                                                            key={wh.day_of_week}
                                                            className={`flex justify-between text-sm px-3 py-2 rounded-lg ${
                                                                new Date().getDay() ===
                                                                dayNames.indexOf(
                                                                    wh.day_of_week,
                                                                )
                                                                    ? "bg-purple-500/10 font-medium"
                                                                    : ""
                                                            }`}
                                                        >
                                                            <span>
                                                                {wh.day_of_week}
                                                            </span>
                                                            <span
                                                                className={
                                                                    wh.is_open
                                                                        ? ""
                                                                        : "text-red-400"
                                                                }
                                                            >
                                                                {wh.is_open
                                                                    ? `${wh.open_time?.slice(0, 5)} - ${wh.close_time?.slice(0, 5)}`
                                                                    : "Closed"}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Mini map */}
                                    {shop.latitude && shop.longitude && (
                                        <div className='rounded-xl overflow-hidden border border-border h-40 relative'>
                                            <ShopMap
                                                shops={[shop]}
                                                center={[
                                                    parseFloat(shop.latitude),
                                                    parseFloat(shop.longitude),
                                                ]}
                                                zoom={15}
                                                height='100%'
                                                interactive={false}
                                            />
                                        </div>
                                    )}
                                </>
                            )}

                            {/* ─── Credit Policy Section ─── */}
                            {activeSection === "credit" && (
                                <>
                                    {creditPolicy ? (
                                        <div className='space-y-4'>
                                            <div className='grid grid-cols-2 gap-3'>
                                                {[
                                                    {
                                                        label: "Max Credit",
                                                        value: formatCurrency(
                                                            creditPolicy.max_due_amount,
                                                        ),
                                                        icon: "💰",
                                                    },
                                                    {
                                                        label: "Due Period",
                                                        value: `${creditPolicy.due_days} days`,
                                                        icon: "📅",
                                                    },
                                                    {
                                                        label: "Min Score",
                                                        value:
                                                            creditPolicy.min_credit_score ||
                                                            "N/A",
                                                        icon: "📊",
                                                    },
                                                    {
                                                        label: "Partial Pay",
                                                        value: creditPolicy.partial_payment_allowed
                                                            ? "Yes"
                                                            : "No",
                                                        icon: creditPolicy.partial_payment_allowed
                                                            ? "✅"
                                                            : "❌",
                                                    },
                                                ].map((item) => (
                                                    <div
                                                        key={item.label}
                                                        className='p-4 bg-surface-alt rounded-xl'
                                                    >
                                                        <p className='text-xs text-text-secondary mb-1'>
                                                            {item.icon}{" "}
                                                            {item.label}
                                                        </p>
                                                        <p className='font-semibold'>
                                                            {item.value}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                            {creditPolicy.late_fee && (
                                                <div className='p-4 bg-red-500/10 border border-red-500/20 rounded-xl'>
                                                    <p className='text-sm font-medium text-red-400 mb-1'>
                                                        Late Fee Policy
                                                    </p>
                                                    <p className='text-sm text-text-secondary'>
                                                        {creditPolicy.late_fee
                                                            .type ===
                                                        "PERCENTAGE"
                                                            ? `${creditPolicy.late_fee.value}% per day`
                                                            : `${formatCurrency(creditPolicy.late_fee.value)} flat fee`}
                                                        {creditPolicy.late_fee
                                                            .grace_period_days >
                                                            0 &&
                                                            ` (after ${creditPolicy.late_fee.grace_period_days} day grace period)`}
                                                    </p>
                                                </div>
                                            )}
                                            {creditPolicy.auto_reminder && (
                                                <div className='p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl'>
                                                    <p className='text-sm'>
                                                        <span className='text-blue-400 font-medium'>
                                                            Auto Reminder
                                                        </span>{" "}
                                                        — sent{" "}
                                                        {
                                                            creditPolicy.reminder_days_before
                                                        }{" "}
                                                        days before due
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className='text-center p-8 text-text-secondary'>
                                            <CreditIcon />
                                            <p className='text-sm mt-2'>
                                                Credit policy not available
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* ─── Reviews Section ─── */}
                            {activeSection === "reviews" && (
                                <>
                                    {/* Rating summary */}
                                    <div className='flex items-center gap-6 p-4 bg-surface-alt rounded-xl'>
                                        <div className='text-center'>
                                            <p className='text-3xl font-bold'>
                                                {Number(
                                                    shop.avg_rating,
                                                ).toFixed(1)}
                                            </p>
                                            {renderStars(shop.avg_rating)}
                                            <p className='text-xs text-text-secondary mt-1'>
                                                {shop.review_count} reviews
                                            </p>
                                        </div>
                                        <div className='flex-1 space-y-1'>
                                            {[5, 4, 3, 2, 1].map((star) => {
                                                const count =
                                                    shop.positive_reviews &&
                                                    star >= 4
                                                        ? shop.positive_reviews
                                                        : shop.negative_reviews &&
                                                            star <= 2
                                                          ? shop.negative_reviews
                                                          : 0;
                                                const pct =
                                                    shop.review_count > 0
                                                        ? (count /
                                                              shop.review_count) *
                                                          100
                                                        : 0;
                                                return (
                                                    <div
                                                        key={star}
                                                        className='flex items-center gap-2 text-xs'
                                                    >
                                                        <span className='w-3'>
                                                            {star}
                                                        </span>
                                                        <div className='flex-1 h-1.5 bg-surface rounded-full overflow-hidden'>
                                                            <div
                                                                className='h-full bg-yellow-400 rounded-full'
                                                                style={{
                                                                    width: `${pct}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Write review button */}
                                    {!showReviewForm && (
                                        <button
                                            onClick={() =>
                                                setShowReviewForm(true)
                                            }
                                            className='w-full py-3 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-all'
                                        >
                                            Write a Review
                                        </button>
                                    )}

                                    {/* Review form */}
                                    {showReviewForm && (
                                        <div className='p-4 bg-surface-alt rounded-xl border border-border space-y-3'>
                                            <p className='font-medium text-sm'>
                                                Your Review
                                            </p>
                                            <div className='flex items-center gap-1'>
                                                {[1, 2, 3, 4, 5].map((i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() =>
                                                            setReviewRating(i)
                                                        }
                                                        className='p-1 transition-transform hover:scale-110'
                                                    >
                                                        <StarIcon
                                                            filled={
                                                                i <=
                                                                reviewRating
                                                            }
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                            <textarea
                                                value={reviewText}
                                                onChange={(e) =>
                                                    setReviewText(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder='Share your experience (min. 10 characters)...'
                                                rows={3}
                                                className='w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-purple-500 resize-none'
                                            />
                                            <label className='flex items-center gap-2 text-sm text-text-secondary cursor-pointer'>
                                                <input
                                                    type='checkbox'
                                                    checked={reviewAnon}
                                                    onChange={(e) =>
                                                        setReviewAnon(
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className='rounded border-border'
                                                />
                                                Post anonymously
                                            </label>
                                            <div className='flex gap-2'>
                                                <button
                                                    onClick={() =>
                                                        setShowReviewForm(false)
                                                    }
                                                    className='flex-1 py-2 border border-border rounded-xl text-sm hover:bg-surface transition-all'
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSubmitReview}
                                                    disabled={
                                                        reviewRating < 1 ||
                                                        reviewText.trim()
                                                            .length < 10 ||
                                                        reviewSubmitting
                                                    }
                                                    className='flex-1 py-2 bg-purple-500 text-white rounded-xl text-sm font-medium disabled:opacity-50 hover:bg-purple-600 transition-all'
                                                >
                                                    {reviewSubmitting
                                                        ? "Submitting..."
                                                        : "Submit"}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Reviews list */}
                                    {reviews.length > 0 ? (
                                        <div className='space-y-3'>
                                            {reviews.map((r) => (
                                                <div
                                                    key={r.review_id}
                                                    className='p-4 bg-surface-alt rounded-xl'
                                                >
                                                    <div className='flex items-start justify-between mb-2'>
                                                        <div>
                                                            <p className='font-medium text-sm'>
                                                                {r.is_anonymous
                                                                    ? "Anonymous"
                                                                    : r.reviewer_name ||
                                                                      "User"}
                                                            </p>
                                                            <div className='flex items-center gap-1 mt-0.5'>
                                                                {renderStars(
                                                                    r.rating,
                                                                )}
                                                            </div>
                                                        </div>
                                                        <span className='text-xs text-text-secondary'>
                                                            {new Date(
                                                                r.created_at,
                                                            ).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    {r.review_text && (
                                                        <p className='text-sm text-text-secondary'>
                                                            {r.review_text}
                                                        </p>
                                                    )}
                                                    {r.response_text && (
                                                        <div className='mt-3 p-3 bg-surface rounded-lg border-l-2 border-purple-500'>
                                                            <p className='text-xs font-medium text-purple-400 mb-1'>
                                                                Shop Response
                                                            </p>
                                                            <p className='text-sm text-text-secondary'>
                                                                {
                                                                    r.response_text
                                                                }
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className='text-center text-sm text-text-secondary py-4'>
                                            No reviews yet. Be the first!
                                        </p>
                                    )}
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Shop Card
// ═══════════════════════════════════════════════════════════
function ShopCard({
    shop,
    user,
    onViewDetail,
    onToggleFavorite,
    isFavorited,
    favLoading,
}) {
    const shopId = shop.shop_id || shop.id;
    const shopName = shop.shop_name || shop.name || "Shop";
    const category = shop.shop_type || shop.category || shop.type || "General";
    const rating = Number(
        shop.average_rating || shop.avg_rating || shop.rating || 0,
    );
    const reviewCount = shop.review_count || 0;
    const address = shop.detailed_address || shop.address || "";
    const district = shop.district_name || "";
    const thana = shop.thana_name || "";
    const dueBalance = shop.due_balance || shop.current_due_balance || 0;
    const distance = shop.distance_km;

    return (
        <div className='bg-surface rounded-2xl border border-border hover:border-purple-500/30 transition-all group overflow-hidden'>
            {/* Top accent bar */}
            <div className='h-1 bg-linear-to-r from-purple-500 to-purple-400 opacity-60 group-hover:opacity-100 transition-opacity' />

            <div className='p-5'>
                <div className='flex items-start gap-4 mb-4'>
                    <div className='w-14 h-14 rounded-xl bg-linear-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center text-2xl border border-border group-hover:scale-105 transition-transform'>
                        {resolveIcon(shop.shop_type_icon) ||
                            getCategoryEmoji(category)}
                    </div>
                    <div className='flex-1 min-w-0'>
                        <h3 className='font-semibold truncate'>{shopName}</h3>
                        <p className='text-sm text-text-secondary capitalize'>
                            {category}
                        </p>
                        <div className='flex items-center gap-2 mt-1'>
                            <div className='flex items-center gap-0.5'>
                                <StarIcon filled />
                                <span className='text-sm font-medium'>
                                    {rating > 0 ? rating.toFixed(1) : "N/A"}
                                </span>
                            </div>
                            {reviewCount > 0 && (
                                <span className='text-xs text-text-secondary'>
                                    ({reviewCount})
                                </span>
                            )}
                            {distance != null && (
                                <span className='text-xs text-blue-400 ml-auto flex items-center gap-1'>
                                    <MapPinIcon /> {distance.toFixed(1)} km
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={() => onToggleFavorite(shopId, isFavorited)}
                        disabled={favLoading === shopId}
                        className='p-2 hover:bg-surface-alt rounded-lg transition-all'
                    >
                        <HeartIcon filled={isFavorited} />
                    </button>
                </div>

                {/* Address */}
                {(address || district) && (
                    <p className='text-xs text-text-secondary mb-3 flex items-start gap-1.5 line-clamp-2'>
                        <span className='mt-0.5 shrink-0'>
                            <MapPinIcon />
                        </span>
                        {address ? address.split(",")[0] : ""}
                        {district && `, ${district}`}
                    </p>
                )}

                {/* Due balance */}
                {dueBalance > 0 && (
                    <div className='flex items-center justify-between px-3 py-2 bg-amber-500/10 rounded-lg mb-3'>
                        <span className='text-xs text-text-secondary'>
                            Due Balance
                        </span>
                        <span className='text-sm font-semibold text-amber-400'>
                            {formatCurrency(dueBalance)}
                        </span>
                    </div>
                )}

                {/* Actions */}
                <div className='flex gap-2'>
                    <button
                        onClick={() => onViewDetail(shopId)}
                        className='flex-1 py-2.5 bg-purple-500/10 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/20 transition-all'
                    >
                        View Details
                    </button>
                    <ChatWithShopButton
                        shopId={shopId}
                        shopName={shopName}
                        currentUserId={user?.id}
                        variant='secondary'
                        className='flex-1'
                    />
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Main Tab Component
// ═══════════════════════════════════════════════════════════
export function UserShopsTab({user}) {
    const {
        favoriteShops,
        favoriteShopsLoading,
        fetchFavoriteShops,
        addToFavorites,
        removeFromFavorites,
        searchShops,
        shopSearchResults,
        shopSearchLoading,
        browseShops,
        fetchNearbyShops,
        nearbyShops,
        nearbyShopsLoading,
        shopCategories,
        fetchShopCategories,
    } = useUserStore();

    // View mode: "favorites" | "discover" | "map" | "nearby"
    const [viewMode, setViewMode] = useState("favorites");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [detailShopId, setDetailShopId] = useState(null);
    const [favLoading, setFavLoading] = useState(null);
    const [discoverShops, setDiscoverShops] = useState(null);
    const [browseLoading, setBrowseLoading] = useState(false);
    const [userLocation, setUserLocation] = useState(null);
    const [locationError, setLocationError] = useState(null);
    const [gettingLocation, setGettingLocation] = useState(false);
    const searchTimeoutRef = useRef(null);
    const discoverLoadedRef = useRef(false);

    useEffect(() => {
        fetchFavoriteShops();
        fetchShopCategories();
    }, [fetchFavoriteShops, fetchShopCategories]);

    // Load discover shops on initial tab switch (guarded by ref to prevent infinite loop)
    useEffect(() => {
        if (viewMode === "discover" && !discoverLoadedRef.current) {
            discoverLoadedRef.current = true;
            browseShops({limit: 20, sortBy: "rating", sortOrder: "DESC"}).then(
                (r) => {
                    setDiscoverShops(r.shops || []);
                },
            );
        }
    }, [viewMode, browseShops]);

    // User geolocation
    const getUserLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setLocationError("Geolocation not supported");
            return;
        }
        setGettingLocation(true);
        setLocationError(null);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const loc = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                };
                setUserLocation(loc);
                setGettingLocation(false);
                fetchNearbyShops(loc.lat, loc.lng, 10);
            },
            (err) => {
                setLocationError(err.message || "Location access denied");
                setGettingLocation(false);
            },
            {enableHighAccuracy: true, timeout: 10000},
        );
    }, [fetchNearbyShops]);

    // Search with debounce
    const handleSearch = (val) => {
        setSearchQuery(val);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => {
            if (val.length >= 2) {
                searchShops({q: val, limit: 20});
            } else if (val.length === 0 && viewMode === "discover") {
                setBrowseLoading(true);
                browseShops({
                    limit: 20,
                    sortBy: "rating",
                    sortOrder: "DESC",
                    ...(selectedCategory && {shopTypeId: selectedCategory}),
                }).then((r) => {
                    setDiscoverShops(r.shops || []);
                    setBrowseLoading(false);
                });
            }
        }, 400);
    };

    const handleCategoryFilter = (catId) => {
        setSelectedCategory(catId);
        setBrowseLoading(true);
        const params = {
            limit: 20,
            sortBy: "rating",
            sortOrder: "DESC",
            ...(catId && {shopTypeId: catId}),
        };
        browseShops(params).then((r) => {
            setDiscoverShops(r.shops || []);
            setBrowseLoading(false);
        });
    };

    const handleToggleFavorite = async (shopId, currentlyFavorited) => {
        setFavLoading(shopId);
        if (currentlyFavorited) {
            await removeFromFavorites(shopId);
            toast.success("Removed from favorites");
        } else {
            await addToFavorites(shopId);
            toast.success("Added to favorites!");
        }
        setFavLoading(null);
    };

    // Determine which shops to show on a list
    const displayShops = useMemo(() => {
        if (viewMode === "favorites") return favoriteShops;
        if (viewMode === "nearby") return nearbyShops;
        if (searchQuery.length >= 2) return shopSearchResults;
        return discoverShops || [];
    }, [
        viewMode,
        favoriteShops,
        nearbyShops,
        shopSearchResults,
        searchQuery,
        discoverShops,
    ]);

    // All shops with coordinates for the map
    const mapShops = useMemo(() => {
        const all =
            viewMode === "nearby"
                ? nearbyShops
                : viewMode === "favorites"
                  ? favoriteShops
                  : searchQuery.length >= 2
                    ? shopSearchResults
                    : discoverShops || [];
        return all.filter((s) => {
            const lat = parseFloat(s.latitude);
            const lng = parseFloat(s.longitude);
            return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
        });
    }, [
        viewMode,
        nearbyShops,
        favoriteShops,
        shopSearchResults,
        discoverShops,
        searchQuery,
    ]);

    const favoriteIds = useMemo(() => {
        return new Set(favoriteShops.map((s) => s.shop_id || s.id));
    }, [favoriteShops]);

    const isLoading =
        viewMode === "favorites"
            ? favoriteShopsLoading
            : viewMode === "nearby"
              ? nearbyShopsLoading
              : searchQuery.length >= 2
                ? shopSearchLoading
                : browseLoading ||
                  (viewMode === "discover" && discoverShops === null);

    const viewModes = [
        {
            id: "favorites",
            label: "Favorites",
            icon: <HeartIcon filled />,
            count: favoriteShops.length,
        },
        {id: "discover", label: "Discover", icon: <GridIcon />},
        {id: "map", label: "Map View", icon: <MapIcon />},
        {id: "nearby", label: "Nearby", icon: <MapPinIcon />},
    ];

    return (
        <div className='space-y-6'>
            {/* ═══ View Mode Tabs ═══ */}
            <div className='flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar'>
                {viewModes.map((mode) => (
                    <button
                        key={mode.id}
                        onClick={() => {
                            setViewMode(mode.id);
                            if (mode.id === "nearby" && !userLocation)
                                getUserLocation();
                        }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                            viewMode === mode.id
                                ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
                                : "bg-surface border border-border hover:border-purple-500/50"
                        }`}
                    >
                        {mode.icon}
                        {mode.label}
                        {mode.count != null && mode.count > 0 && (
                            <span
                                className={`px-1.5 py-0.5 rounded-full text-xs ${
                                    viewMode === mode.id
                                        ? "bg-white/20"
                                        : "bg-purple-500/20 text-purple-400"
                                }`}
                            >
                                {mode.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ═══ Search & Category Bar (Discover / Map) ═══ */}
            {(viewMode === "discover" || viewMode === "map") && (
                <div className='space-y-3'>
                    <div className='relative'>
                        <span className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
                            <SearchIcon />
                        </span>
                        <input
                            type='text'
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder='Search shops by name, category...'
                            className='w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-purple-500 transition-colors'
                        />
                    </div>
                    {shopCategories.length > 0 && (
                        <div className='flex gap-2 overflow-x-auto pb-1 no-scrollbar'>
                            <button
                                onClick={() => handleCategoryFilter("")}
                                className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                                    !selectedCategory
                                        ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                        : "bg-surface-alt border border-border hover:border-purple-500/50"
                                }`}
                            >
                                All
                            </button>
                            {shopCategories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => handleCategoryFilter(cat.id)}
                                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                                        selectedCategory === cat.id
                                            ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                            : "bg-surface-alt border border-border hover:border-purple-500/50"
                                    }`}
                                >
                                    <span>
                                        {resolveIcon(cat.icon) ||
                                            getCategoryEmoji(cat.type_name)}
                                    </span>
                                    {cat.type_name}
                                    {cat.shop_count > 0 && (
                                        <span className='text-text-secondary'>
                                            ({cat.shop_count})
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ═══ Nearby Location Bar ═══ */}
            {viewMode === "nearby" && (
                <div className='flex items-center gap-3 p-4 bg-surface rounded-2xl border border-border'>
                    <button
                        onClick={getUserLocation}
                        disabled={gettingLocation}
                        className='flex items-center gap-2 px-4 py-2.5 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 disabled:opacity-50 transition-all'
                    >
                        {gettingLocation ? (
                            <div className='w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin' />
                        ) : (
                            <LocateIcon />
                        )}
                        {gettingLocation
                            ? "Getting location..."
                            : userLocation
                              ? "Refresh Location"
                              : "Enable Location"}
                    </button>
                    {userLocation && (
                        <p className='text-sm text-text-secondary'>
                            Showing shops within 10 km
                        </p>
                    )}
                    {locationError && (
                        <p className='text-sm text-red-400'>{locationError}</p>
                    )}
                </div>
            )}

            {/* ═══ Map View ═══ */}
            {(viewMode === "map" || viewMode === "nearby") && (
                <div
                    className='rounded-2xl overflow-hidden border border-border'
                    style={{height: 400}}
                >
                    <ShopMap
                        shops={mapShops}
                        center={
                            userLocation
                                ? [userLocation.lat, userLocation.lng]
                                : mapShops.length > 0
                                  ? [
                                        parseFloat(mapShops[0].latitude),
                                        parseFloat(mapShops[0].longitude),
                                    ]
                                  : [23.8103, 90.4125] // Dhaka default
                        }
                        zoom={userLocation ? 13 : 12}
                        height='100%'
                        onShopClick={(shopId) => setDetailShopId(shopId)}
                        userLocation={userLocation}
                    />
                </div>
            )}

            {/* ═══ Shop Grid ═══ */}
            {viewMode !== "map" && (
                <>
                    {isLoading ? (
                        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {[...Array(6)].map((_, i) => (
                                <ShopCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : displayShops.length === 0 ? (
                        <div className='text-center py-16 bg-surface rounded-2xl border border-border'>
                            <p className='text-5xl mb-4'>
                                {viewMode === "favorites"
                                    ? "⭐"
                                    : viewMode === "nearby"
                                      ? "📍"
                                      : "🔍"}
                            </p>
                            <h3 className='font-semibold text-lg mb-2'>
                                {viewMode === "favorites"
                                    ? "No Favorite Shops Yet"
                                    : viewMode === "nearby"
                                      ? userLocation
                                          ? "No shops nearby"
                                          : "Enable location to find nearby shops"
                                      : searchQuery.length >= 2
                                        ? `No shops found for "${searchQuery}"`
                                        : "Discover Partner Shops"}
                            </h3>
                            <p className='text-text-secondary text-sm max-w-md mx-auto'>
                                {viewMode === "favorites"
                                    ? "Switch to Discover tab to find and add shops to your favorites."
                                    : viewMode === "nearby"
                                      ? "Try expanding your search radius or check the Discover tab."
                                      : "Find verified shops near you that accept Sohojogi credit."}
                            </p>
                            {viewMode === "favorites" && (
                                <button
                                    onClick={() => setViewMode("discover")}
                                    className='mt-4 px-6 py-2.5 bg-purple-500 text-white rounded-xl text-sm font-medium hover:bg-purple-600 transition-all'
                                >
                                    Discover Shops
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {displayShops.map((shop) => {
                                const shopId = shop.shop_id || shop.id;
                                return (
                                    <ShopCard
                                        key={shopId}
                                        shop={shop}
                                        user={user}
                                        onViewDetail={setDetailShopId}
                                        onToggleFavorite={handleToggleFavorite}
                                        isFavorited={favoriteIds.has(shopId)}
                                        favLoading={favLoading}
                                    />
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {/* ═══ Shop Detail Modal ═══ */}
            {detailShopId && (
                <ShopDetailModal
                    shopId={detailShopId}
                    onClose={() => setDetailShopId(null)}
                    user={user}
                />
            )}
        </div>
    );
}
