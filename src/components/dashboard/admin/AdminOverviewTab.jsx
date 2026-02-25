"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";

// ── Helpers ──────────────────────────────────────────────────
function formatAmount(val) {
    if (val == null || isNaN(val)) return "৳0";
    if (val >= 1_00_00_000) return `৳${(val / 1_00_00_000).toFixed(1)}Cr`;
    if (val >= 1_00_000) return `৳${(val / 1_00_000).toFixed(1)}L`;
    if (val >= 1_000) return `৳${(val / 1_000).toFixed(1)}K`;
    return `৳${val.toLocaleString()}`;
}

function GrowthBadge({change}) {
    if (change == null) return null;
    const positive = change >= 0;
    return (
        <p
            className={`text-sm mt-1 ${positive ? "text-green-400" : "text-red-400"}`}
        >
            {positive ? "+" : ""}
            {change}% this month
        </p>
    );
}

function SkeletonCard() {
    return (
        <div className='bg-surface rounded-2xl p-5 border border-white/10 animate-pulse'>
            <div className='flex items-center gap-3 mb-3'>
                <div className='w-10 h-10 rounded-xl bg-white/5' />
                <div className='h-3 w-20 bg-white/5 rounded' />
            </div>
            <div className='h-6 w-16 bg-white/10 rounded mb-1' />
            <div className='h-3 w-24 bg-white/5 rounded' />
        </div>
    );
}

function SkeletonBlock({className = ""}) {
    return (
        <div
            className={`bg-surface rounded-2xl p-5 border border-white/10 animate-pulse ${className}`}
        >
            <div className='h-4 w-32 bg-white/10 rounded mb-4' />
            <div className='space-y-3'>
                <div className='h-3 w-full bg-white/5 rounded' />
                <div className='h-3 w-3/4 bg-white/5 rounded' />
                <div className='h-2 w-full bg-white/5 rounded-full' />
            </div>
        </div>
    );
}

// ── Tier helpers ─────────────────────────────────────────────
const TIER_META = {
    FREE: {label: "Free", color: "text-gray-400", bar: "bg-gray-500"},
    PRO: {label: "Pro", color: "text-purple-400", bar: "bg-purple-500"},
    ENTERPRISE: {
        label: "Enterprise",
        color: "text-yellow-400",
        bar: "bg-yellow-500",
    },
};

function getTierColor(tier) {
    return TIER_META[tier]?.color || "text-gray-400";
}
function getTierBar(tier) {
    return TIER_META[tier]?.bar || "bg-gray-500";
}
function getTierLabel(tier) {
    return TIER_META[tier]?.label || tier;
}

// ── Audit-log → activity helpers ─────────────────────────────
const ACTION_CONFIG = {
    LOGIN: {icon: "🔑", bg: "bg-blue-500/20 text-blue-400"},
    LOGOUT: {icon: "🚪", bg: "bg-gray-500/20 text-gray-400"},
    CREATE: {icon: "✨", bg: "bg-green-500/20 text-green-400"},
    UPDATE: {icon: "✏️", bg: "bg-yellow-500/20 text-yellow-400"},
    DELETE: {icon: "🗑️", bg: "bg-red-500/20 text-red-400"},
    APPROVE: {icon: "✅", bg: "bg-green-500/20 text-green-400"},
    REJECT: {icon: "❌", bg: "bg-red-500/20 text-red-400"},
    SUSPEND: {icon: "⏸️", bg: "bg-orange-500/20 text-orange-400"},
    RESOLVE: {icon: "🔧", bg: "bg-purple-500/20 text-purple-400"},
    EXPORT: {icon: "📤", bg: "bg-cyan-500/20 text-cyan-400"},
};

function formatLogMessage(log) {
    const action = (log.action_type || log.action || "").toUpperCase();
    const target = (log.target_type || "").toLowerCase();
    const admin = log.admin_username || log.admin_email || "Admin";
    return `${admin} ${action.toLowerCase()}d a ${target || "resource"}`;
}

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

