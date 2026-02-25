"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";

// ── Constants ───────────────────────────────────────────────
const REPORT_TYPES = [
    {id: "revenue", label: "Revenue", icon: "💰", color: "green"},
    {id: "users", label: "Users", icon: "👤", color: "blue"},
    {id: "shops", label: "Shops", icon: "🏪", color: "purple"},
    {id: "transactions", label: "Transactions", icon: "📊", color: "yellow"},
    {id: "disputes", label: "Disputes", icon: "⚖️", color: "red"},
    {id: "credit-scores", label: "Credit Scores", icon: "📈", color: "cyan"},
];

const PERIOD_PRESETS = [
    {label: "7 Days", days: 7},
    {label: "30 Days", days: 30},
    {label: "90 Days", days: 90},
    {label: "6 Months", days: 180},
];

const GROUP_BY = [
    {label: "Daily", value: "day"},
    {label: "Weekly", value: "week"},
    {label: "Monthly", value: "month"},
];

function formatAmount(v) {
    return v == null || isNaN(v)
        ? "৳0"
        : `৳${Number(v).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    return d
        ? new Date(d).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
          })
        : "—";
}
function pct(n) {
    return n != null ? `${n}%` : "—";
}

// ── Mini bar chart (pure CSS) ───────────────────────────────
function BarChart({data, labelKey, valueKey, color = "red"}) {
    if (!data?.length)
        return (
            <p className='text-text-secondary text-sm py-4 text-center'>
                No data
            </p>
        );
    const max = Math.max(...data.map((d) => d[valueKey] || 0), 1);
    return (
        <div className='space-y-1.5'>
            {data.map((d, i) => (
                <div key={i} className='flex items-center gap-3 text-sm'>
                    <span className='w-24 text-text-secondary text-xs truncate'>
                        {typeof d[labelKey] === "string" &&
                        d[labelKey].includes("T")
                            ? formatDate(d[labelKey])
                            : d[labelKey]}
                    </span>
                    <div className='flex-1 bg-surface-light rounded-full h-5 overflow-hidden'>
                        <div
                            className={`h-full rounded-full bg-${color}-500`}
                            style={{
                                width: `${Math.max((d[valueKey] / max) * 100, 2)}%`,
                            }}
                        />
                    </div>
                    <span className='w-16 text-right font-medium text-xs'>
                        {d[valueKey]?.toLocaleString?.() ?? d[valueKey]}
                    </span>
                </div>
            ))}
        </div>
    );
}

function StatCard({
    label,
    value,
    sub,
    icon,
    colorClass = "bg-blue-500/20 text-blue-400",
}) {
    return (
        <div className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'>
            <div className='flex items-center gap-3 mb-2'>
                <div
                    className={`w-9 h-9 rounded-xl ${colorClass.split(" ")[0]} flex items-center justify-center`}
                >
                    <span className={`${colorClass.split(" ")[1]} text-sm`}>
                        {icon}
                    </span>
                </div>
                <span className='text-text-secondary text-sm'>{label}</span>
            </div>
            <p className='text-xl font-bold'>{value}</p>
            {sub && <p className='text-text-secondary text-xs mt-0.5'>{sub}</p>}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════
export function AdminReportsTab() {
    const [activeReport, setActiveReport] = useState("revenue");
    const [periodDays, setPeriodDays] = useState(30);
    const [groupBy, setGroupBy] = useState("day");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    const fetchReport = useCallback(async () => {
        const dateFrom = new Date(
            Date.now() - periodDays * 86400000,
        ).toISOString();
        const dateTo = new Date().toISOString();
        setLoading(true);
        try {
            const needsPeriod = activeReport !== "credit-scores";
            const params = needsPeriod
                ? `?dateFrom=${dateFrom}&dateTo=${dateTo}&groupBy=${groupBy}`
                : "";
            const res = await api.get(
                `/admin/reports/${activeReport}${params}`,
            );
            setData(res.data);
        } catch (err) {
            console.error("Report fetch error:", err);
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [activeReport, periodDays, groupBy]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const handleExport = async (format = "json") => {
        const dateFrom = new Date(
            Date.now() - periodDays * 86400000,
        ).toISOString();
        const dateTo = new Date().toISOString();
        setExporting(true);
        try {
            const params = new URLSearchParams({
                format,
                dateFrom,
                dateTo,
                groupBy,
            });
            if (format === "csv") {
                const res = await api.get(
                    `/admin/reports/export/${activeReport}?${params}`,
                    {responseType: "blob"},
                );
                const url = URL.createObjectURL(new Blob([res.data || res]));
                const a = document.createElement("a");
                a.href = url;
                a.download = `${activeReport}_report.csv`;
                a.click();
                URL.revokeObjectURL(url);
            } else {
                const res = await api.get(
                    `/admin/reports/export/${activeReport}?${params}`,
                );
                const blob = new Blob(
                    [JSON.stringify(res.data?.data || res.data, null, 2)],
                    {type: "application/json"},
                );
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${activeReport}_report.json`;
                a.click();
                URL.revokeObjectURL(url);
            }
        } catch {
            /* silent */
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className='space-y-6'>
            {/* Report Selector */}
            <div className='flex flex-wrap gap-2'>
                {REPORT_TYPES.map((r) => (
                    <button
                        key={r.id}
                        onClick={() => setActiveReport(r.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
                            activeReport === r.id
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                        }`}
                    >
                        <span>{r.icon}</span> {r.label}
                    </button>
                ))}
            </div>

            {/* Period & GroupBy Controls */}
            <div className='flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between'>
                <div className='flex flex-wrap gap-2'>
                    {PERIOD_PRESETS.map((p) => (
                        <button
                            key={p.days}
                            onClick={() => setPeriodDays(p.days)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                periodDays === p.days
                                    ? "bg-white/10 text-text"
                                    : "bg-surface-light text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
                <div className='flex gap-2 items-center'>
                    <div className='flex rounded-lg overflow-hidden border border-white/10'>
                        {GROUP_BY.map((g) => (
                            <button
                                key={g.value}
                                onClick={() => setGroupBy(g.value)}
                                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                                    groupBy === g.value
                                        ? "bg-red-500 text-white"
                                        : "bg-surface text-text-secondary hover:bg-white/5"
                                }`}
                            >
                                {g.label}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => handleExport("json")}
                        disabled={exporting}
                        className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-xs font-medium text-text-secondary transition-colors disabled:opacity-50'
                    >
                        {exporting ? "..." : "Export JSON"}
                    </button>
                    <button
                        onClick={() => handleExport("csv")}
                        disabled={exporting}
                        className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-xs font-medium text-text-secondary transition-colors disabled:opacity-50'
                    >
                        CSV
                    </button>
                </div>
            </div>

            {/* Report Content */}
            {loading ? (
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className='h-28 bg-white/5 rounded-2xl animate-pulse'
                        />
                    ))}
                    <div className='col-span-full h-64 bg-white/5 rounded-2xl animate-pulse' />
                </div>
            ) : !data ? (
                <div className='text-center text-text-secondary py-12'>
                    Failed to load report data.
                </div>
            ) : (
                <>
                    {activeReport === "revenue" && (
                        <RevenueReport data={data} />
                    )}
                    {activeReport === "users" && <UsersReport data={data} />}
                    {activeReport === "shops" && <ShopsReport data={data} />}
                    {activeReport === "transactions" && (
                        <TransactionsReport data={data} />
                    )}
                    {activeReport === "disputes" && (
                        <DisputesReport data={data} />
                    )}
                    {activeReport === "credit-scores" && (
                        <CreditScoreReport data={data} />
                    )}
                </>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// Individual Report Renderers
// ═══════════════════════════════════════════════════════════════

function RevenueReport({data}) {
    const s = data.summary || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-3 gap-4'>
                <StatCard
                    label='Total Revenue'
                    value={formatAmount(s.totalRevenue)}
                    icon='💰'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Transactions'
                    value={s.totalTransactions?.toLocaleString() || "0"}
                    icon='📊'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
                <StatCard
                    label='Avg Transaction'
                    value={formatAmount(s.averageTransaction)}
                    icon='📈'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Revenue Over Time</h4>
                    <BarChart
                        data={data.revenueByPeriod}
                        labelKey='period'
                        valueKey='revenue'
                        color='green'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>By Payment Method</h4>
                    <BarChart
                        data={data.revenueByMethod}
                        labelKey='method'
                        valueKey='total'
                        color='blue'
                    />
                </div>
            </div>
            {data.topShops?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Top Earning Shops</h4>
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                            <thead>
                                <tr className='text-left text-text-secondary bg-surface-light'>
                                    <th className='p-3 font-medium'>#</th>
                                    <th className='p-3 font-medium'>Shop</th>
                                    <th className='p-3 font-medium'>Tier</th>
                                    <th className='p-3 font-medium text-right'>
                                        Transactions
                                    </th>
                                    <th className='p-3 font-medium text-right'>
                                        Revenue
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.topShops.map((s, i) => (
                                    <tr
                                        key={s.id}
                                        className='border-t border-white/5'
                                    >
                                        <td className='p-3 text-text-secondary'>
                                            {i + 1}
                                        </td>
                                        <td className='p-3 font-medium'>
                                            {s.name}
                                        </td>
                                        <td className='p-3'>
                                            <span className='px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-full text-xs'>
                                                {s.tier}
                                            </span>
                                        </td>
                                        <td className='p-3 text-right'>
                                            {s.transactions}
                                        </td>
                                        <td className='p-3 text-right font-medium text-green-400'>
                                            {formatAmount(s.revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

function UsersReport({data}) {
    const s = data.summary || {};
    const r = data.retention || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard
                    label='Total Users'
                    value={s.totalUsers?.toLocaleString() || "0"}
                    icon='👤'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
                <StatCard
                    label='Active Users'
                    value={s.activeUsers?.toLocaleString() || "0"}
                    icon='✅'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Avg Credit Score'
                    value={s.averageCreditScore || "—"}
                    icon='📈'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
                <StatCard
                    label='Active 30d'
                    value={r.active30Days?.toLocaleString() || "0"}
                    icon='📊'
                    colorClass='bg-purple-500/20 text-purple-400'
                />
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>
                        Registrations Over Time
                    </h4>
                    <BarChart
                        data={data.registrationsByPeriod}
                        labelKey='period'
                        valueKey='count'
                        color='blue'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>By Status</h4>
                    <BarChart
                        data={data.usersByStatus}
                        labelKey='status'
                        valueKey='count'
                        color='green'
                    />
                </div>
            </div>
            {data.usersByCreditScore?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>
                        Credit Score Distribution
                    </h4>
                    <BarChart
                        data={data.usersByCreditScore}
                        labelKey='range'
                        valueKey='count'
                        color='yellow'
                    />
                </div>
            )}
        </div>
    );
}

function ShopsReport({data}) {
    const s = data.summary || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-3 gap-4'>
                <StatCard
                    label='Total Shops'
                    value={s.totalShops?.toLocaleString() || "0"}
                    icon='🏪'
                    colorClass='bg-purple-500/20 text-purple-400'
                />
                <StatCard
                    label='Active Shops'
                    value={s.activeShops?.toLocaleString() || "0"}
                    icon='✅'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Paid Tier Shops'
                    value={s.paidShops?.toLocaleString() || "0"}
                    icon='🏷️'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>
                        Registrations Over Time
                    </h4>
                    <BarChart
                        data={data.registrationsByPeriod}
                        labelKey='period'
                        valueKey='count'
                        color='purple'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>By Tier</h4>
                    <BarChart
                        data={data.shopsByTier}
                        labelKey='tier'
                        valueKey='count'
                        color='blue'
                    />
                </div>
            </div>
            {data.topShops?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Top Performing Shops</h4>
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                            <thead>
                                <tr className='text-left text-text-secondary bg-surface-light'>
                                    <th className='p-3 font-medium'>#</th>
                                    <th className='p-3 font-medium'>Shop</th>
                                    <th className='p-3 font-medium'>Tier</th>
                                    <th className='p-3 font-medium text-right'>
                                        Total Dues
                                    </th>
                                    <th className='p-3 font-medium text-right'>
                                        Total Amount
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.topShops.map((shop, i) => (
                                    <tr
                                        key={shop.id}
                                        className='border-t border-white/5'
                                    >
                                        <td className='p-3 text-text-secondary'>
                                            {i + 1}
                                        </td>
                                        <td className='p-3 font-medium'>
                                            {shop.name}
                                        </td>
                                        <td className='p-3'>
                                            <span className='px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-full text-xs'>
                                                {shop.tier}
                                            </span>
                                        </td>
                                        <td className='p-3 text-right'>
                                            {shop.totalDues}
                                        </td>
                                        <td className='p-3 text-right font-medium text-green-400'>
                                            {formatAmount(shop.totalAmount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

function TransactionsReport({data}) {
    const s = data.summary || {};
    const p = data.payments || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard
                    label='Total Dues'
                    value={s.totalDues?.toLocaleString() || "0"}
                    icon='📋'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
                <StatCard
                    label='Total Amount'
                    value={formatAmount(s.totalAmount)}
                    icon='৳'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
                <StatCard
                    label='Paid Amount'
                    value={formatAmount(s.paidAmount)}
                    icon='✅'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Outstanding'
                    value={formatAmount(s.outstandingAmount)}
                    icon='⏳'
                    colorClass='bg-red-500/20 text-red-400'
                />
            </div>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard
                    label='Success Rate'
                    value={pct(p.successRate)}
                    icon='✓'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Total Payments'
                    value={p.total?.toLocaleString() || "0"}
                    icon='💳'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
                <StatCard
                    label='Failed'
                    value={p.failed?.toLocaleString() || "0"}
                    icon='✕'
                    colorClass='bg-red-500/20 text-red-400'
                />
                <StatCard
                    label='Avg Payment Days'
                    value={data.averagePaymentDays ?? "—"}
                    sub='days'
                    icon='⏱'
                    colorClass='bg-purple-500/20 text-purple-400'
                />
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Dues Over Time</h4>
                    <BarChart
                        data={data.duesByPeriod}
                        labelKey='period'
                        valueKey='amount'
                        color='yellow'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>By Status</h4>
                    <BarChart
                        data={data.duesByStatus}
                        labelKey='status'
                        valueKey='count'
                        color='blue'
                    />
                </div>
            </div>
        </div>
    );
}

function DisputesReport({data}) {
    const s = data.summary || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard
                    label='Total Disputes'
                    value={s.total?.toLocaleString() || "0"}
                    icon='⚖️'
                    colorClass='bg-red-500/20 text-red-400'
                />
                <StatCard
                    label='Resolved'
                    value={s.resolved?.toLocaleString() || "0"}
                    icon='✅'
                    colorClass='bg-green-500/20 text-green-400'
                />
                <StatCard
                    label='Open'
                    value={s.open?.toLocaleString() || "0"}
                    icon='📂'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
                <StatCard
                    label='Resolution Rate'
                    value={pct(s.resolutionRate)}
                    icon='📊'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
            </div>
            {data.averageResolutionHours != null && (
                <div className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10 text-center'>
                    <p className='text-text-secondary text-sm'>
                        Average Resolution Time
                    </p>
                    <p className='text-2xl font-bold mt-1'>
                        {data.averageResolutionHours} hours
                    </p>
                </div>
            )}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Disputes Over Time</h4>
                    <BarChart
                        data={data.disputesByPeriod}
                        labelKey='period'
                        valueKey='count'
                        color='red'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>By Status</h4>
                    <BarChart
                        data={data.disputesByStatus}
                        labelKey='status'
                        valueKey='count'
                        color='yellow'
                    />
                </div>
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                {data.disputesByType?.length > 0 && (
                    <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                        <h4 className='font-semibold mb-4'>By Type</h4>
                        <BarChart
                            data={data.disputesByType}
                            labelKey='type'
                            valueKey='count'
                            color='purple'
                        />
                    </div>
                )}
                {data.resolutionBreakdown?.length > 0 && (
                    <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                        <h4 className='font-semibold mb-4'>
                            Resolution Breakdown
                        </h4>
                        <BarChart
                            data={data.resolutionBreakdown}
                            labelKey='resolution'
                            valueKey='count'
                            color='green'
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

function CreditScoreReport({data}) {
    const s = data.summary || {};
    const a = data.activityImpact || {};
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard
                    label='Users Scored'
                    value={s.totalUsers?.toLocaleString() || "0"}
                    icon='👤'
                    colorClass='bg-blue-500/20 text-blue-400'
                />
                <StatCard
                    label='Average Score'
                    value={s.averageScore || "—"}
                    icon='📊'
                    colorClass='bg-yellow-500/20 text-yellow-400'
                />
                <StatCard
                    label='Min Score'
                    value={s.minScore || "—"}
                    icon='📉'
                    colorClass='bg-red-500/20 text-red-400'
                />
                <StatCard
                    label='Max Score'
                    value={s.maxScore || "—"}
                    icon='📈'
                    colorClass='bg-green-500/20 text-green-400'
                />
            </div>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>Score Distribution</h4>
                    <BarChart
                        data={data.distribution}
                        labelKey='range'
                        valueKey='count'
                        color='blue'
                    />
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-4'>
                        Monthly Trends (Avg Score)
                    </h4>
                    <BarChart
                        data={data.monthlyTrends}
                        labelKey='month'
                        valueKey='averageScore'
                        color='green'
                    />
                </div>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                <h4 className='font-semibold mb-4'>
                    Activity Impact on Credit Score
                </h4>
                <div className='grid grid-cols-3 gap-4'>
                    {[
                        {
                            label: "High Activity (10+ paid)",
                            value: a.highActivity,
                            color: "text-green-400 bg-green-500/20",
                        },
                        {
                            label: "Medium Activity (1-10 paid)",
                            value: a.mediumActivity,
                            color: "text-yellow-400 bg-yellow-500/20",
                        },
                        {
                            label: "Low Activity (0 paid)",
                            value: a.lowActivity,
                            color: "text-red-400 bg-red-500/20",
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className='bg-background rounded-xl p-4 text-center'
                        >
                            <p
                                className={`text-2xl font-bold ${item.color.split(" ")[0]}`}
                            >
                                {item.value || "—"}
                            </p>
                            <p className='text-text-secondary text-xs mt-1'>
                                {item.label}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
