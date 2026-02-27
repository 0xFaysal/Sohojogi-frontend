"use client";

import {useMemo, useState} from "react";
import {useUserStore} from "@/store/userStore";

// Icons as components for cleaner code
const CreditScoreIcon = () => (
    <svg
        className='w-6 h-6 text-blue-400'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
        />
    </svg>
);

const PendingIcon = () => (
    <svg
        className='w-6 h-6 text-yellow-400'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const CheckIcon = () => (
    <svg
        className='w-6 h-6 text-green-400'
        fill='currentColor'
        viewBox='0 0 24 24'
    >
        <path d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z' />
    </svg>
);

const PointsIcon = () => (
    <svg
        className='w-6 h-6 text-yellow-300'
        fill='currentColor'
        viewBox='0 0 24 24'
    >
        <path d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' />
    </svg>
);

const PillIcon = () => (
    <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
        <path d='M19.73 14.87L14.87 19.73C14.5 20.1 14 20.3 13.5 20.3S12.5 20.1 12.13 19.73L4.27 11.87C3.53 11.13 3.53 9.93 4.27 9.2L9.13 4.33C9.87 3.6 11.07 3.6 11.8 4.33L19.67 12.2C20.4 12.93 20.47 14.13 19.73 14.87M7.41 11L13 16.59L15.59 14L10 8.41L7.41 11Z' />
    </svg>
);

const CartIcon = () => (
    <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
        <path d='M17 18a2 2 0 012 2 2 2 0 01-2 2 2 2 0 01-2-2c0-1.11.89-2 2-2M1 2h3.27l.94 2H20a1 1 0 011 1c0 .17-.05.34-.12.5l-3.58 6.47c-.34.61-1 1.03-1.75 1.03H8.1l-.9 1.63-.03.12a.25.25 0 00.25.25H19v2H7a2 2 0 01-2-2c0-.35.09-.68.24-.96l1.36-2.45L3 4H1V2m6 16a2 2 0 012 2 2 2 0 01-2 2 2 2 0 01-2-2c0-1.11.89-2 2-2m9-7l2.78-5H6.14l2.36 5H16z' />
    </svg>
);

const LightbulbIcon = () => (
    <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
        <path d='M12 2a7 7 0 017 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 01-1 1H9a1 1 0 01-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 017-7M9 21v-1h6v1a1 1 0 01-1 1h-4a1 1 0 01-1-1m3-17a5 5 0 00-5 5c0 2.05 1.23 3.81 3 4.58V16h4v-2.42c1.77-.77 3-2.53 3-4.58a5 5 0 00-5-5z' />
    </svg>
);

const SearchIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
        />
    </svg>
);

const PaymentIcon = () => (
    <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
        <path d='M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z' />
    </svg>
);

const ShopIcon = () => (
    <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 24 24'>
        <path d='M18.36 9l.6 3H5.04l.6-3h12.72M20 4H4v2h16V4m0 3H4l-1 5v2h1v6h10v-6h4v6h2v-6h1v-2l-1-5zM6 18v-4h6v4H6z' />
    </svg>
);

// Line Chart Component - Compact version
function ScoreTrendChart({data}) {
    const {path, points, minScore, maxScore} = useMemo(() => {
        if (!data || data.length < 2)
            return {path: "", points: [], minScore: 0, maxScore: 100};
        const scores = data.map((d) => d.score);
        const min = Math.min(...scores) - 10;
        const max = Math.max(...scores) + 10;
        const range = max - min;

        const width = 280;
        const height = 180;
        const padding = 15;

        const pts = data.map((d, i) => ({
            x: padding + (i * (width - 2 * padding)) / (data.length - 1),
            y:
                height -
                padding -
                ((d.score - min) / range) * (height - 2 * padding),
            score: d.score,
            month: d.month,
        }));

        const pathD = pts
            .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
            .join(" ");

        return {path: pathD, points: pts, minScore: min, maxScore: max};
    }, [data]);

    if (!data || data.length < 2) {
        return (
            <div className='flex items-center justify-center h-48 text-text-secondary text-sm'>
                Not enough data for trend chart
            </div>
        );
    }

    return (
        <div className='relative'>
            <svg viewBox='0 0 280 200' className='w-full h-auto max-h-48'>
                {/* Grid lines */}
                <defs>
                    <linearGradient
                        id='lineGradient'
                        x1='0%'
                        y1='0%'
                        x2='100%'
                        y2='0%'
                    >
                        <stop offset='0%' stopColor='#06B6D4' />
                        <stop offset='100%' stopColor='#22C55E' />
                    </linearGradient>
                </defs>

                {/* Line path */}
                <path
                    d={path}
                    fill='none'
                    stroke='url(#lineGradient)'
                    strokeWidth='2.5'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                />

                {/* Data points */}
                {points.map((p, i) => (
                    <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r='4'
                        fill='#0D0D0F'
                        stroke='#22C55E'
                        strokeWidth='2'
                    />
                ))}
            </svg>

            {/* Month labels */}
            <div className='flex justify-between px-1 text-xs text-text-secondary'>
                {data.map((d, i) => (
                    <span key={i}>{d.month}</span>
                ))}
            </div>
        </div>
    );
}

