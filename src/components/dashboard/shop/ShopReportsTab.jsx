"use client";

import {useState, useEffect, useRef} from "react";
import {useShopStore} from "@/store/shopStore";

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
        </div>
    );
}
