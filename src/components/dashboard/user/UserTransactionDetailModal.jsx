"use client";

import {useState, useEffect} from "react";
import {toast} from "react-toastify";
import {useUserStore} from "@/store/userStore";

// ─── Icons ─────────────────────────────────────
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
const ChevronRight = () => (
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
            d='M9 5l7 7-7 7'
        />
    </svg>
);

// ─── Helpers ───────────────────────────────────
function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    if (!d) return "N/A";
    return new Date(d).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}
function formatFullDate(d) {
    if (!d) return "N/A";
    return new Date(d).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStatusStyle(s) {
    switch (s) {
        case "PAID":
        case "COMPLETED":
            return "bg-green-500/20 text-green-400";
        case "PENDING":
        case "PENDING_APPROVAL":
            return "bg-yellow-500/20 text-yellow-400";
        case "ACTIVE":
        case "PARTIALLY_PAID":
            return "bg-blue-500/20 text-blue-400";
        case "OVERDUE":
            return "bg-red-500/20 text-red-400";
        case "DISPUTED":
            return "bg-amber-500/20 text-amber-400";
        case "CANCELLED":
        case "FAILED":
            return "bg-gray-500/20 text-gray-400";
        default:
            return "bg-gray-500/20 text-gray-400";
    }
}

function getPaymentMethodIcon(method) {
    switch (method) {
        case "CASH":
            return "💵";
        case "BKASH":
            return "📱";
        case "NAGAD":
            return "📲";
        case "ROCKET":
            return "🚀";
        case "CARD":
            return "💳";
        case "BANK_TRANSFER":
            return "🏦";
        case "SSL_COMMERZ":
            return "🔒";
        default:
            return "💰";
    }
}

// ─── Skeleton ──────────────────────────────────
function DetailSkeleton() {
    return (
        <div className='animate-pulse space-y-6 p-6'>
            <div className='flex items-center gap-4'>
                <div className='w-14 h-14 rounded-2xl bg-surface-alt' />
                <div className='flex-1 space-y-2'>
                    <div className='h-5 bg-surface-alt rounded w-40' />
                    <div className='h-3 bg-surface-alt rounded w-24' />
                </div>
            </div>
            <div className='grid grid-cols-2 gap-4'>
                {[...Array(4)].map((_, i) => (
                    <div key={i} className='h-20 bg-surface-alt rounded-xl' />
                ))}
            </div>
            <div className='h-32 bg-surface-alt rounded-xl' />
        </div>
    );
}

// ═════════════════════════════════════════════════
export function UserTransactionDetailModal({dueId, onClose, onPay, onDispute}) {
    const {fetchTransactionDetail, fetchDueItems} = useUserStore();
    const [detail, setDetail] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("overview"); // overview | items | payments | timeline

    useEffect(() => {
        if (!dueId) return;
        let cancelled = false;
        (async () => {
            const [detailResult, itemsResult] = await Promise.all([
                fetchTransactionDetail(dueId),
                fetchDueItems(dueId),
            ]);
            if (cancelled) return;
            const d = detailResult?.transaction || detailResult;
            setDetail(d);
            setItems(itemsResult || d?.items || []);
            setLoading(false);
        })();
        return () => {
            cancelled = true;
        };
    }, [dueId, fetchTransactionDetail, fetchDueItems]);

    if (!dueId) return null;

    const t = detail || {};
    const shopName = t.shop_name || "Unknown Shop";
    const totalAmount =
        Number(t.total_amount) || Number(t.original_amount) || 0;
    const currentBalance = Number(t.current_balance) || 0;
    const paidAmount = t.summary?.total_paid || totalAmount - currentBalance;
    const lateFee = Number(t.late_fee) || 0;
    const payments = t.payments || [];
    const hasDispute = t.active_dispute;
    const status = t.status || "";
    const canPay = ["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(status);
    const canDispute =
        !hasDispute &&
        !["PENDING_APPROVAL", "CANCELLED", "PAID", "DISPUTED"].includes(status);
    const progress =
        totalAmount > 0 ? Math.min((paidAmount / totalAmount) * 100, 100) : 0;

    const sections = [
        {id: "overview", label: "Overview"},
        {id: "items", label: `Items (${items.length})`},
        {id: "payments", label: `Payments (${payments.length})`},
        {id: "timeline", label: "Timeline"},
    ];

    // Build timeline from payments and status changes
    const timeline = [];
    if (t.created_at)
        timeline.push({
            date: t.created_at,
            event: "Due created by shop",
            type: "create",
        });
    if (t.user_approved_at)
        timeline.push({
            date: t.user_approved_at,
            event: "Approved by you",
            type: "approve",
        });
    if (t.user_rejection_reason)
        timeline.push({
            date: t.updated_at,
            event: `Rejected: ${t.user_rejection_reason}`,
            type: "reject",
        });
    payments.forEach((p) => {
        timeline.push({
            date: p.created_at,
            event: `Payment of ${formatCurrency(p.amount)} via ${(p.payment_method || "").replace(/_/g, " ")} — ${p.status}`,
            type: p.status === "COMPLETED" ? "payment" : "pending",
        });
    });
    if (t.paid_at)
        timeline.push({
            date: t.paid_at,
            event: "Due fully paid",
            type: "complete",
        });
    timeline.sort((a, b) => new Date(a.date) - new Date(b.date));

    const timelineColors = {
        create: "bg-blue-500",
        approve: "bg-green-500",
        reject: "bg-red-500",
        payment: "bg-emerald-500",
        pending: "bg-yellow-500",
        complete: "bg-green-500",
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-0 right-0 h-full w-full max-w-lg bg-surface border-l border-border z-101 flex flex-col'>
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-border shrink-0'>
                    <div>
                        <h3 className='font-bold text-lg'>
                            Transaction Details
                        </h3>
                        {!loading && (
                            <p className='text-xs text-text-secondary font-mono'>
                                {t.due_code || ""}
                            </p>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        className='p-2 hover:bg-surface-alt rounded-xl transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {loading ? (
                    <DetailSkeleton />
                ) : (
                    <div className='flex-1 overflow-y-auto'>
                        {/* Shop Card */}
                        <div className='p-5 border-b border-border'>
                            <div className='flex items-center gap-4'>
                                <div className='w-14 h-14 rounded-2xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl overflow-hidden'>
                                    {t.shop_logo ? (
                                        <img
                                            src={t.shop_logo}
                                            alt={shopName}
                                            className='w-full h-full object-cover'
                                        />
                                    ) : (
                                        shopName.charAt(0)
                                    )}
                                </div>
                                <div className='flex-1'>
                                    <p className='font-semibold text-lg'>
                                        {shopName}
                                    </p>
                                    <p className='text-sm text-text-secondary'>
                                        {t.shop_type || ""}
                                    </p>
                                    {t.shop_phone && (
                                        <p className='text-xs text-text-secondary'>
                                            {t.shop_phone}
                                        </p>
                                    )}
                                </div>
                                <span
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium ${getStatusStyle(status)}`}
                                >
                                    {status.replace(/_/g, " ")}
                                </span>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className='p-5 grid grid-cols-2 gap-3'>
                            <div className='bg-surface-alt rounded-xl p-4'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Total Amount
                                </p>
                                <p className='text-xl font-bold'>
                                    {formatCurrency(totalAmount)}
                                </p>
                                {lateFee > 0 && (
                                    <p className='text-xs text-red-400 mt-1'>
                                        +{formatCurrency(lateFee)} late fee
                                    </p>
                                )}
                            </div>
                            <div className='bg-surface-alt rounded-xl p-4'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Balance Due
                                </p>
                                <p
                                    className={`text-xl font-bold ${currentBalance > 0 ? "text-amber-400" : "text-green-400"}`}
                                >
                                    {formatCurrency(currentBalance)}
                                </p>
                            </div>
                            <div className='bg-surface-alt rounded-xl p-4'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Amount Paid
                                </p>
                                <p className='text-xl font-bold text-green-400'>
                                    {formatCurrency(paidAmount)}
                                </p>
                            </div>
                            <div className='bg-surface-alt rounded-xl p-4'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Due Date
                                </p>
                                <p className='text-base font-semibold'>
                                    {formatDate(t.due_date)}
                                </p>
                                {t.is_overdue && (
                                    <p className='text-xs text-red-400 mt-1'>
                                        {t.overdue_days}d overdue
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Payment Progress */}
                        {progress > 0 && (
                            <div className='px-5 pb-4'>
                                <div className='flex justify-between text-sm mb-2'>
                                    <span className='text-text-secondary'>
                                        Payment Progress
                                    </span>
                                    <span className='font-medium'>
                                        {progress.toFixed(0)}%
                                    </span>
                                </div>
                                <div className='h-2.5 bg-surface-alt rounded-full overflow-hidden'>
                                    <div
                                        className='h-full bg-linear-to-r from-green-500 to-emerald-500 rounded-full transition-all'
                                        style={{width: `${progress}%`}}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Dispute Warning */}
                        {hasDispute && (
                            <div className='mx-5 mb-4 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3'>
                                <span className='text-xl'>⚠️</span>
                                <div>
                                    <p className='text-sm font-medium text-amber-400'>
                                        Active Dispute
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        Code: {hasDispute.dispute_code} —
                                        Status: {hasDispute.status}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Section Tabs */}
                        <div className='px-5 flex gap-1 border-b border-border'>
                            {sections.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setActiveSection(s.id)}
                                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                                        activeSection === s.id
                                            ? "border-purple-500 text-purple-400"
                                            : "border-transparent text-text-secondary hover:text-text"
                                    }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        {/* Section Content */}
                        <div className='p-5'>
                            {activeSection === "overview" && (
                                <div className='space-y-4'>
                                    {t.description && (
                                        <div>
                                            <p className='text-xs text-text-secondary mb-1'>
                                                Description
                                            </p>
                                            <p className='text-sm bg-surface-alt rounded-xl p-3'>
                                                {t.description}
                                            </p>
                                        </div>
                                    )}
                                    <div className='grid grid-cols-2 gap-3 text-sm'>
                                        <div>
                                            <p className='text-xs text-text-secondary mb-1'>
                                                Created
                                            </p>
                                            <p>
                                                {formatFullDate(t.created_at)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className='text-xs text-text-secondary mb-1'>
                                                Grace Period
                                            </p>
                                            <p>
                                                {t.grace_period_days || 3} days
                                            </p>
                                        </div>
                                        {t.shop_address && (
                                            <div className='col-span-2'>
                                                <p className='text-xs text-text-secondary mb-1'>
                                                    Shop Address
                                                </p>
                                                <p>
                                                    {t.shop_address}
                                                    {t.district_name
                                                        ? `, ${t.district_name}`
                                                        : ""}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeSection === "items" && (
                                <div className='space-y-3'>
                                    {items.length === 0 ? (
                                        <div className='text-center py-8 text-text-secondary'>
                                            <p className='text-3xl mb-2'>📦</p>
                                            <p className='text-sm'>
                                                No itemized details available
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {items.map((item, idx) => (
                                                <div
                                                    key={item.item_id || idx}
                                                    className='flex items-center justify-between p-3 bg-surface-alt rounded-xl'
                                                >
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm font-bold'>
                                                            {idx + 1}
                                                        </div>
                                                        <div>
                                                            <p className='font-medium text-sm'>
                                                                {item.item_name ||
                                                                    item.product_name ||
                                                                    `Item ${idx + 1}`}
                                                            </p>
                                                            <p className='text-xs text-text-secondary'>
                                                                {item.quantity}{" "}
                                                                ×{" "}
                                                                {formatCurrency(
                                                                    item.unit_price,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <p className='font-semibold'>
                                                        {formatCurrency(
                                                            item.total_price,
                                                        )}
                                                    </p>
                                                </div>
                                            ))}
                                            <div className='flex justify-between p-3 border-t border-border font-semibold'>
                                                <span>Total</span>
                                                <span>
                                                    {formatCurrency(
                                                        t.original_amount ||
                                                            totalAmount,
                                                    )}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {activeSection === "payments" && (
                                <div className='space-y-3'>
                                    {payments.length === 0 ? (
                                        <div className='text-center py-8 text-text-secondary'>
                                            <p className='text-3xl mb-2'>💳</p>
                                            <p className='text-sm'>
                                                No payments recorded yet
                                            </p>
                                        </div>
                                    ) : (
                                        payments.map((p, idx) => (
                                            <div
                                                key={p.payment_id || idx}
                                                className='p-4 bg-surface-alt rounded-xl'
                                            >
                                                <div className='flex items-center justify-between mb-2'>
                                                    <div className='flex items-center gap-3'>
                                                        <span className='text-xl'>
                                                            {getPaymentMethodIcon(
                                                                p.payment_method,
                                                            )}
                                                        </span>
                                                        <div>
                                                            <p className='font-medium text-sm'>
                                                                {(
                                                                    p.payment_method ||
                                                                    ""
                                                                ).replace(
                                                                    /_/g,
                                                                    " ",
                                                                )}
                                                            </p>
                                                            <p className='text-xs text-text-secondary'>
                                                                {formatFullDate(
                                                                    p.created_at,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className='text-right'>
                                                        <p className='font-bold text-green-400'>
                                                            {formatCurrency(
                                                                p.amount,
                                                            )}
                                                        </p>
                                                        <span
                                                            className={`text-xs px-2 py-0.5 rounded-full ${getStatusStyle(p.status)}`}
                                                        >
                                                            {p.status}
                                                        </span>
                                                    </div>
                                                </div>
                                                {p.receipt_number && (
                                                    <p className='text-xs text-text-secondary mt-1'>
                                                        Receipt:{" "}
                                                        {p.receipt_number}
                                                    </p>
                                                )}
                                                {p.marked_by && (
                                                    <p className='text-xs text-text-secondary'>
                                                        Marked by: {p.marked_by}
                                                    </p>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {activeSection === "timeline" && (
                                <div className='relative'>
                                    {timeline.length === 0 ? (
                                        <div className='text-center py-8 text-text-secondary'>
                                            <p className='text-3xl mb-2'>📅</p>
                                            <p className='text-sm'>
                                                No activity yet
                                            </p>
                                        </div>
                                    ) : (
                                        <div className='space-y-0'>
                                            {timeline.map((entry, idx) => (
                                                <div
                                                    key={idx}
                                                    className='flex gap-4 pb-6 last:pb-0'
                                                >
                                                    <div className='flex flex-col items-center'>
                                                        <div
                                                            className={`w-3 h-3 rounded-full ${timelineColors[entry.type] || "bg-gray-500"} shrink-0`}
                                                        />
                                                        {idx <
                                                            timeline.length -
                                                                1 && (
                                                            <div className='w-px flex-1 bg-border mt-1' />
                                                        )}
                                                    </div>
                                                    <div className='pb-2'>
                                                        <p className='text-sm font-medium'>
                                                            {entry.event}
                                                        </p>
                                                        <p className='text-xs text-text-secondary'>
                                                            {formatFullDate(
                                                                entry.date,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Bottom Action Bar */}
                {!loading && (
                    <div className='p-5 border-t border-border shrink-0 flex gap-3'>
                        {canPay && (
                            <button
                                onClick={() => {
                                    onClose();
                                    onPay?.(t);
                                }}
                                className='flex-1 py-3 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2'
                            >
                                💳 Pay Now
                            </button>
                        )}
                        {canDispute && (
                            <button
                                onClick={() => {
                                    onClose();
                                    onDispute?.(t);
                                }}
                                className='px-4 py-3 border border-amber-500/30 text-amber-400 rounded-xl text-sm font-medium hover:bg-amber-500/10 transition-all'
                            >
                                Report Issue
                            </button>
                        )}
                        {!canPay && !canDispute && (
                            <button
                                onClick={onClose}
                                className='flex-1 py-3 border border-border rounded-xl text-sm font-medium hover:bg-surface-alt transition-all'
                            >
                                Close
                            </button>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