// ── Main Component ───────────────────────────────────────────
export function AdminOverviewTab({setActiveTab}) {
    const [data, setData] = useState(null);
    const [activities, setActivities] = useState([]);
    const [pendingShops, setPendingShops] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch overview + audit logs + pending shops in parallel
            const [overviewRes, auditRes, pendingRes] =
                await Promise.allSettled([
                    api.get("/admin/reports/overview"),
                    api.get("/admin/audit/logs?limit=8&sortOrder=DESC"),
                    api.get("/admin/shops/pending"),
                ]);

            if (overviewRes.status === "fulfilled" && overviewRes.value?.data) {
                setData(overviewRes.value.data);
            } else {
                throw new Error("Failed to load overview data");
            }

            if (auditRes.status === "fulfilled") {
                const logs =
                    auditRes.value?.data?.logs || auditRes.value?.data || [];
                setActivities(Array.isArray(logs) ? logs.slice(0, 8) : []);
            }

            if (pendingRes.status === "fulfilled") {
                const shops =
                    pendingRes.value?.data?.shops ||
                    pendingRes.value?.data ||
                    [];
                setPendingShops(Array.isArray(shops) ? shops.length : 0);
            }
        } catch (err) {
            console.error("Overview fetch error:", err);
            setError(err.message || "Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // ── Loading state ────────────────────────────────────────
    if (loading) {
        return (
            <div className='space-y-6'>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[...Array(4)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
                <div className='grid grid-cols-2 lg:grid-cols-3 gap-4'>
                    <SkeletonBlock />
                    <SkeletonBlock />
                    <SkeletonBlock className='col-span-2 lg:col-span-1' />
                </div>
                <SkeletonBlock />
            </div>
        );
    }

    // ── Error state ──────────────────────────────────────────
    if (error || !data) {
        return (
            <div className='flex flex-col items-center justify-center py-20 text-center'>
                <div className='text-4xl mb-4'>⚠️</div>
                <h3 className='text-lg font-semibold mb-2'>
                    Failed to load dashboard
                </h3>
                <p className='text-text-secondary mb-4'>
                    {error || "Unknown error"}
                </p>
                <button
                    onClick={fetchData}
                    className='px-4 py-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors'
                >
                    Retry
                </button>
            </div>
        );
    }

    const {
        totals = {},
        growth,
        tierDistribution = [],
        dailyActivity = [],
    } = data || {};
    const totalPaid = totals.totalPaidAmount || 0;
    const outstanding = totals.outstandingAmount || 0;
    const totalTierCount = tierDistribution.reduce(
        (s, t) => s + (t.count || 0),
        0,
    );

    return (
        <div className='space-y-6'>
            {/* Stats Grid */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center'>
                            <span className='text-blue-400 text-lg'>👥</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Total Users
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {(totals.users || 0).toLocaleString()}
                    </p>
                    <GrowthBadge change={growth?.users?.change} />
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center'>
                            <span className='text-purple-400 text-lg'>🏪</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Total Shops
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {(totals.shops || 0).toLocaleString()}
                    </p>
                    <GrowthBadge change={growth?.shops?.change} />
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center'>
                            <span className='text-green-400 text-lg'>৳</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Total Revenue
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {formatAmount(growth?.revenue?.current || 0)}
                    </p>
                    <GrowthBadge change={growth?.revenue?.change} />
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center'>
                            <span className='text-yellow-400 text-lg'>📊</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Total Dues
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {(totals.dues || 0).toLocaleString()}
                    </p>
                    <GrowthBadge change={growth?.dues?.change} />
                </div>
            </div>

            {/* Second Row */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                {/* Baki Overview */}
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Baki Overview</h3>
                    <div className='space-y-3'>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary text-sm'>
                                Outstanding
                            </span>
                            <span className='text-yellow-400 font-medium'>
                                {formatAmount(outstanding)}
                            </span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary text-sm'>
                                Collected
                            </span>
                            <span className='text-green-400 font-medium'>
                                {formatAmount(totalPaid)}
                            </span>
                        </div>
                        <div className='h-2 bg-surface-light rounded-full overflow-hidden'>
                            <div
                                className='h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500'
                                style={{
                                    width: `${totalPaid + outstanding > 0 ? (totalPaid / (totalPaid + outstanding)) * 100 : 0}%`,
                                }}
                            />
                        </div>
                        <p className='text-text-secondary text-xs text-center'>
                            {totalPaid + outstanding > 0
                                ? `${Math.round((totalPaid / (totalPaid + outstanding)) * 100)}% collection rate`
                                : "No dues yet"}
                        </p>
                    </div>
                </div>

                {/* Verification Queue */}
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Verification Queue</h3>
                    <div className='space-y-2'>
                        <div className='flex justify-between items-center'>
                            <span className='text-text-secondary text-sm'>
                                Pending Shops
                            </span>
                            <span className='px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm font-medium'>
                                {pendingShops}
                            </span>
                        </div>
                        <div className='flex justify-between items-center'>
                            <span className='text-text-secondary text-sm'>
                                Open Disputes
                            </span>
                            <span className='px-2 py-1 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium'>
                                {totals.openDisputes || 0}
                            </span>
                        </div>
                        <button
                            onClick={() => setActiveTab("verification")}
                            className='w-full mt-2 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors'
                        >
                            Review Now
                        </button>
                    </div>
                </div>

                {/* Tier Distribution */}
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10 col-span-2'>
                    <h3 className='font-semibold mb-4'>
                        Shop Tier Distribution
                    </h3>
                    {tierDistribution.length > 0 ? (
                        <div className='space-y-2'>
                            {tierDistribution.map((t) => {
                                const pct =
                                    totalTierCount > 0
                                        ? Math.round(
                                              (t.count / totalTierCount) * 100,
                                          )
                                        : 0;
                                return (
                                    <div
                                        key={t.tier}
                                        className='flex items-center gap-3'
                                    >
                                        <span
                                            className={`font-bold text-sm w-20 ${getTierColor(t.tier)}`}
                                        >
                                            {getTierLabel(t.tier)}
                                        </span>
                                        <div className='flex-1 h-2 bg-surface-light rounded-full overflow-hidden'>
                                            <div
                                                className={`h-full transition-all duration-500 ${getTierBar(t.tier)}`}
                                                style={{width: `${pct}%`}}
                                            />
                                        </div>
                                        <span className='text-text-secondary text-sm w-12 text-right'>
                                            {t.count} ({pct}%)
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className='text-text-secondary text-sm'>
                            No active shops yet
                        </p>
                    )}
                </div>
            </div>

            {/* Daily Activity Chart (simple bar chart) */}
            {dailyActivity.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-4'>
                        Daily Dues (Last 7 Days)
                    </h3>
                    <div className='flex items-end gap-2 h-32'>
                        {dailyActivity.map((d, i) => {
                            const maxCount = Math.max(
                                ...dailyActivity.map((x) => x.count),
                                1,
                            );
                            const height = (d.count / maxCount) * 100;
                            const dayLabel = new Date(
                                d.date,
                            ).toLocaleDateString("en-US", {weekday: "short"});
                            return (
                                <div
                                    key={i}
                                    className='flex-1 flex flex-col items-center gap-1'
                                >
                                    <span className='text-text-secondary text-xs'>
                                        {d.count}
                                    </span>
                                    <div
                                        className='w-full rounded-t-lg bg-purple-500/30 relative'
                                        style={{
                                            height: `${Math.max(height, 4)}%`,
                                        }}
                                    >
                                        <div className='absolute inset-0 rounded-t-lg bg-gradient-to-t from-purple-600 to-purple-400 opacity-80' />
                                    </div>
                                    <span className='text-text-secondary text-xs'>
                                        {dayLabel}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <div className='flex items-center justify-between mb-4'>
                    <h3 className='font-semibold text-lg'>Recent Activity</h3>
                    <button
                        onClick={fetchData}
                        className='text-text-secondary hover:text-text text-sm transition-colors'
                        title='Refresh'
                    >
                        🔄
                    </button>
                </div>
                {activities.length > 0 ? (
                    <div className='space-y-3'>
                        {activities.map((log, i) => {
                            const action = (
                                log.action_type ||
                                log.action ||
                                ""
                            ).toUpperCase();
                            const cfg =
                                ACTION_CONFIG[action] || ACTION_CONFIG.UPDATE;
                            return (
                                <div
                                    key={log.id || i}
                                    className='flex items-center gap-4 p-3 bg-surface-light rounded-xl'
                                >
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${cfg.bg}`}
                                    >
                                        {cfg.icon}
                                    </div>
                                    <div className='flex-1 min-w-0'>
                                        <p className='font-medium truncate'>
                                            {formatLogMessage(log)}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {timeAgo(log.created_at)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className='text-text-secondary text-center py-8'>
                        No recent activity
                    </p>
                )}
            </div>
        </div>
    );
}
