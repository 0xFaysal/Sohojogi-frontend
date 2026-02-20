"use client";

import {useState, useEffect, useCallback} from "react";
import {toast} from "react-toastify";
import {PhoneIcon, CheckIcon} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";

// ─── Icons ───────────────────────────
const XIcon = () => (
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
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);
const CalendarIcon = () => (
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
            d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
        />
    </svg>
);
const EyeIcon = () => (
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
            d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
        />
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
        />
    </svg>
);

const PAYMENT_METHODS = [
    {id: "CASH", label: "Cash", icon: "💵"},
    {id: "BKASH", label: "bKash", icon: "📱"},
    {id: "NAGAD", label: "Nagad", icon: "📲"},
    {id: "ROCKET", label: "Rocket", icon: "🚀"},
    {id: "CARD", label: "Card", icon: "💳"},
    {id: "BANK_TRANSFER", label: "Bank Transfer", icon: "🏦"},
];

function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    return d
        ? new Date(d).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
          })
        : "N/A";
}

// ═══════════════════════════════════════
// Due Detail Modal (Slide-in panel)
// ═══════════════════════════════════════
function DueDetailModal({dueId, onClose, onRecordPayment, onExtend}) {
    const {fetchDueDetail} = useShopStore();
    const [due, setDue] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!dueId) return;
        (async () => {
            setLoading(true);
            const res = await fetchDueDetail(dueId);
            setDue(res?.data || res);
            setLoading(false);
        })();
    }, [dueId, fetchDueDetail]);

    if (!dueId) return null;

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-0 right-0 h-full w-full max-w-lg bg-surface border-l border-border z-101 flex flex-col overflow-y-auto'>
                <div className='flex items-center justify-between p-5 border-b border-border'>
                    <h3 className='font-bold text-lg'>Due Details</h3>
                    <button
                        onClick={onClose}
                        className='p-2 hover:bg-surface-alt rounded-xl transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {loading ? (
                    <div className='flex-1 flex items-center justify-center'>
                        <div className='w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                ) : due ? (
                    <div className='p-5 space-y-5'>
                        {/* Customer Info */}
                        <div className='flex items-center gap-4 p-4 bg-surface-alt rounded-xl'>
                            <div className='w-14 h-14 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg overflow-hidden'>
                                {due.customer?.profile_photo ? (
                                    <img
                                        src={due.customer.profile_photo}
                                        alt=''
                                        className='w-full h-full object-cover'
                                    />
                                ) : (
                                    (due.customer?.name || "U")
                                        .charAt(0)
                                        .toUpperCase()
                                )}
                            </div>
                            <div>
                                <p className='font-bold text-lg'>
                                    {due.customer?.name || "Unknown"}
                                </p>
                                {due.customer?.phone && (
                                    <p className='text-sm text-text-secondary'>
                                        {due.customer.phone}
                                    </p>
                                )}
                                <p className='text-xs text-text-secondary font-mono'>
                                    {due.due_code}
                                </p>
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className='grid grid-cols-2 gap-3'>
                            <div className='p-3 bg-surface-alt rounded-xl'>
                                <p className='text-xs text-text-secondary'>
                                    Original
                                </p>
                                <p className='font-bold'>
                                    {formatCurrency(due.original_amount)}
                                </p>
                            </div>
                            <div className='p-3 bg-surface-alt rounded-xl'>
                                <p className='text-xs text-text-secondary'>
                                    Balance
                                </p>
                                <p className='font-bold text-amber-400'>
                                    {formatCurrency(due.current_balance)}
                                </p>
                            </div>
                            <div className='p-3 bg-surface-alt rounded-xl'>
                                <p className='text-xs text-text-secondary'>
                                    Paid
                                </p>
                                <p className='font-bold text-green-400'>
                                    {formatCurrency(
                                        (Number(due.original_amount) || 0) -
                                            (Number(due.current_balance) || 0),
                                    )}
                                </p>
                            </div>
                            <div className='p-3 bg-surface-alt rounded-xl'>
                                <p className='text-xs text-text-secondary'>
                                    Due Date
                                </p>
                                <p
                                    className={`font-bold ${due.is_overdue ? "text-red-400" : ""}`}
                                >
                                    {formatDate(due.due_date)}
                                </p>
                            </div>
                        </div>

                        {/* Status & Info */}
                        {due.description && (
                            <div>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Description
                                </p>
                                <p className='text-sm'>{due.description}</p>
                            </div>
                        )}
                        {due.is_overdue && (
                            <div className='bg-red-500/10 border border-red-500/20 rounded-xl p-3'>
                                <p className='text-sm text-red-400 font-medium'>
                                    ⚠️ Overdue by {due.overdue_days} days
                                </p>
                                {due.late_fee > 0 && (
                                    <p className='text-xs text-red-400/70 mt-1'>
                                        Late fee: {formatCurrency(due.late_fee)}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Items */}
                        {due.items?.length > 0 && (
                            <div>
                                <p className='text-sm font-medium mb-2'>
                                    Items ({due.items.length})
                                </p>
                                <div className='space-y-2'>
                                    {due.items.map((item, idx) => (
                                        <div
                                            key={item.id || idx}
                                            className='flex justify-between text-sm p-2 bg-surface-alt rounded-lg'
                                        >
                                            <span>
                                                {item.item_name ||
                                                    item.product_name ||
                                                    `Item ${idx + 1}`}{" "}
                                                {item.quantity > 1 &&
                                                    `×${item.quantity}`}
                                            </span>
                                            <span className='font-medium'>
                                                {formatCurrency(
                                                    item.total_price,
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Payments */}
                        {due.payments?.length > 0 && (
                            <div>
                                <p className='text-sm font-medium mb-2'>
                                    Payments ({due.payments.length})
                                </p>
                                <div className='space-y-2'>
                                    {due.payments.map((p, idx) => (
                                        <div
                                            key={p.id || idx}
                                            className='flex justify-between items-center text-sm p-2 bg-surface-alt rounded-lg'
                                        >
                                            <div>
                                                <p className='font-medium text-green-400'>
                                                    {formatCurrency(p.amount)}
                                                </p>
                                                <p className='text-xs text-text-secondary'>
                                                    {(
                                                        p.payment_method || ""
                                                    ).replace(/_/g, " ")}{" "}
                                                    · {formatDate(p.created_at)}
                                                </p>
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                                    p.status === "COMPLETED"
                                                        ? "bg-green-500/10 text-green-400"
                                                        : "bg-amber-500/10 text-amber-400"
                                                }`}
                                            >
                                                {(p.status || "").toLowerCase()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        {due.status !== "PAID" &&
                            due.status !== "CANCELLED" && (
                                <div className='flex gap-3 pt-3 border-t border-border'>
                                    <button
                                        onClick={() => {
                                            onClose();
                                            onRecordPayment(due);
                                        }}
                                        className='flex-1 py-2.5 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-all'
                                    >
                                        💵 Record Payment
                                    </button>
                                    <button
                                        onClick={() => {
                                            onClose();
                                            onExtend(due);
                                        }}
                                        className='flex-1 py-2.5 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-all'
                                    >
                                        📅 Extend Date
                                    </button>
                                </div>
                            )}
                    </div>
                ) : (
                    <div className='flex-1 flex items-center justify-center text-text-secondary'>
                        Due not found
                    </div>
                )}
            </div>
        </>
    );
}

// ═══════════════════════════════════════
// Extend Due Date Modal
// ═══════════════════════════════════════
function ExtendDueDateModal({due, onClose}) {
    const {extendDueDate, fetchDues} = useShopStore();
    const [newDate, setNewDate] = useState("");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    // Minimum date: tomorrow (computed once on mount via lazy init)
    const [minDate] = useState(
        () => new Date(Date.now() + 86400000).toISOString().split("T")[0],
    );

    if (!due) return null;

    const handleExtend = async () => {
        if (!newDate) return toast.error("Please select a new due date");
        if (!reason.trim()) return toast.error("Please provide a reason");
        setLoading(true);
        const result = await extendDueDate(due.id, newDate, reason.trim());
        setLoading(false);
        if (result?.error) {
            toast.error(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to extend due date",
            );
        } else {
            toast.success("Due date extended successfully!");
            fetchDues({page: 1});
            onClose();
        }
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                <div className='flex items-center gap-3 mb-4'>
                    <div className='p-2 bg-blue-500/20 rounded-xl text-blue-400'>
                        <CalendarIcon />
                    </div>
                    <div>
                        <h3 className='font-bold text-lg'>Extend Due Date</h3>
                        <p className='text-sm text-text-secondary'>
                            {due.customer?.name} — {due.due_code}
                        </p>
                    </div>
                </div>
                <div className='bg-surface-alt rounded-xl p-3 mb-4'>
                    <div className='flex justify-between text-sm'>
                        <span className='text-text-secondary'>
                            Current Due Date
                        </span>
                        <span className='font-medium'>
                            {formatDate(due.due_date)}
                        </span>
                    </div>
                    <div className='flex justify-between text-sm mt-1'>
                        <span className='text-text-secondary'>Balance</span>
                        <span className='font-bold text-amber-400'>
                            {formatCurrency(due.current_balance)}
                        </span>
                    </div>
                </div>
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-2'>
                            New Due Date <span className='text-red-400'>*</span>
                        </label>
                        <input
                            type='date'
                            value={newDate}
                            min={minDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-blue-500 focus:outline-none text-sm'
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-2'>
                            Reason <span className='text-red-400'>*</span>
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder='Why are you extending this due date?'
                            rows={3}
                            className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-blue-500 focus:outline-none resize-none text-sm'
                        />
                    </div>
                </div>
                <div className='flex gap-3 mt-6'>
                    <button
                        onClick={onClose}
                        className='flex-1 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleExtend}
                        disabled={!newDate || !reason.trim() || loading}
                        className='flex-1 py-3 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50 transition-all'
                    >
                        {loading ? "Extending..." : "Extend Date"}
                    </button>
                </div>
            </div>
        </>
    );
}

// ═══════════════════════════════════════
// Cancel Due Modal
// ═══════════════════════════════════════
function CancelDueModal({due, onClose}) {
    const {cancelDue, fetchDues} = useShopStore();
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    if (!due) return null;

    const handleCancel = async () => {
        if (reason.trim().length < 5)
            return toast.error("Please provide a reason (min 5 chars)");
        setLoading(true);
        const result = await cancelDue(due.id, reason.trim());
        setLoading(false);
        if (result?.error) {
            toast.error(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to cancel due",
            );
        } else {
            toast.success("Due cancelled successfully");
            fetchDues({page: 1});
            onClose();
        }
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                <div className='flex items-center gap-3 mb-4'>
                    <div className='p-2 bg-red-500/20 rounded-xl text-red-400'>
                        <XIcon />
                    </div>
                    <div>
                        <h3 className='font-bold text-lg'>Cancel Due</h3>
                        <p className='text-sm text-text-secondary'>
                            {due.customer?.name} —{" "}
                            {formatCurrency(due.current_balance)}
                        </p>
                    </div>
                </div>
                <p className='text-sm text-amber-400 bg-amber-500/10 rounded-xl p-3 mb-4'>
                    ⚠️ This action cannot be undone. The due will be permanently
                    cancelled.
                </p>
                <div>
                    <label className='block text-sm text-text-secondary mb-2'>
                        Reason <span className='text-red-400'>*</span>
                    </label>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder='Why are you cancelling this due?'
                        rows={3}
                        className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none resize-none text-sm'
                    />
                </div>
                <div className='flex gap-3 mt-6'>
                    <button
                        onClick={onClose}
                        className='flex-1 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                    >
                        Keep Due
                    </button>
                    <button
                        onClick={handleCancel}
                        disabled={reason.trim().length < 5 || loading}
                        className='flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-all'
                    >
                        {loading ? "Cancelling..." : "Cancel Due"}
                    </button>
                </div>
            </div>
        </>
    );
}

// ═══════════════════════════════════════
// Main ShopBakiTab
// ═══════════════════════════════════════
export function ShopBakiTab({dues, duesDashboard, loading, getStatusColor}) {
    const {fetchDues, recordPayment, sendReminder, fetchOverdueDues} =
        useShopStore();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    // Modals
    const [paymentModal, setPaymentModal] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [paymentNote, setPaymentNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [detailDueId, setDetailDueId] = useState(null);
    const [extendModal, setExtendModal] = useState(null);
    const [cancelModal, setCancelModal] = useState(null);
    const [actionMenu, setActionMenu] = useState(null);

    // Overdue section
    const [overdueDues, setOverdueDues] = useState([]);
    const [showOverdue, setShowOverdue] = useState(false);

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
        const balance = parseFloat(paymentModal.current_balance) || 0;
        const amt = parseFloat(paymentAmount);
        if (amt <= 0) return toast.error("Amount must be greater than 0");
        if (amt > balance) return toast.error("Amount exceeds balance");
        setSubmitting(true);
        const result = await recordPayment(paymentModal.id, {
            amount: amt,
            payment_method: paymentMethod,
            ...(paymentNote.trim() && {notes: paymentNote.trim()}),
        });
        setSubmitting(false);
        if (!result?.error) {
            toast.success("Payment recorded successfully!");
            setPaymentModal(null);
            setPaymentAmount("");
            setPaymentNote("");
            fetchDues({
                page,
                ...(statusFilter !== "all"
                    ? {status: statusFilter.toUpperCase()}
                    : {}),
            });
        } else {
            toast.error(
                typeof result.error === "string"
                    ? result.error
                    : "Failed to record payment",
            );
        }
    };

    const handleSendReminder = async (dueId) => {
        const result = await sendReminder(dueId);
        if (result?.error) toast.error("Failed to send reminder");
        else toast.success("Reminder sent!");
    };

    const handleLoadOverdue = async () => {
        if (showOverdue) {
            setShowOverdue(false);
            return;
        }
        const res = await fetchOverdueDues();
        setOverdueDues(res?.data?.dues || res?.data || res || []);
        setShowOverdue(true);
    };

    const statusFilters = [
        {id: "all", label: "All", count: null},
        {id: "active", label: "Active", count: counts.active},
        {id: "partially_paid", label: "Partial", count: counts.partially_paid},
        {id: "overdue", label: "Overdue", count: counts.overdue},
        {id: "pending_approval", label: "Pending", count: counts.pending},
        {id: "paid", label: "Paid", count: counts.paid_this_month},
    ];

    // Filter by search query locally
    const filteredDues =
        searchQuery.length >= 2
            ? duesList.filter((d) => {
                  const name = (d.customer?.name || "").toLowerCase();
                  const code = (d.due_code || "").toLowerCase();
                  const q = searchQuery.toLowerCase();
                  return name.includes(q) || code.includes(q);
              })
            : duesList;

    return (
        <div className='space-y-6'>
            {/* Quick Stats */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Total Outstanding
                    </p>
                    <p className='text-2xl font-bold text-yellow-400'>
                        {formatCurrency(amounts.total_outstanding)}
                    </p>
                </div>
                <div
                    className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10 cursor-pointer hover:border-red-500/30 transition-all'
                    onClick={handleLoadOverdue}
                >
                    <p className='text-text-secondary text-sm mb-1'>
                        Overdue Amount
                    </p>
                    <p className='text-2xl font-bold text-red-400'>
                        {formatCurrency(amounts.total_overdue)}
                    </p>
                    <p className='text-red-400 text-xs mt-1'>
                        {counts.overdue || 0} dues overdue · Click to view
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Collected Today
                    </p>
                    <p className='text-2xl font-bold text-green-400'>
                        {formatCurrency(amounts.collected_today)}
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Collected (Month)
                    </p>
                    <p className='text-2xl font-bold text-green-400'>
                        {formatCurrency(amounts.collected_this_month)}
                    </p>
                </div>
            </div>

            {/* Late Fees Warning */}
            {parseFloat(amounts.total_late_fees) > 0 && (
                <div className='bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 flex items-center gap-3'>
                    <span className='text-orange-400 text-xl'>⚠️</span>
                    <p className='text-orange-400 text-sm'>
                        <strong>
                            {formatCurrency(amounts.total_late_fees)}
                        </strong>{" "}
                        in accumulated late fees across overdue dues
                    </p>
                </div>
            )}

            {/* Overdue Dues Section (collapsible) */}
            {showOverdue && overdueDues.length > 0 && (
                <div className='bg-red-500/5 border border-red-500/20 rounded-2xl p-5'>
                    <div className='flex items-center justify-between mb-4'>
                        <h4 className='font-bold text-red-400'>
                            🚨 Overdue Dues ({overdueDues.length})
                        </h4>
                        <button
                            onClick={() => setShowOverdue(false)}
                            className='text-xs text-text-secondary hover:text-white transition-colors'
                        >
                            Hide
                        </button>
                    </div>
                    <div className='space-y-3'>
                        {overdueDues.slice(0, 10).map((due) => (
                            <div
                                key={due.id}
                                className='flex items-center justify-between p-3 bg-surface rounded-xl'
                            >
                                <div className='flex items-center gap-3'>
                                    <div className='w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-xs font-bold text-red-400'>
                                        {(due.customer?.name || "U").charAt(0)}
                                    </div>
                                    <div>
                                        <p className='text-sm font-medium'>
                                            {due.customer?.name || "Unknown"}
                                        </p>
                                        <p className='text-xs text-red-400'>
                                            {due.overdue_days || 0}d overdue ·{" "}
                                            {due.due_code}
                                        </p>
                                    </div>
                                </div>
                                <div className='flex items-center gap-2'>
                                    <span className='font-bold text-red-400 text-sm'>
                                        {formatCurrency(due.current_balance)}
                                    </span>
                                    <button
                                        onClick={() =>
                                            handleSendReminder(due.id)
                                        }
                                        className='px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs hover:bg-blue-500/30 transition-all'
                                    >
                                        Remind
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Search + Status Filters */}
            <div className='space-y-3'>
                <div className='relative max-w-sm'>
                    <span className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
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
                    </span>
                    <input
                        type='text'
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder='Search by customer or due code...'
                        className='w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-purple-500 transition-colors'
                    />
                </div>
                <div className='flex flex-wrap gap-2'>
                    {statusFilters.map((f) => (
                        <button
                            key={f.id}
                            onClick={() => handleFilterChange(f.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${statusFilter === f.id ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"}`}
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
            </div>

            {/* Loading */}
            {loading && filteredDues.length === 0 && (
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
                {filteredDues.length === 0 && !loading ? (
                    <div className='text-center py-8 text-text-secondary'>
                        <p className='text-4xl mb-3'>📋</p>
                        <p>No dues found</p>
                    </div>
                ) : (
                    <div className='space-y-4'>
                        {filteredDues.map((due) => {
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
                            const isMenuOpen = actionMenu === due.id;

                            return (
                                <div
                                    key={due.id}
                                    className='p-4 bg-surface-light rounded-xl hover:bg-surface-light/80 transition-all'
                                >
                                    <div className='flex items-center justify-between mb-3'>
                                        <div
                                            className='flex items-center gap-4 cursor-pointer'
                                            onClick={() =>
                                                setDetailDueId(due.id)
                                            }
                                        >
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
                                                    {due.due_code}{" "}
                                                    {due.description && (
                                                        <span>
                                                            ·{" "}
                                                            <span className='italic'>
                                                                {
                                                                    due.description
                                                                }
                                                            </span>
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
                                        <div className='text-right flex items-start gap-2'>
                                            <div>
                                                <p className='font-bold text-lg'>
                                                    {formatCurrency(balance)}
                                                </p>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(due.status)}`}
                                                >
                                                    {due.status?.replace(
                                                        /_/g,
                                                        " ",
                                                    )}
                                                </span>
                                                {paidAmount > 0 && (
                                                    <p className='text-green-400 text-xs mt-1'>
                                                        {formatCurrency(
                                                            paidAmount,
                                                        )}{" "}
                                                        paid ({paidPercent}%)
                                                    </p>
                                                )}
                                            </div>
                                            {/* Action menu */}
                                            <div className='relative'>
                                                <button
                                                    onClick={() =>
                                                        setActionMenu(
                                                            isMenuOpen
                                                                ? null
                                                                : due.id,
                                                        )
                                                    }
                                                    className='p-1.5 hover:bg-surface rounded-lg transition-colors'
                                                >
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
                                                            d='M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z'
                                                        />
                                                    </svg>
                                                </button>
                                                {isMenuOpen && (
                                                    <>
                                                        <div
                                                            className='fixed inset-0 z-50'
                                                            onClick={() =>
                                                                setActionMenu(
                                                                    null,
                                                                )
                                                            }
                                                        />
                                                        <div className='absolute right-0 top-full mt-1 w-44 bg-surface border border-border rounded-xl shadow-xl z-51 overflow-hidden'>
                                                            <button
                                                                onClick={() => {
                                                                    setActionMenu(
                                                                        null,
                                                                    );
                                                                    setDetailDueId(
                                                                        due.id,
                                                                    );
                                                                }}
                                                                className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-alt transition-colors text-left'
                                                            >
                                                                <EyeIcon /> View
                                                                Details
                                                            </button>
                                                            {due.status !==
                                                                "PAID" &&
                                                                due.status !==
                                                                    "CANCELLED" && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => {
                                                                                setActionMenu(
                                                                                    null,
                                                                                );
                                                                                setExtendModal(
                                                                                    due,
                                                                                );
                                                                            }}
                                                                            className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-alt transition-colors text-left text-blue-400'
                                                                        >
                                                                            <CalendarIcon />{" "}
                                                                            Extend
                                                                            Date
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                setActionMenu(
                                                                                    null,
                                                                                );
                                                                                setCancelModal(
                                                                                    due,
                                                                                );
                                                                            }}
                                                                            className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-alt transition-colors text-left text-red-400'
                                                                        >
                                                                            <XIcon />{" "}
                                                                            Cancel
                                                                            Due
                                                                        </button>
                                                                    </>
                                                                )}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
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
            {filteredDues.length > 0 && (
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
                        disabled={filteredDues.length < 20}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}

            {/* ═══ Enhanced Payment Modal ═══ */}
            {paymentModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => setPaymentModal(null)}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border z-101 max-h-[90vh] overflow-y-auto'>
                        <div className='flex items-center justify-between p-5 border-b border-border'>
                            <div>
                                <h3 className='font-bold text-lg'>
                                    Record Payment
                                </h3>
                                <p className='text-sm text-text-secondary'>
                                    {paymentModal.customer?.name} ·{" "}
                                    {paymentModal.due_code}
                                </p>
                            </div>
                            <button
                                onClick={() => setPaymentModal(null)}
                                className='p-2 hover:bg-surface-alt rounded-xl'
                            >
                                <XIcon />
                            </button>
                        </div>
                        <div className='p-5 space-y-4'>
                            <div className='flex justify-between p-3 bg-surface-alt rounded-xl'>
                                <span className='text-sm text-text-secondary'>
                                    Balance
                                </span>
                                <span className='font-bold text-amber-400'>
                                    {formatCurrency(
                                        paymentModal.current_balance,
                                    )}
                                </span>
                            </div>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Amount (৳){" "}
                                    <span className='text-red-400'>*</span>
                                </label>
                                <input
                                    type='number'
                                    value={paymentAmount}
                                    onChange={(e) =>
                                        setPaymentAmount(e.target.value)
                                    }
                                    placeholder='Enter amount'
                                    step='0.01'
                                    max={
                                        parseFloat(
                                            paymentModal.current_balance,
                                        ) || 0
                                    }
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-green-500 focus:outline-none text-sm'
                                />
                                {/* Quick amounts */}
                                <div className='flex gap-2 mt-2'>
                                    {[0.25, 0.5, 0.75, 1].map((pct) => {
                                        const bal =
                                            parseFloat(
                                                paymentModal.current_balance,
                                            ) || 0;
                                        return (
                                            <button
                                                key={pct}
                                                onClick={() =>
                                                    setPaymentAmount(
                                                        String(
                                                            Math.round(
                                                                bal * pct * 100,
                                                            ) / 100,
                                                        ),
                                                    )
                                                }
                                                className='px-2 py-1 bg-surface-alt border border-border rounded-lg text-xs hover:border-green-500/50 transition-all'
                                            >
                                                {pct === 1
                                                    ? "Full"
                                                    : `${pct * 100}%`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Payment Method
                                </label>
                                <div className='grid grid-cols-3 gap-2'>
                                    {PAYMENT_METHODS.map((m) => (
                                        <button
                                            key={m.id}
                                            onClick={() =>
                                                setPaymentMethod(m.id)
                                            }
                                            className={`p-2.5 rounded-xl border text-sm transition-all flex flex-col items-center gap-1 ${paymentMethod === m.id ? "border-green-500 bg-green-500/10" : "border-border hover:border-green-500/50"}`}
                                        >
                                            <span>{m.icon}</span>
                                            <span className='text-xs'>
                                                {m.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Notes (Optional)
                                </label>
                                <input
                                    type='text'
                                    value={paymentNote}
                                    onChange={(e) =>
                                        setPaymentNote(e.target.value)
                                    }
                                    placeholder='Payment notes...'
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-green-500 focus:outline-none text-sm'
                                />
                            </div>
                        </div>
                        <div className='flex gap-3 p-5 pt-0'>
                            <button
                                onClick={() => setPaymentModal(null)}
                                className='flex-1 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRecordPayment}
                                disabled={
                                    submitting ||
                                    !paymentAmount ||
                                    parseFloat(paymentAmount) <= 0
                                }
                                className='flex-1 py-3 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all'
                            >
                                {submitting
                                    ? "Recording..."
                                    : `Record ${formatCurrency(paymentAmount)}`}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Due Detail Modal */}
            {detailDueId && (
                <DueDetailModal
                    dueId={detailDueId}
                    onClose={() => setDetailDueId(null)}
                    onRecordPayment={(due) => {
                        setPaymentModal(due);
                        setPaymentAmount(
                            String(parseFloat(due.current_balance) || 0),
                        );
                    }}
                    onExtend={(due) => setExtendModal(due)}
                />
            )}

            {/* Extend Due Date Modal */}
            {extendModal && (
                <ExtendDueDateModal
                    due={extendModal}
                    onClose={() => setExtendModal(null)}
                />
            )}

            {/* Cancel Due Modal */}
            {cancelModal && (
                <CancelDueModal
                    due={cancelModal}
                    onClose={() => setCancelModal(null)}
                />
            )}
        </div>
    );
}
