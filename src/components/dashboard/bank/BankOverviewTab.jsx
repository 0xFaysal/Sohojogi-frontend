"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";

// Simple bar chart component for monthly loan history
const MonthlyChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-text-secondary">
                No data available
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => parseFloat(d.total_disbursed || 0)));

    return (
        <div className="h-64 flex items-end justify-between gap-2 px-4">
            {data.map((item, index) => {
                const height = maxValue > 0 ? (parseFloat(item.total_disbursed || 0) / maxValue) * 100 : 0;
                return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="relative w-full flex flex-col items-center">
                            <div
                                className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-md transition-all duration-500"
                                style={{ height: `${Math.max(height, 5)}%`, minHeight: '8px' }}
                            />
                            <span className="text-xs text-text-secondary absolute -top-5">
                                {(parseFloat(item.total_disbursed || 0) / 1000).toFixed(0)}K
                            </span>
                        </div>
                        <span className="text-xs text-text-secondary">{item.month_name?.slice(0, 3)}</span>
                    </div>
                );
            })}
        </div>
    );
};

export function BankOverviewTab({ agent }) {
    const [stats, setStats] = useState(null);
    const [monthlyHistory, setMonthlyHistory] = useState([]);
    const [topBorrowers, setTopBorrowers] = useState([]);
    const [disbursementSummary, setDisbursementSummary] = useState(null);
    const [repaymentSummary, setRepaymentSummary] = useState(null);
    const [recentApplications, setRecentApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch all dashboard data in parallel
            const [
                statsRes,
                historyRes,
                borrowersRes,
                disbursementRes,
                repaymentRes,
                applicationsRes
            ] = await Promise.all([
                api.get("/bank/dashboard/stats"),
                api.get("/bank/dashboard/monthly-history"),
                api.get("/bank/dashboard/top-borrowers?limit=5"),
                api.get("/bank/dashboard/disbursement-summary"),
                api.get("/bank/dashboard/repayment-summary"),
                api.get("/bank/dashboard/recent-applications?limit=5")
            ]);

            setStats(statsRes.data?.data?.stats || {});
            setMonthlyHistory(historyRes.data?.data?.history || []);
            setTopBorrowers(borrowersRes.data?.data?.borrowers || []);
            setDisbursementSummary(disbursementRes.data?.data?.summary || {});
            setRepaymentSummary(repaymentRes.data?.data?.summary || {});
            setRecentApplications(applicationsRes.data?.data?.applications || []);
        } catch (err) {
            console.error("Error fetching dashboard data:", err);
            setError("Failed to load dashboard data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            PENDING: "bg-yellow-500/20 text-yellow-400",
            APPROVED: "bg-green-500/20 text-green-400",
            REJECTED: "bg-red-500/20 text-red-400",
            UNDER_REVIEW: "bg-blue-500/20 text-blue-400",
            DOCUMENTS_REQUESTED: "bg-orange-500/20 text-orange-400",
        };
        return colors[status] || "bg-gray-500/20 text-gray-400";
    };

    const formatCurrency = (amount) => {
        const num = parseFloat(amount || 0);
        if (num >= 10000000) return `৳${(num / 10000000).toFixed(2)} Cr`;
        if (num >= 100000) return `৳${(num / 100000).toFixed(2)} L`;
        if (num >= 1000) return `৳${(num / 1000).toFixed(1)}K`;
        return `৳${num.toFixed(0)}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={fetchDashboardData}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <span className="text-yellow-400 text-lg">⏳</span>
                        </div>
                        <span className="text-text-secondary text-sm">Pending</span>
                    </div>
                    <p className="text-2xl font-bold">{stats?.pending_applications || 0}</p>
                    <p className="text-yellow-400 text-sm mt-1">Awaiting review</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <span className="text-green-400 text-lg">✓</span>
                        </div>
                        <span className="text-text-secondary text-sm">Active Loans</span>
                    </div>
                    <p className="text-2xl font-bold">{stats?.active_loans || 0}</p>
                    <p className="text-green-400 text-sm mt-1">{formatCurrency(stats?.total_active_amount)}</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <span className="text-red-400 text-lg">⚠️</span>
                        </div>
                        <span className="text-text-secondary text-sm">Overdue</span>
                    </div>
                    <p className="text-2xl font-bold">{stats?.overdue_emis || 0}</p>
                    <p className="text-red-400 text-sm mt-1">{formatCurrency(stats?.total_overdue_amount)}</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <span className="text-blue-400 text-lg">📈</span>
                        </div>
                        <span className="text-text-secondary text-sm">This Month</span>
                    </div>
                    <p className="text-2xl font-bold">{stats?.this_month_disbursements || 0}</p>
                    <p className="text-blue-400 text-sm mt-1">{formatCurrency(stats?.this_month_amount)}</p>
                </div>
            </div>

            {/* Monthly Loan History Chart */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-lg">Monthly Loan Disbursement History</h3>
                    <span className="text-text-secondary text-sm">Last 12 months</span>
                </div>
                <MonthlyChart data={monthlyHistory} />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Top 5 Borrowers */}
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <h3 className="font-semibold text-lg mb-6">Top 5 Loan Borrowers</h3>
                    <div className="space-y-4">
                        {topBorrowers.length > 0 ? (
                            topBorrowers.map((borrower, index) => (
                                <div key={borrower.user_id} className="flex items-center gap-4 p-3 bg-surface-light rounded-xl">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                                        index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                                        index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                                        index === 2 ? 'bg-gradient-to-br from-orange-600 to-orange-800' :
                                        'bg-gradient-to-br from-blue-500 to-cyan-500'
                                    }`}>
                                        {index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{borrower.user_name}</p>
                                        <p className="text-text-secondary text-xs">{borrower.total_loans} loans</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-medium">{formatCurrency(borrower.total_borrowed)}</p>
                                        <p className="text-xs text-text-secondary">
                                            Score: {borrower.credit_score || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-text-secondary text-center py-8">No borrowers found</p>
                        )}
                    </div>
                </div>

                {/* Loan Disbursement & Repayment Summary */}
                <div className="space-y-6">
                    {/* Disbursement Summary */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">Disbursement Summary</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-green-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Total Disbursed</p>
                                <p className="text-xl font-bold text-green-400">
                                    {formatCurrency(disbursementSummary?.total_disbursed)}
                                </p>
                            </div>
                            <div className="p-4 bg-blue-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Total Loans</p>
                                <p className="text-xl font-bold text-blue-400">
                                    {disbursementSummary?.total_disbursements || 0}
                                </p>
                            </div>
                            <div className="p-4 bg-cyan-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">This Month</p>
                                <p className="text-xl font-bold text-cyan-400">
                                    {formatCurrency(disbursementSummary?.this_month_disbursed)}
                                </p>
                            </div>
                            <div className="p-4 bg-purple-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Avg. Amount</p>
                                <p className="text-xl font-bold text-purple-400">
                                    {formatCurrency(disbursementSummary?.avg_disbursement)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Repayment Summary */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">Repayment Summary</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-green-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Total Collected</p>
                                <p className="text-xl font-bold text-green-400">
                                    {formatCurrency(repaymentSummary?.total_repaid)}
                                </p>
                            </div>
                            <div className="p-4 bg-yellow-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Pending EMIs</p>
                                <p className="text-xl font-bold text-yellow-400">
                                    {repaymentSummary?.pending_emis || 0}
                                </p>
                            </div>
                            <div className="p-4 bg-red-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Overdue Amount</p>
                                <p className="text-xl font-bold text-red-400">
                                    {formatCurrency(repaymentSummary?.overdue_amount)}
                                </p>
                            </div>
                            <div className="p-4 bg-emerald-500/10 rounded-xl">
                                <p className="text-text-secondary text-sm">Recovery Rate</p>
                                <p className="text-xl font-bold text-emerald-400">
                                    {repaymentSummary?.recovery_rate 
                                        ? `${parseFloat(repaymentSummary.recovery_rate).toFixed(1)}%` 
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Applications */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Recent Loan Applications</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                <th className="pb-4 font-medium">Applicant</th>
                                <th className="pb-4 font-medium">Product</th>
                                <th className="pb-4 font-medium">Amount</th>
                                <th className="pb-4 font-medium">Tenure</th>
                                <th className="pb-4 font-medium">Status</th>
                                <th className="pb-4 font-medium">Applied</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {recentApplications.length > 0 ? (
                                recentApplications.map((app) => (
                                    <tr key={app.id} className="text-sm">
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                                                    {app.user_name?.charAt(0) || '?'}
                                                </div>
                                                <span className="font-medium">{app.user_name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 text-text-secondary">{app.product_name || 'N/A'}</td>
                                        <td className="py-4 font-medium">{formatCurrency(app.requested_amount)}</td>
                                        <td className="py-4 text-text-secondary">{app.tenure_months} months</td>
                                        <td className="py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td className="py-4 text-text-secondary">
                                            {new Date(app.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-text-secondary">
                                        No recent applications
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
