"use client";

import { useState } from "react";
import { useShopStore } from "@/store/shopStore";

export function ShopTransactionsTab({ payments, loading, getStatusColor }) {
    const { fetchPayments } = useShopStore();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("all");
    const [methodFilter, setMethodFilter] = useState("all");

    const paymentList = payments || [];

    const handleFilter = (status, method) => {
        const newStatus = status ?? statusFilter;
        const newMethod = method ?? methodFilter;
        setStatusFilter(newStatus);
        setMethodFilter(newMethod);
        setPage(1);
        fetchPayments({
            page: 1,
            ...(newStatus !== "all" ? { status: newStatus.toUpperCase() } : {}),
            ...(newMethod !== "all" ? { payment_method: newMethod.toUpperCase() } : {}),
        });
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchPayments({
            page: newPage,
            ...(statusFilter !== "all" ? { status: statusFilter.toUpperCase() } : {}),
            ...(methodFilter !== "all" ? { payment_method: methodFilter.toUpperCase() } : {}),
        });
    };

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="flex gap-2">
                    {["all", "completed", "pending", "failed"].map((s) => (
                        <button
                            key={s}
                            onClick={() => handleFilter(s, null)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
                                statusFilter === s
                                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {s === "all" ? "All" : s}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    {["all", "cash", "ssl", "bank"].map((m) => (
                        <button
                            key={m}
                            onClick={() => handleFilter(null, m)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                                methodFilter === m
                                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {m === "all" ? "All Methods" : m === "ssl" ? "Online" : m.charAt(0).toUpperCase() + m.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && paymentList.length === 0 && (
                <div className="bg-surface rounded-2xl border border-white/10 p-6">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4 py-4 border-b border-white/5 animate-pulse">
                            <div className="h-4 bg-surface-light rounded w-24" />
                            <div className="h-4 bg-surface-light rounded w-32" />
                            <div className="h-4 bg-surface-light rounded w-20" />
                        </div>
                    ))}
                </div>
            )}

            {/* Transactions Table */}
            {paymentList.length > 0 && (
                <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                    <th className="p-4 font-medium">Payment Code</th>
                                    <th className="p-4 font-medium">Customer</th>
                                    <th className="p-4 font-medium">Amount</th>
                                    <th className="p-4 font-medium">Method</th>
                                    <th className="p-4 font-medium">Due</th>
                                    <th className="p-4 font-medium">Date</th>
                                    <th className="p-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paymentList.map((payment) => (
                                    <tr key={payment.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-mono text-sm text-text-secondary">{payment.payment_code || `#${String(payment.id).slice(-6)}`}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                                                    {payment.customer?.profile_photo ? (
                                                        <img src={payment.customer.profile_photo} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        (payment.customer?.name || "?").charAt(0).toUpperCase()
                                                    )}
                                                </div>
                                                <span>{payment.customer?.name || "Unknown"}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 font-medium text-green-400">৳{parseFloat(payment.amount || 0).toLocaleString()}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 rounded-lg text-xs font-medium bg-surface-light">
                                                {payment.payment_method === "SSL" ? "Online" : payment.payment_method}
                                            </span>
                                        </td>
                                        <td className="p-4 text-text-secondary text-sm">{payment.due?.due_code || "—"}</td>
                                        <td className="p-4 text-text-secondary">{new Date(payment.created_at).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Empty */}
            {!loading && paymentList.length === 0 && (
                <div className="text-center py-12 bg-surface rounded-2xl border border-white/10">
                    <p className="text-4xl mb-3">💰</p>
                    <p className="text-text-secondary">No payments found</p>
                </div>
            )}

            {/* Pagination */}
            {paymentList.length > 0 && (
                <div className="flex justify-center gap-2">
                    <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1} className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors">Previous</button>
                    <span className="px-4 py-2 text-text-secondary text-sm">Page {page}</span>
                    <button onClick={() => handlePageChange(page + 1)} disabled={paymentList.length < 20} className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors">Next</button>
                </div>
            )}
        </div>
    );
}
