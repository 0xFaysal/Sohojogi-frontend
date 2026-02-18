"use client";

import {useState, useCallback} from "react";
import {PhoneIcon, CheckIcon} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";

export function ShopBakiTab({dues, duesDashboard, loading, getStatusColor}) {
    const {fetchDues, recordPayment, sendReminder} = useShopStore();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentModal, setPaymentModal] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [submitting, setSubmitting] = useState(false);

    const duesList = dues || [];
    const dashboard = duesDashboard || {};
    const counts = dashboard.counts || {};
    const amounts = dashboard.amounts || {};

    const handleFilterChange = (status) => {
        setStatusFilter(status);
        setPage(1);
        fetchDues({
            page: 1,
            ...(status !== "all" ? {status: status.toUpperCase()} : {}),
        });
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchDues({
            page: newPage,
            ...(statusFilter !== "all"
                ? {status: statusFilter.toUpperCase()}
                : {}),
        });
    };

    const handleRecordPayment = async () => {
        if (!paymentModal || !paymentAmount) return;
        setSubmitting(true);
        const result = await recordPayment(paymentModal.id, {
            amount: parseFloat(paymentAmount),
            payment_method: paymentMethod,
        });
        setSubmitting(false);
        if (!result.error) {
            setPaymentModal(null);
            setPaymentAmount("");
            fetchDues({
                page,
                ...(statusFilter !== "all"
                    ? {status: statusFilter.toUpperCase()}
                    : {}),
            });
        }
    };

    const handleSendReminder = async (dueId) => {
        await sendReminder(dueId);
    };

    const statusFilters = [
        {id: "all", label: "All", count: null},
        {id: "active", label: "Active", count: counts.active},
        {id: "partially_paid", label: "Partial", count: counts.partially_paid},
        {id: "overdue", label: "Overdue", count: counts.overdue},
        {id: "pending_approval", label: "Pending", count: counts.pending},
        {id: "paid", label: "Paid", count: counts.paid_this_month},
    ];

    return (
        <div className='space-y-6'>
            {/* Quick Stats */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Total Outstanding
                    </p>
                    <p className='text-2xl font-bold text-yellow-400'>
                        ৳
                        {(
                            parseFloat(amounts.total_outstanding) || 0
                        ).toLocaleString()}
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Overdue Amount
                    </p>
                    <p className='text-2xl font-bold text-red-400'>
                        ৳
                        {(
                            parseFloat(amounts.total_overdue) || 0
                        ).toLocaleString()}
                    </p>
                    <p className='text-red-400 text-xs mt-1'>
                        {counts.overdue || 0} dues overdue
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Collected Today
                    </p>
                    <p className='text-2xl font-bold text-green-400'>
                        ৳
                        {(
                            parseFloat(amounts.collected_today) || 0
                        ).toLocaleString()}
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Collected (Month)
                    </p>
                    <p className='text-2xl font-bold text-green-400'>
                        ৳
                        {(
                            parseFloat(amounts.collected_this_month) || 0
                        ).toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Late Fees & Active Status */}
            {parseFloat(amounts.total_late_fees) > 0 && (
                <div className='bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 flex items-center gap-3'>
                    <span className='text-orange-400 text-xl'>⚠️</span>
                    <p className='text-orange-400 text-sm'>
                        <strong>
                            ৳
                            {parseFloat(
                                amounts.total_late_fees,
                            ).toLocaleString()}
                        </strong>{" "}
                        in accumulated late fees across overdue dues
                    </p>
                </div>
            )}

            {/* Status Filters */}
            <div className='flex flex-wrap gap-2'>
                {statusFilters.map((f) => (
                    <button
                        key={f.id}
                        onClick={() => handleFilterChange(f.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                            statusFilter === f.id
                                ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                        }`}
                    >
                        {f.label}
                        {f.count != null && (
                            <span className='ml-1.5 text-xs opacity-75'>
                                ({f.count})
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && duesList.length === 0 && (
                <div className='space-y-4'>
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className='bg-surface rounded-xl p-4 border border-white/10 animate-pulse'
                        >
                            <div className='flex items-center gap-4'>
                                <div className='w-12 h-12 rounded-full bg-surface-light' />
                                <div className='flex-1'>
                                    <div className='h-4 bg-surface-light rounded w-32 mb-2' />
                                    <div className='h-3 bg-surface-light rounded w-48' />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Dues List */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>Due Records</h3>
                {duesList.length === 0 && !loading ? (
                    <div className='text-center py-8 text-text-secondary'>
                        <p className='text-4xl mb-3'>📋</p>
                        <p>No dues found</p>
                    </div>
                ) : (
                    <div className='space-y-4'>
                        {duesList.map((due) => {
                            const customerName =
                                due.customer?.name || "Unknown";
                            const balance =
                                parseFloat(due.current_balance) || 0;
                            const originalAmount =
                                parseFloat(due.original_amount) || 0;
                            const paidAmount = parseFloat(due.paid_amount) || 0;
                            const paidPercent =
                                originalAmount > 0
                                    ? (
                                          (paidAmount / originalAmount) *
                                          100
                                      ).toFixed(0)
                                    : 0;

                            return (
                                <div
                                    key={due.id}
                                    className='p-4 bg-surface-light rounded-xl'
                                >
                                    <div className='flex items-center justify-between mb-3'>
                                        <div className='flex items-center gap-4'>
                                            <div className='w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold overflow-hidden'>
                                                {due.customer?.profile_photo ? (
                                                    <img
                                                        src={
                                                            due.customer
                                                                .profile_photo
                                                        }
                                                        alt={customerName}
                                                        className='w-full h-full object-cover'
                                                    />
                                                ) : (
                                                    customerName
                                                        .charAt(0)
                                                        .toUpperCase()
                                                )}
                                            </div>
                                            <div>
                                                <p className='font-medium'>
                                                    {customerName}
                                                </p>
                                                <p className='text-text-secondary text-sm'>
                                                    {due.due_code} •{" "}
                                                    {due.description && (
                                                        <span className='italic'>
                                                            {due.description}
                                                        </span>
                                                    )}
                                                </p>
                                                {due.due_date && (
                                                    <p className='text-text-secondary text-xs'>
                                                        Due:{" "}
                                                        {new Date(
                                                            due.due_date,
                                                        ).toLocaleDateString()}
                                                        {due.is_overdue && (
                                                            <span className='text-red-400 ml-2'>
                                                                (
                                                                {
                                                                    due.overdue_days
                                                                }{" "}
                                                                days overdue)
                                                            </span>
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className='text-right'>
                                            <p className='font-bold text-lg'>
                                                ৳{balance.toLocaleString()}
                                            </p>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(due.status)}`}
                                            >
                                                {due.status?.replace("_", " ")}
                                            </span>
                                            {paidAmount > 0 && (
                                                <p className='text-green-400 text-xs mt-1'>
                                                    ৳
                                                    {paidAmount.toLocaleString()}{" "}
                                                    paid ({paidPercent}%)
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    {originalAmount > 0 && paidAmount > 0 && (
                                        <div className='h-2 bg-surface rounded-full overflow-hidden mb-3'>
                                            <div
                                                className='h-full bg-linear-to-r from-green-500 to-emerald-500 rounded-full transition-all'
                                                style={{
                                                    width: `${Math.min(100, (paidAmount / originalAmount) * 100)}%`,
                                                }}
                                            />
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {due.status !== "PAID" &&
                                        due.status !== "CANCELLED" && (
                                            <div className='flex gap-2 pt-3 border-t border-white/5'>
                                                <button
                                                    onClick={() => {
                                                        setPaymentModal(due);
                                                        setPaymentAmount(
                                                            String(balance),
                                                        );
                                                    }}
                                                    className='flex-1 py-2 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/30 transition-colors flex items-center justify-center gap-1'
                                                >
                                                    <CheckIcon /> Record Payment
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleSendReminder(
                                                            due.id,
                                                        )
                                                    }
                                                    className='py-2 px-4 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition-colors flex items-center gap-1'
                                                >
                                                    <PhoneIcon /> Remind
                                                </button>
                                            </div>
                                        )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {duesList.length > 0 && (
                <div className='flex justify-center gap-2'>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-text-secondary text-sm'>
                        Page {page}
                    </span>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={duesList.length < 20}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Payment Modal */}
            {paymentModal && (
                <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4'>
                    <div className='bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10'>
                        <h3 className='text-xl font-bold mb-4'>
                            Record Payment
                        </h3>
                        <p className='text-text-secondary text-sm mb-4'>
                            For: <strong>{paymentModal.customer?.name}</strong>{" "}
                            • Due: <strong>{paymentModal.due_code}</strong>
                        </p>
                        <p className='text-text-secondary text-sm mb-6'>
                            Balance:{" "}
                            <strong className='text-yellow-400'>
                                ৳
                                {(
                                    parseFloat(paymentModal.current_balance) ||
                                    0
                                ).toLocaleString()}
                            </strong>
                        </p>
                        <div className='space-y-4'>
                            <div>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Amount (৳)
                                </label>
                                <input
                                    type='number'
                                    value={paymentAmount}
                                    onChange={(e) =>
                                        setPaymentAmount(e.target.value)
                                    }
                                    placeholder='Enter amount'
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                />
                            </div>
                            <div>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Payment Method
                                </label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) =>
                                        setPaymentMethod(e.target.value)
                                    }
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                >
                                    <option value='CASH'>Cash</option>
                                    <option value='BANK'>Bank Transfer</option>
                                    <option value='SSL'>
                                        Online (SSLCommerz)
                                    </option>
                                </select>
                            </div>
                        </div>
                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={() => setPaymentModal(null)}
                                className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRecordPayment}
                                disabled={submitting || !paymentAmount}
                                className='flex-1 py-3 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                            >
                                {submitting ? "Recording..." : "Record Payment"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
