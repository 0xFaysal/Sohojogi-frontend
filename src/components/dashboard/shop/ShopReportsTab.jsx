"use client";

import {useState, useEffect, useRef, useCallback} from "react";
import {useShopStore} from "@/store/shopStore";
import api from "@/services/api";

export function ShopReportsTab() {
    const {fetchReport} = useShopStore();
    const [period, setPeriod] = useState("daily");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const initialized = useRef(false);

    const loadReport = async () => {
        setLoading(true);
        const result = await fetchReport(period, {date});
        if (result && !result.error) {
            setReportData(result);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (!initialized.current) {
            initialized.current = true;
            loadReport();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handlePeriodChange = (p) => {
        setPeriod(p);
    };

    // Helper to safely parse numbers
    const num = (v) => parseFloat(v) || 0;

    // Extract data based on period
    const stats = reportData || {};
    const dues = stats.dues || {};
    const payments = stats.payments || {};
    const pos = stats.pos || {};
    const topProducts = stats.top_products || [];

    return (
        <div className='space-y-6'>
            {/* Period Selector */}
            <div className='flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between'>
                <div className='flex gap-2'>
                    {["daily", "weekly", "monthly"].map((p) => (
                        <button
                            key={p}
                            onClick={() => handlePeriodChange(p)}
                            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors capitalize ${
                                period === p
                                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
                <div className='flex items-center gap-3'>
                    <input
                        type='date'
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none text-sm'
                    />
                    <button
                        onClick={loadReport}
                        disabled={loading}
                        className='px-5 py-2.5 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {loading ? "Loading..." : "Generate"}
                    </button>
                </div>
            </div>

            {/* Loading */}
            {loading && !reportData && (
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[...Array(8)].map((_, i) => (
                        <div
                            key={i}
                            className='bg-surface rounded-2xl p-5 border border-white/10 animate-pulse'
                        >
                            <div className='h-3 bg-surface-light rounded w-20 mb-3' />
                            <div className='h-7 bg-surface-light rounded w-24' />
                        </div>
                    ))}
                </div>
            )}

            {reportData && (
                <>
                    {/* Revenue & Sales Stats */}
                    <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                        <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                            <p className='text-text-secondary text-sm mb-1'>
                                POS Revenue
                            </p>
                            <p className='text-2xl font-bold text-green-400'>
                                ৳{num(pos.revenue).toLocaleString()}
                            </p>
                            <p className='text-green-400 text-xs mt-1'>
                                {pos.sales_count || 0} sales
                            </p>
                        </div>
                        <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                            <p className='text-text-secondary text-sm mb-1'>
                                Payments Collected
                            </p>
                            <p className='text-2xl font-bold text-blue-400'>
                                ৳{num(payments.total).toLocaleString()}
                            </p>
                            <p className='text-blue-400 text-xs mt-1'>
                                {payments.count || 0} payments
                            </p>
                        </div>
                        <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                            <p className='text-text-secondary text-sm mb-1'>
                                Dues Created
                            </p>
                            <p className='text-2xl font-bold text-yellow-400'>
                                ৳{num(dues.total_amount).toLocaleString()}
                            </p>
                            <p className='text-yellow-400 text-xs mt-1'>
                                {dues.created || 0} new dues
                            </p>
                        </div>
                        <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                            <p className='text-text-secondary text-sm mb-1'>
                                Dues Paid
                            </p>
                            <p className='text-2xl font-bold text-emerald-400'>
                                {dues.paid || 0}
                            </p>
                            <p className='text-text-secondary text-xs mt-1'>
                                {dues.cancelled || 0} cancelled
                            </p>
                        </div>
                    </div>

                    {/* Payment Method Breakdown */}
                    {payments.cash || payments.online ? (
                        <div className='grid lg:grid-cols-2 gap-6'>
                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <h3 className='font-semibold text-lg mb-6'>
                                    Payment Methods
                                </h3>
                                <div className='space-y-4'>
                                    <div className='flex items-center justify-between p-3 bg-surface-light rounded-xl'>
                                        <div className='flex items-center gap-3'>
                                            <span className='text-xl'>💵</span>
                                            <div>
                                                <p className='font-medium'>
                                                    Cash
                                                </p>
                                                <p className='text-text-secondary text-xs'>
                                                    {payments.cash?.count || 0}{" "}
                                                    payments
                                                </p>
                                            </div>
                                        </div>
                                        <p className='font-bold text-green-400'>
                                            ৳
                                            {num(
                                                payments.cash?.amount,
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className='flex items-center justify-between p-3 bg-surface-light rounded-xl'>
                                        <div className='flex items-center gap-3'>
                                            <span className='text-xl'>💳</span>
                                            <div>
                                                <p className='font-medium'>
                                                    Online
                                                </p>
                                                <p className='text-text-secondary text-xs'>
                                                    {payments.online?.count ||
                                                        0}{" "}
                                                    payments
                                                </p>
                                            </div>
                                        </div>
                                        <p className='font-bold text-blue-400'>
                                            ৳
                                            {num(
                                                payments.online?.amount,
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Top Products */}
                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <h3 className='font-semibold text-lg mb-6'>
                                    Top Products
                                </h3>
                                {topProducts.length === 0 ? (
                                    <p className='text-text-secondary text-center py-6'>
                                        No product data for this period
                                    </p>
                                ) : (
                                    <div className='space-y-3'>
                                        {topProducts
                                            .slice(0, 8)
                                            .map((product, i) => (
                                                <div
                                                    key={product.id || i}
                                                    className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                                                >
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center text-xs font-bold text-purple-400'>
                                                            {i + 1}
                                                        </div>
                                                        <div>
                                                            <p className='font-medium text-sm'>
                                                                {
                                                                    product.product_name
                                                                }
                                                            </p>
                                                            <p className='text-text-secondary text-xs'>
                                                                {
                                                                    product.quantity_sold
                                                                }{" "}
                                                                sold
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <p className='font-medium text-green-400 text-sm'>
                                                        ৳
                                                        {num(
                                                            product.revenue,
                                                        ).toLocaleString()}
                                                    </p>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}

                    {/* Date Info */}
                    <div className='bg-surface rounded-2xl p-4 border border-white/10 text-center'>
                        <p className='text-text-secondary text-sm'>
                            Report generated for:{" "}
                            <strong>{stats.date || date}</strong>
                            {period === "weekly" &&
                                stats.week_start &&
                                ` (${stats.week_start} - ${stats.week_end})`}
                            {period === "monthly" &&
                                stats.month &&
                                ` (${stats.month})`}
                        </p>
                    </div>
                </>
            )}

            {/* No data */}
            {!loading && !reportData && (
                <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                    <p className='text-4xl mb-3'>📊</p>
                    <p className='text-text-secondary'>
                        Select a period and date to generate a report
                    </p>
                </div>
            )}

            {/* Pro Analytics Section */}
            <ProAnalyticsSection />
        </div>
    );
}

// ── Pro Analytics: Profit Margin + Customer Retention ───────
function ProAnalyticsSection() {
    const [profitData, setProfitData] = useState(null);
    const [retentionData, setRetentionData] = useState(null);
    const [profitLoading, setProfitLoading] = useState(false);
    const [retentionLoading, setRetentionLoading] = useState(false);
    const [profitDays, setProfitDays] = useState(30);
    const [retentionDays, setRetentionDays] = useState(30);
    const [proError, setProError] = useState(null);

    const fetchProfitMargin = useCallback(async () => {
        setProfitLoading(true);
        setProError(null);
        const res = await api.get(
            `/shop/reports/analytics/profit-margin?days=${profitDays}`,
        );
        if (res.error) {
            // Feature may not be available on current tier
            if (res.status === 403) {
                setProError("Pro tier required for advanced analytics");
            }
            setProfitLoading(false);
            return;
        }
        setProfitData(res.data?.data || res.data);
        setProfitLoading(false);
    }, [profitDays]);

    const fetchRetention = useCallback(async () => {
        setRetentionLoading(true);
        const res = await api.get(
            `/shop/reports/analytics/customer-retention?days=${retentionDays}`,
        );
        if (res.error) {
            setRetentionLoading(false);
            return;
        }
        setRetentionData(res.data?.data || res.data);
        setRetentionLoading(false);
    }, [retentionDays]);

    useEffect(() => {
        fetchProfitMargin();
        fetchRetention();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    if (proError) {
        return (
            <div className='bg-surface rounded-2xl p-6 border border-white/10 text-center'>
                <p className='text-2xl mb-2'>🔒</p>
                <p className='text-text-secondary text-sm'>{proError}</p>
                <p className='text-text-secondary text-xs mt-1'>
                    Upgrade to Pro tier for profit margin and customer retention
                    analytics
                </p>
            </div>
        );
    }

    const num = (v) => parseFloat(v) || 0;

    return (
        <div className='space-y-6 mt-8'>
            <h2 className='text-xl font-bold border-b border-white/10 pb-2'>
                Pro Analytics
            </h2>

            {/* Profit Margin Section */}
            <div className='bg-surface rounded-2xl p-6 border border-white/10'>
                <div className='flex items-center justify-between mb-4'>
                    <h3 className='text-lg font-semibold'>💰 Profit Margins</h3>
                    <div className='flex items-center gap-2'>
                        <select
                            value={profitDays}
                            onChange={(e) =>
                                setProfitDays(Number(e.target.value))
                            }
                            className='px-3 py-1.5 bg-background border border-white/10 rounded-lg text-sm'
                        >
                            <option value={7}>7 days</option>
                            <option value={30}>30 days</option>
                            <option value={90}>90 days</option>
                        </select>
                        <button
                            onClick={fetchProfitMargin}
                            disabled={profitLoading}
                            className='px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-sm hover:bg-purple-500/30 disabled:opacity-50'
                        >
                            {profitLoading ? "..." : "Refresh"}
                        </button>
                    </div>
                </div>

                {profitLoading && (
                    <div className='flex justify-center py-8'>
                        <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                )}

                {!profitLoading && profitData && (
                    <div className='space-y-4'>
                        {/* Summary Cards */}
                        <div className='grid grid-cols-2 lg:grid-cols-4 gap-3'>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Revenue
                                </p>
                                <p className='text-lg font-bold text-green-400'>
                                    ৳
                                    {num(
                                        profitData.summary?.total_revenue,
                                    ).toLocaleString()}
                                </p>
                            </div>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Cost
                                </p>
                                <p className='text-lg font-bold text-red-400'>
                                    ৳
                                    {num(
                                        profitData.summary?.total_cost,
                                    ).toLocaleString()}
                                </p>
                            </div>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Profit
                                </p>
                                <p className='text-lg font-bold text-blue-400'>
                                    ৳
                                    {num(
                                        profitData.summary?.total_profit,
                                    ).toLocaleString()}
                                </p>
                            </div>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Margin
                                </p>
                                <p className='text-lg font-bold text-purple-400'>
                                    {num(
                                        profitData.summary
                                            ?.overall_margin_percentage,
                                    )}
                                    %
                                </p>
                            </div>
                        </div>

                        {/* Product Table */}
                        {profitData.products?.length > 0 && (
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                    <thead>
                                        <tr className='text-text-secondary border-b border-white/10'>
                                            <th className='text-left py-2 pr-4'>
                                                Product
                                            </th>
                                            <th className='text-right py-2 px-2'>
                                                Sold
                                            </th>
                                            <th className='text-right py-2 px-2'>
                                                Revenue
                                            </th>
                                            <th className='text-right py-2 px-2'>
                                                Profit
                                            </th>
                                            <th className='text-right py-2 pl-2'>
                                                Margin
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {profitData.products.map((p) => (
                                            <tr
                                                key={p.id}
                                                className='border-b border-white/5'
                                            >
                                                <td className='py-2 pr-4'>
                                                    <p className='font-medium'>
                                                        {p.product_name}
                                                    </p>
                                                    {p.product_code && (
                                                        <p className='text-xs text-text-secondary'>
                                                            {p.product_code}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className='text-right py-2 px-2'>
                                                    {p.total_sold}
                                                </td>
                                                <td className='text-right py-2 px-2'>
                                                    ৳
                                                    {num(
                                                        p.total_revenue,
                                                    ).toLocaleString()}
                                                </td>
                                                <td className='text-right py-2 px-2 text-green-400'>
                                                    ৳
                                                    {num(
                                                        p.total_profit,
                                                    ).toLocaleString()}
                                                </td>
                                                <td className='text-right py-2 pl-2'>
                                                    <span
                                                        className={
                                                            num(
                                                                p.margin_percentage,
                                                            ) >= 20
                                                                ? "text-green-400"
                                                                : num(
                                                                        p.margin_percentage,
                                                                    ) >= 10
                                                                  ? "text-yellow-400"
                                                                  : "text-red-400"
                                                        }
                                                    >
                                                        {num(
                                                            p.margin_percentage,
                                                        )}
                                                        %
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {!profitLoading && !profitData && (
                    <p className='text-center text-text-secondary py-6'>
                        No profit data available yet
                    </p>
                )}
            </div>

            {/* Customer Retention Section */}
            <div className='bg-surface rounded-2xl p-6 border border-white/10'>
                <div className='flex items-center justify-between mb-4'>
                    <h3 className='text-lg font-semibold'>
                        🔄 Customer Retention
                    </h3>
                    <div className='flex items-center gap-2'>
                        <select
                            value={retentionDays}
                            onChange={(e) =>
                                setRetentionDays(Number(e.target.value))
                            }
                            className='px-3 py-1.5 bg-background border border-white/10 rounded-lg text-sm'
                        >
                            <option value={7}>7 days</option>
                            <option value={30}>30 days</option>
                            <option value={90}>90 days</option>
                        </select>
                        <button
                            onClick={fetchRetention}
                            disabled={retentionLoading}
                            className='px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-sm hover:bg-purple-500/30 disabled:opacity-50'
                        >
                            {retentionLoading ? "..." : "Refresh"}
                        </button>
                    </div>
                </div>

                {retentionLoading && (
                    <div className='flex justify-center py-8'>
                        <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                )}

                {!retentionLoading && retentionData && (
                    <div className='space-y-4'>
                        {/* Retention Summary */}
                        <div className='grid grid-cols-3 gap-3'>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Total Customers
                                </p>
                                <p className='text-lg font-bold'>
                                    {retentionData.overview?.total_customers ||
                                        0}
                                </p>
                            </div>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    New
                                </p>
                                <p className='text-lg font-bold text-blue-400'>
                                    {retentionData.overview?.new_customers || 0}
                                </p>
                            </div>
                            <div className='bg-background rounded-xl p-3 text-center'>
                                <p className='text-text-secondary text-xs'>
                                    Returning
                                </p>
                                <p className='text-lg font-bold text-green-400'>
                                    {retentionData.overview
                                        ?.returning_customers || 0}
                                </p>
                            </div>
                        </div>

                        {/* Retention Rate Bar */}
                        {retentionData.overview?.total_customers > 0 && (
                            <div className='bg-background rounded-xl p-4'>
                                <div className='flex justify-between text-sm mb-2'>
                                    <span className='text-text-secondary'>
                                        Retention Rate
                                    </span>
                                    <span className='font-bold text-green-400'>
                                        {Math.round(
                                            (retentionData.overview
                                                .returning_customers /
                                                retentionData.overview
                                                    .total_customers) *
                                                100,
                                        )}
                                        %
                                    </span>
                                </div>
                                <div className='w-full h-3 bg-white/10 rounded-full overflow-hidden'>
                                    <div
                                        className='h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all'
                                        style={{
                                            width: `${Math.round((retentionData.overview.returning_customers / retentionData.overview.total_customers) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Cohort Data */}
                        {retentionData.cohorts?.length > 0 && (
                            <div>
                                <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                    Monthly Cohorts
                                </h4>
                                <div className='grid gap-2'>
                                    {retentionData.cohorts.map((c, i) => (
                                        <div
                                            key={i}
                                            className='flex items-center justify-between bg-background rounded-lg px-4 py-2 text-sm'
                                        >
                                            <span>{c.cohort}</span>
                                            <div className='flex gap-4'>
                                                <span className='text-text-secondary'>
                                                    Size: {c.cohort_size}
                                                </span>
                                                <span className='text-green-400'>
                                                    Active: {c.still_active}
                                                </span>
                                                <span className='font-medium'>
                                                    {c.cohort_size > 0
                                                        ? Math.round(
                                                              (c.still_active /
                                                                  c.cohort_size) *
                                                                  100,
                                                          )
                                                        : 0}
                                                    %
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Top Retained Customers */}
                        {retentionData.top_retained?.length > 0 && (
                            <div>
                                <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                    Top Loyal Customers
                                </h4>
                                <div className='overflow-x-auto'>
                                    <table className='w-full text-sm'>
                                        <thead>
                                            <tr className='text-text-secondary border-b border-white/10'>
                                                <th className='text-left py-2'>
                                                    Customer
                                                </th>
                                                <th className='text-right py-2'>
                                                    Transactions
                                                </th>
                                                <th className='text-right py-2'>
                                                    Due Paid
                                                </th>
                                                <th className='text-right py-2'>
                                                    Last Visit
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {retentionData.top_retained.map(
                                                (c) => (
                                                    <tr
                                                        key={c.user_id}
                                                        className='border-b border-white/5'
                                                    >
                                                        <td className='py-2'>
                                                            <p className='font-medium'>
                                                                {c.first_name}{" "}
                                                                {c.last_name}
                                                            </p>
                                                            <p className='text-xs text-text-secondary'>
                                                                {c.phone}
                                                            </p>
                                                        </td>
                                                        <td className='text-right py-2'>
                                                            {
                                                                c.transaction_count
                                                            }
                                                        </td>
                                                        <td className='text-right py-2 text-green-400'>
                                                            ৳
                                                            {num(
                                                                c.total_due_paid,
                                                            ).toLocaleString()}
                                                        </td>
                                                        <td className='text-right py-2 text-text-secondary'>
                                                            {c.last_transaction_date
                                                                ? new Date(
                                                                      c.last_transaction_date,
                                                                  ).toLocaleDateString(
                                                                      "en-GB",
                                                                      {
                                                                          day: "2-digit",
                                                                          month: "short",
                                                                      },
                                                                  )
                                                                : "—"}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {!retentionLoading && !retentionData && (
                    <p className='text-center text-text-secondary py-6'>
                        No retention data available yet
                    </p>
                )}
            </div>
        </div>
    );
}