// Doughnut Chart Component
function SpendingDoughnutChart({data}) {
    const {segments} = useMemo(() => {
        const total = data.reduce((sum, d) => sum + d.percentage, 0);

        // Use reduce to avoid mutation
        const {segs} = data.reduce(
            (acc, d) => {
                const angle = (d.percentage / total) * 360;
                const startAngle = acc.currentAngle;
                const endAngle = acc.currentAngle + angle;

                // Calculate arc path
                const radius = 70;
                const innerRadius = 45;
                const cx = 90;
                const cy = 90;

                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;

                const x1 = cx + radius * Math.cos(startRad);
                const y1 = cy + radius * Math.sin(startRad);
                const x2 = cx + radius * Math.cos(endRad);
                const y2 = cy + radius * Math.sin(endRad);
                const x3 = cx + innerRadius * Math.cos(endRad);
                const y3 = cy + innerRadius * Math.sin(endRad);
                const x4 = cx + innerRadius * Math.cos(startRad);
                const y4 = cy + innerRadius * Math.sin(startRad);

                const largeArc = angle > 180 ? 1 : 0;

                const pathD = `
                M ${x1} ${y1}
                A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}
                L ${x3} ${y3}
                A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}
                Z
            `;

                return {
                    currentAngle: endAngle,
                    segs: [...acc.segs, {...d, path: pathD}],
                };
            },
            {currentAngle: -90, segs: []},
        );

        return {segments: segs};
    }, [data]);

    return (
        <div className='flex flex-col items-center'>
            <svg viewBox='0 0 180 180' className='w-40 h-40'>
                {segments.map((seg, i) => (
                    <path
                        key={i}
                        d={seg.path}
                        fill={seg.color}
                        className='transition-transform duration-300 hover:scale-105 origin-center'
                    />
                ))}
            </svg>

            {/* Legend */}
            <div className='space-y-2 mt-4 w-full'>
                {data.map((d, i) => (
                    <div
                        key={i}
                        className='flex items-center justify-between text-sm'
                    >
                        <div className='flex items-center gap-2'>
                            <span
                                className='w-3 h-3 rounded-full'
                                style={{backgroundColor: d.color}}
                            />
                            <span className='text-text-secondary'>
                                {d.name}
                            </span>
                        </div>
                        <span className='font-medium'>{d.percentage}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Monthly Spending Bar Chart Component
function MonthlySpendingChart({data}) {
    const maxAmount = useMemo(
        () => Math.max(...data.map((d) => d.total_amount), 1),
        [data],
    );

    return (
        <div className='space-y-2'>
            <div className='flex items-end gap-1 h-36'>
                {data.map((month, i) => {
                    const heightPct = (month.total_amount / maxAmount) * 100;
                    return (
                        <div
                            key={i}
                            className='flex-1 flex flex-col items-center justify-end h-full group relative'
                        >
                            {/* Tooltip */}
                            <div className='absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-alt border border-border rounded-lg px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none'>
                                ৳
                                {parseFloat(
                                    month.total_amount,
                                ).toLocaleString()}
                            </div>
                            <div
                                className='w-full rounded-t-md bg-linear-to-t from-purple-600 to-purple-400 transition-all duration-300 min-h-1 group-hover:opacity-80'
                                style={{height: `${Math.max(heightPct, 3)}%`}}
                            />
                        </div>
                    );
                })}
            </div>
            <div className='flex gap-1'>
                {data.map((month, i) => (
                    <div key={i} className='flex-1 text-center'>
                        <span className='text-[10px] text-text-secondary'>
                            {month.month_label?.split(" ")[0]}
                        </span>
                    </div>
                ))}
            </div>
            <div className='flex items-center justify-between text-xs text-text-secondary pt-1 border-t border-border'>
                <span>{data.length} months</span>
                <span>
                    Total: ৳
                    {data
                        .reduce((s, m) => s + m.total_amount, 0)
                        .toLocaleString()}
                </span>
            </div>
        </div>
    );
}

// Tip Icon component
function TipIcon({type, className}) {
    switch (type) {
        case "pill":
            return <PillIcon />;
        case "cart":
            return <CartIcon />;
        case "lightbulb":
            return <LightbulbIcon />;
        default:
            return <LightbulbIcon />;
    }
}

// Generate financial tips from real analytics data
function generateFinancialTips(analytics, user) {
    const tips = [];
    const categories =
        analytics?.spending_by_category || analytics?.categories || [];

    if (categories.length > 0) {
        const topCategory = categories[0];
        tips.push({
            id: 1,
            icon: topCategory.name?.toLowerCase().includes("pharma")
                ? "pill"
                : "cart",
            title: `${topCategory.name || "Top"} Spending`,
            description: `Your ${(topCategory.name || "top category").toLowerCase()} spending is ${topCategory.percentage || Math.round((topCategory.amount / (analytics?.total_spent || 1)) * 100)}% of credit used. Consider comparing prices across shops.`,
            color: "text-pink-400",
            bgColor: "bg-pink-500/10",
        });
    }

    const paymentHistory = user.paymentHistory || {};
    const totalPayments =
        (paymentHistory.onTime || 0) +
        (paymentHistory.late || 0) +
        (paymentHistory.missed || 0);
    const onTimeRate =
        totalPayments > 0
            ? Math.round((paymentHistory.onTime / totalPayments) * 100)
            : 0;

    if (onTimeRate < 90 && totalPayments > 0) {
        tips.push({
            id: 2,
            icon: "lightbulb",
            title: "Payment Timing",
            description: `Your on-time rate is ${onTimeRate}%. Paying before due dates will boost your credit score significantly.`,
            color: "text-yellow-400",
            bgColor: "bg-yellow-500/10",
        });
    } else {
        tips.push({
            id: 2,
            icon: "lightbulb",
            title: "Credit Score Boost",
            description: `Great payment history! Keep paying on time to maintain your excellent credit standing.`,
            color: "text-yellow-400",
            bgColor: "bg-yellow-500/10",
        });
    }

    if (user.totalBaki > 0) {
        tips.push({
            id: 3,
            icon: "cart",
            title: "Clear Dues Early",
            description: `Paying off your pending ৳${user.totalBaki?.toLocaleString()} before due dates will improve your score.`,
            color: "text-green-400",
            bgColor: "bg-green-500/10",
        });
    }

    return tips.length > 0
        ? tips
        : [
              {
                  id: 1,
                  icon: "lightbulb",
                  title: "Build Credit History",
                  description:
                      "Start making purchases at trusted shops to build your credit score and unlock better rates.",
                  color: "text-yellow-400",
                  bgColor: "bg-yellow-500/10",
              },
          ];
}

export function UserOverviewTab({
    user,
    activeDues,
    dueSummary,
    scoreHistory,
    analytics,
    analyticsLoading,
    getCreditScoreColor,
}) {
    const {processPayment} = useUserStore();

    // State for shop search and payment
    const [shopSearch, setShopSearch] = useState("");
    const [selectedShop, setSelectedShop] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");

    // Build shops-with-dues from active dues data
    const shopsWithDues = useMemo(() => {
        if (!activeDues || activeDues.length === 0) return [];
        return activeDues.map((due) => ({
            id: due.id || due.due_id,
            dueId: due.id || due.due_id,
            name: due.shop_name || due.shopName || "Unknown Shop",
            category: due.shop_category || due.category || "General",
            dueAmount: due.remaining_amount || due.total_amount || 0,
            lastPurchase: due.created_at || due.date || "",
        }));
    }, [activeDues]);

    // Build score trend from API data
    const scoreTrendData = useMemo(() => {
        if (!Array.isArray(scoreHistory) || scoreHistory.length === 0)
            return [];
        const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
        ];
        return scoreHistory.slice(-6).map((entry) => {
            const d = new Date(
                entry.recorded_at || entry.created_at || entry.date,
            );
            return {
                month: months[d.getMonth()] || "",
                score:
                    entry.new_score || entry.score || entry.credit_score || 0,
            };
        });
    }, [scoreHistory]);

    // Build spending data from analytics
    const spendingData = useMemo(() => {
        const categories =
            analytics?.spending_by_category || analytics?.categories || [];
        const defaultColors = [
            "#3B82F6",
            "#22C55E",
            "#A855F7",
            "#F59E0B",
            "#EF4444",
            "#EC4899",
        ];
        if (categories.length === 0) return [];
        const total = categories.reduce(
            (s, c) => s + (c.amount || c.total || 0),
            0,
        );
        return categories.slice(0, 5).map((cat, i) => ({
            name: cat.name || cat.category || "Other",
            percentage:
                cat.percentage ||
                (total > 0
                    ? Math.round(((cat.amount || cat.total || 0) / total) * 100)
                    : 0),
            color: defaultColors[i % defaultColors.length],
        }));
    }, [analytics]);

    // Generate tips from real data
    const financialTips = useMemo(
        () => generateFinancialTips(analytics, user),
        [analytics, user],
    );

    // Calculate score change
    const scoreChange =
        scoreTrendData.length >= 2
            ? scoreTrendData[scoreTrendData.length - 1].score -
              scoreTrendData[0].score
            : 0;

    // Calculate days until next due
    const daysUntilDue = useMemo(() => {
        if (!activeDues || activeDues.length === 0) return null;
        const now = new Date();
        const nextDue = activeDues
            .filter((d) => d.due_date || d.dueDate)
            .map((d) => new Date(d.due_date || d.dueDate))
            .filter((d) => d > now)
            .sort((a, b) => a - b)[0];
        if (!nextDue) return null;
        return Math.ceil((nextDue - now) / (1000 * 60 * 60 * 24));
    }, [activeDues]);

    // Credit points from payment history
    const paymentHistoryData = user.paymentHistory || {};
    const creditPoints = (paymentHistoryData.onTime || 0) * 25 + 50;

    // Filter shops based on search
    const filteredShops = shopsWithDues.filter(
        (shop) =>
            shop.name.toLowerCase().includes(shopSearch.toLowerCase()) ||
            shop.category.toLowerCase().includes(shopSearch.toLowerCase()),
    );

    // Get shops with outstanding dues
    const shopsWithOutstandingDues = shopsWithDues.filter(
        (shop) => shop.dueAmount > 0,
    );

    // Handle shop selection
    const handleSelectShop = (shop) => {
        setSelectedShop(shop);
        setPaymentAmount(shop.dueAmount.toString());
        setShopSearch("");
        setPaymentError("");
    };

    // Handle payment via real API
    const handlePayment = async () => {
        if (!selectedShop || !paymentAmount) return;
        setPaymentLoading(true);
        setPaymentError("");

        const result = await processPayment(selectedShop.dueId, {
            amount: parseFloat(paymentAmount),
            payment_method: "CASH",
        });

        setPaymentLoading(false);

        if (result?.error) {
            setPaymentError(result.error);
        } else {
            setShowPaymentModal(true);
        }
    };

    // Close payment modal
    const closePaymentModal = () => {
        setShowPaymentModal(false);
        setSelectedShop(null);
        setPaymentAmount("");
        setPaymentError("");
    };

    return (
        <div className='space-y-6'>
            {/* Top Metrics Row */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                {/* Credit Score & Tier */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='text-text-secondary text-sm'>
                            Credit Score
                        </span>
                        <CreditScoreIcon />
                    </div>
                    <div className='flex items-baseline gap-2'>
                        <p
                            className={`text-3xl font-bold ${getCreditScoreColor(user.creditScore)}`}
                        >
                            {user.creditScore}
                        </p>
                        <span className='text-sm text-cyan-400 font-medium'>
                            Tier {user.creditTier}
                        </span>
                    </div>
                    <p className='text-xs text-text-secondary mt-1'>
                        Excellent Standing
                    </p>
                </div>

                {/* Pending Dues */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='text-text-secondary text-sm'>
                            Pending Dues
                        </span>
                        <PendingIcon />
                    </div>
                    <p className='text-3xl font-bold text-yellow-400'>
                        ৳{user.totalBaki.toLocaleString()}
                    </p>
                    <div className='flex items-center gap-1.5 mt-1'>
                        {daysUntilDue !== null ? (
                            <>
                                <span className='w-2 h-2 bg-red-500 rounded-full animate-pulse' />
                                <span className='text-xs text-red-400'>
                                    Due in {daysUntilDue} Days
                                </span>
                            </>
                        ) : (
                            <span className='text-xs text-green-400'>
                                No upcoming dues
                            </span>
                        )}
                    </div>
                </div>

                {/* Total Paid */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='text-text-secondary text-sm'>
                            Total Paid
                        </span>
                        <CheckIcon />
                    </div>
                    <p className='text-3xl font-bold text-white'>
                        ৳{user.totalPaid.toLocaleString()}
                    </p>
                    <p className='text-xs text-text-secondary mt-1'>
                        This Month
                    </p>
                </div>

                {/* Credit Points */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <span className='text-text-secondary text-sm'>
                            Credit Points
                        </span>
                        <PointsIcon />
                    </div>
                    <p className='text-3xl font-bold text-yellow-300'>
                        {creditPoints.toLocaleString()}
                    </p>
                    <p className='text-xs text-text-secondary mt-1'>
                        Earned from on-time payments
                    </p>
                </div>
            </div>

            {/* Middle Section - Charts & Due Payment */}
            <div className='grid lg:grid-cols-3 gap-6'>
                {/* Score Trend - Compact */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <div>
                            <h3 className='font-semibold text-sm'>
                                Score Trend
                            </h3>
                            <p className='text-xs text-text-secondary'>
                                6-Month History
                            </p>
                        </div>
                        <div className='flex items-center gap-1 text-green-400 text-xs font-medium'>
                            <svg
                                className='w-3 h-3'
                                fill='none'
                                viewBox='0 0 24 24'
                                stroke='currentColor'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M5 10l7-7m0 0l7 7m-7-7v18'
                                />
                            </svg>
                            <span>{scoreChange} pts</span>
                            <span className='text-text-secondary font-normal'>
                                vs 6mo
                            </span>
                        </div>
                    </div>
                    <ScoreTrendChart data={scoreTrendData} />
                </div>

                {/* Spending Breakdown - Compact */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <h3 className='font-semibold text-sm mb-3'>
                        Spending Breakdown
                    </h3>
                    {spendingData.length > 0 ? (
                        <SpendingDoughnutChart data={spendingData} />
                    ) : (
                        <div className='flex flex-col items-center justify-center h-48 text-text-secondary'>
                            <p className='text-sm'>No spending data yet</p>
                            <p className='text-xs mt-1'>
                                Make purchases to see breakdown
                            </p>
                        </div>
                    )}
                </div>

                {/* Top Products */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <h3 className='font-semibold text-sm mb-3'>Top Products</h3>
                    {analytics?.top_products?.length > 0 ? (
                        <div className='space-y-3'>
                            {analytics.top_products.map((product, i) => (
                                <div
                                    key={i}
                                    className='flex items-center justify-between'
                                >
                                    <div className='flex items-center gap-3 min-w-0'>
                                        <span className='shrink-0 w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold flex items-center justify-center'>
                                            {i + 1}
                                        </span>
                                        <div className='min-w-0'>
                                            <p className='text-sm font-medium truncate'>
                                                {product.product_name}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {product.total_quantity} units
                                                &middot;{" "}
                                                {product.purchase_count} orders
                                            </p>
                                        </div>
                                    </div>
                                    <span className='text-sm font-semibold text-green-400 shrink-0 ml-2'>
                                        ৳
                                        {parseFloat(
                                            product.total_spent,
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : analyticsLoading ? (
                        <div className='flex justify-center items-center h-32'>
                            <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                        </div>
                    ) : (
                        <div className='flex flex-col items-center justify-center h-32 text-text-secondary'>
                            <p className='text-sm'>No product data yet</p>
                            <p className='text-xs mt-1'>
                                Purchase items to see your top products
                            </p>
                        </div>
                    )}
                </div>

                {/* Monthly Spending Trend */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <h3 className='font-semibold text-sm mb-3'>
                        Monthly Spending
                    </h3>
                    {analytics?.monthly_trend?.length > 0 ? (
                        <MonthlySpendingChart data={analytics.monthly_trend} />
                    ) : analyticsLoading ? (
                        <div className='flex justify-center items-center h-32'>
                            <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                        </div>
                    ) : (
                        <div className='flex flex-col items-center justify-center h-32 text-text-secondary'>
                            <p className='text-sm'>No monthly data yet</p>
                            <p className='text-xs mt-1'>
                                Spending trend will appear over time
                            </p>
                        </div>
                    )}
                </div>

                {/* Due Payment Section */}
                <div className='dash-element p-5 bg-surface rounded-2xl border border-border'>
                    <div className='flex items-center justify-between mb-3'>
                        <h3 className='font-semibold text-sm'>
                            Pay Due / Clear Baki
                        </h3>
                        <PaymentIcon />
                    </div>

                    {/* Search Input */}
                    <div className='relative mb-3'>
                        <div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
                            <SearchIcon />
                        </div>
                        <input
                            type='text'
                            placeholder='Search shop...'
                            value={shopSearch}
                            onChange={(e) => setShopSearch(e.target.value)}
                            className='w-full pl-9 pr-3 py-2 bg-surface-alt border border-border rounded-lg text-sm focus:outline-none focus:border-purple-500 transition-colors'
                        />

                        {/* Search Results Dropdown */}
                        {shopSearch && (
                            <div className='absolute z-10 top-full left-0 right-0 mt-1 bg-surface border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto'>
                                {filteredShops.length > 0 ? (
                                    filteredShops.map((shop) => (
                                        <button
                                            key={shop.id}
                                            onClick={() =>
                                                handleSelectShop(shop)
                                            }
                                            className='w-full px-3 py-2 text-left hover:bg-surface-alt transition-colors flex items-center justify-between'
                                        >
                                            <div className='flex items-center gap-2'>
                                                <ShopIcon />
                                                <div>
                                                    <p className='text-sm'>
                                                        {shop.name}
                                                    </p>
                                                    <p className='text-xs text-text-secondary'>
                                                        {shop.category}
                                                    </p>
                                                </div>
                                            </div>
                                            {shop.dueAmount > 0 && (
                                                <span className='text-xs text-yellow-400'>
                                                    ৳{shop.dueAmount}
                                                </span>
                                            )}
                                        </button>
                                    ))
                                ) : (
                                    <p className='px-3 py-2 text-sm text-text-secondary'>
                                        No shops found
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Selected Shop or Recommendations */}
                    {selectedShop ? (
                        <div className='space-y-3'>
                            <div className='p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg'>
                                <div className='flex items-center justify-between'>
                                    <div className='flex items-center gap-2'>
                                        <ShopIcon />
                                        <div>
                                            <p className='text-sm font-medium'>
                                                {selectedShop.name}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {selectedShop.category}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedShop(null)}
                                        className='text-text-secondary hover:text-white transition-colors'
                                    >
                                        <svg
                                            className='w-4 h-4'
                                            fill='none'
                                            viewBox='0 0 24 24'
                                            stroke='currentColor'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M6 18L18 6M6 6l12 12'
                                            />
                                        </svg>
                                    </button>
                                </div>
                                <div className='flex items-center gap-2 mt-2'>
                                    <span className='text-xs text-text-secondary'>
                                        Due:
                                    </span>
                                    <span className='text-sm font-medium text-yellow-400'>
                                        ৳{selectedShop.dueAmount}
                                    </span>
                                </div>
                            </div>

                            <div className='flex gap-2'>
                                <input
                                    type='number'
                                    placeholder='Amount'
                                    value={paymentAmount}
                                    onChange={(e) =>
                                        setPaymentAmount(e.target.value)
                                    }
                                    className='flex-1 px-3 py-2 bg-surface-alt border border-border rounded-lg text-sm focus:outline-none focus:border-purple-500 transition-colors'
                                />
                                <button
                                    onClick={handlePayment}
                                    disabled={
                                        !paymentAmount ||
                                        parseFloat(paymentAmount) <= 0 ||
                                        paymentLoading
                                    }
                                    className='px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors'
                                >
                                    {paymentLoading ? "..." : "Pay"}
                                </button>
                            </div>
                            {paymentError && (
                                <p className='text-xs text-red-400 mt-1'>
                                    {paymentError}
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className='space-y-2'>
                            <p className='text-xs text-text-secondary mb-2'>
                                Shops with dues:
                            </p>
                            {shopsWithOutstandingDues.length > 0 ? (
                                shopsWithOutstandingDues
                                    .slice(0, 3)
                                    .map((shop) => (
                                        <button
                                            key={shop.id}
                                            onClick={() =>
                                                handleSelectShop(shop)
                                            }
                                            className='w-full p-2 bg-surface-alt hover:bg-purple-500/10 border border-border hover:border-purple-500/30 rounded-lg transition-colors flex items-center justify-between'
                                        >
                                            <div className='flex items-center gap-2'>
                                                <ShopIcon />
                                                <span className='text-xs'>
                                                    {shop.name}
                                                </span>
                                            </div>
                                            <span className='text-xs text-yellow-400 font-medium'>
                                                ৳
                                                {shop.dueAmount.toLocaleString()}
                                            </span>
                                        </button>
                                    ))
                            ) : (
                                <p className='text-xs text-green-400 text-center py-4'>
                                    No pending dues! 🎉
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Section - Payment History & Financial Insights */}
            <div className='grid lg:grid-cols-2 gap-6'>
                {/* Payment History */}
                <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                    <h3 className='font-semibold mb-4'>Payment History</h3>
                    <div className='flex items-center gap-3'>
                        <div className='flex-1 text-center p-4 bg-green-500/10 rounded-xl border border-green-500/20'>
                            <p className='text-3xl font-bold text-green-400'>
                                {paymentHistoryData.onTime || 0}
                            </p>
                            <p className='text-xs text-text-secondary mt-1'>
                                On Time
                            </p>
                        </div>
                        <div className='flex-1 text-center p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20'>
                            <p className='text-3xl font-bold text-yellow-400'>
                                {paymentHistoryData.late || 0}
                            </p>
                            <p className='text-xs text-text-secondary mt-1'>
                                Late
                            </p>
                        </div>
                        <div className='flex-1 text-center p-4 bg-red-500/10 rounded-xl border border-red-500/20'>
                            <p className='text-3xl font-bold text-red-400'>
                                {paymentHistoryData.missed || 0}
                            </p>
                            <p className='text-xs text-text-secondary mt-1'>
                                Missed
                            </p>
                        </div>
                    </div>
                </div>

                {/* Financial Insights */}
                <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                    <h3 className='font-semibold mb-4'>Financial Insights</h3>
                    <div className='space-y-3'>
                        {financialTips.map((tip) => (
                            <div
                                key={tip.id}
                                className={`p-3 rounded-xl ${tip.bgColor} border border-white/5`}
                            >
                                <div className='flex items-start gap-3'>
                                    <div className={`${tip.color} mt-0.5`}>
                                        <TipIcon type={tip.icon} />
                                    </div>
                                    <div className='flex-1 min-w-0'>
                                        <h4
                                            className={`text-sm font-medium ${tip.color}`}
                                        >
                                            {tip.title}
                                        </h4>
                                        <p className='text-xs text-text-secondary mt-0.5 leading-relaxed'>
                                            {tip.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Payment Success Modal */}
            {showPaymentModal && (
                <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
                    <div className='bg-surface border border-border rounded-2xl p-6 max-w-sm w-full mx-4'>
                        <div className='text-center'>
                            <div className='w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4'>
                                <svg
                                    className='w-8 h-8 text-green-400'
                                    fill='none'
                                    viewBox='0 0 24 24'
                                    stroke='currentColor'
                                >
                                    <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth={2}
                                        d='M5 13l4 4L19 7'
                                    />
                                </svg>
                            </div>
                            <h3 className='text-lg font-semibold mb-2'>
                                Payment Successful!
                            </h3>
                            <p className='text-sm text-text-secondary mb-4'>
                                ৳{paymentAmount} paid to {selectedShop?.name}
                            </p>
                            <button
                                onClick={closePaymentModal}
                                className='w-full py-2 bg-purple-500 hover:bg-purple-600 rounded-lg font-medium transition-colors'
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
