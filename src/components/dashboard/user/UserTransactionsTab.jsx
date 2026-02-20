"use client";

import {useState, useEffect, useCallback, useRef} from "react";
import {toast} from "react-toastify";
import {useUserStore} from "@/store/userStore";
import {UserApprovalsSection} from "./UserApprovalsSection";
import {UserTransactionDetailModal} from "./UserTransactionDetailModal";
import {UserPaymentModal} from "./UserPaymentModal";
import {UserDisputesSection} from "./UserDisputesSection";

// ─── Icons ───────────────────────────────────────────────
const FilterIcon = () => (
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
            d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'
        />
    </svg>
);
const SearchIcon = () => (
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
);
const ReceiptIcon = () => (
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
            d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
        />
    </svg>
);
const FlagIcon = () => (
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
            d='M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z'
        />
    </svg>
);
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
const PrintIcon = () => (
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
            d='M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z'
        />
    </svg>
);
const EllipsisIcon = () => (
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
);
const WalletIcon = () => (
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
            d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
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

// ─── Dispute Types ───────────────────────────────────────
const DISPUTE_TYPES = [
    {value: "WRONG_AMOUNT", label: "Wrong Amount"},
    {value: "PAYMENT_NOT_RECORDED", label: "Already Paid"},
    {value: "FAKE_TRANSACTION", label: "Fake Transaction"},
    {value: "QUALITY_ISSUE", label: "Quality Issue"},
    {value: "OTHER", label: "Other Issue"},
];

const PAYMENT_METHOD_ICONS = {
    CASH: "💵",
    BKASH: "📱",
    NAGAD: "📲",
    ROCKET: "🚀",
    CARD: "💳",
    BANK_TRANSFER: "🏦",
    SSL_COMMERZ: "🔒",
};

// ─── Sub-tab config ──────────────────────────────────────
const SUB_TABS = [
    {key: "dashboard", label: "Dashboard", icon: "📊"},
    {key: "history", label: "History", icon: "📋"},
    {key: "payments", label: "Payments", icon: "💳"},
    {key: "disputes", label: "Disputes", icon: "⚠️"},
];

// ─── Helpers ─────────────────────────────────────────────
function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}
function formatDate(dateStr) {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}
function formatFullDate(dateStr) {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}
function daysUntil(dateStr) {
    if (!dateStr) return Infinity;
    const diff = new Date(dateStr) - new Date();
    return Math.ceil(diff / 86400000);
}

// ─── Skeleton ────────────────────────────────────────────
function TransactionRowSkeleton() {
    return (
        <div className='p-4 animate-pulse'>
            <div className='md:grid md:grid-cols-7 md:gap-4 md:items-center space-y-2 md:space-y-0'>
                <div className='h-4 bg-surface-alt rounded w-24' />
                <div className='h-4 bg-surface-alt rounded w-16' />
                <div className='h-4 bg-surface-alt rounded w-14' />
                <div className='h-4 bg-surface-alt rounded w-20' />
                <div className='h-4 bg-surface-alt rounded w-16' />
                <div className='h-4 bg-surface-alt rounded w-12' />
                <div className='h-4 bg-surface-alt rounded w-8' />
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Receipt Modal
// ═══════════════════════════════════════════════════════════
function ReceiptModal({transaction, onClose}) {
    const receiptRef = useRef(null);
    if (!transaction) return null;

    const t = transaction.transaction || transaction;
    const shopName = t.shop_name || t.shopName || "Unknown Shop";
    const amount = t.total_amount || t.original_amount || t.amount || 0;
    const paidAmount = t.paid_amount || t.summary?.total_paid || 0;
    const remaining =
        t.current_balance || t.summary?.remaining || amount - paidAmount;
    const items = t.items || [];
    const payments = t.payments || [];
    const dueCode = t.due_code || t.id || "";

    const handlePrint = () => {
        const content = receiptRef.current;
        if (!content) return;
        const printWindow = window.open("", "_blank", "width=400,height=600");
        printWindow.document.write(
            `<html><head><title>Receipt - ${dueCode}</title><style>body{font-family:'Segoe UI',sans-serif;padding:24px;color:#1a1a1a;max-width:400px;margin:0 auto}h1{text-align:center;font-size:20px;margin-bottom:4px}.sub{text-align:center;color:#666;font-size:12px;margin-bottom:20px}.divider{border-top:1px dashed #ccc;margin:12px 0}.row{display:flex;justify-content:space-between;font-size:13px;padding:3px 0}.row.bold{font-weight:600}.section-title{font-weight:600;font-size:13px;margin:12px 0 6px;color:#444}.total-row{font-size:16px;font-weight:700;border-top:2px solid #333;padding-top:8px;margin-top:8px}.footer{text-align:center;font-size:11px;color:#999;margin-top:24px}</style></head><body>${content.innerHTML}<script>window.onload=()=>{window.print();window.close()}<\/script></body></html>`,
        );
        printWindow.document.close();
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border z-101 max-h-[90vh] overflow-y-auto'>
                <div className='flex items-center justify-between p-4 border-b border-border'>
                    <h3 className='font-bold text-lg'>Transaction Receipt</h3>
                    <div className='flex items-center gap-2'>
                        <button
                            onClick={handlePrint}
                            className='p-2 hover:bg-surface-alt rounded-lg transition-colors text-purple-400'
                            title='Print'
                        >
                            <PrintIcon />
                        </button>
                        <button
                            onClick={onClose}
                            className='p-2 hover:bg-surface-alt rounded-lg transition-colors'
                        >
                            <XIcon />
                        </button>
                    </div>
                </div>
                <div ref={receiptRef} className='p-6'>
                    <h1
                        style={{
                            textAlign: "center",
                            fontSize: 20,
                            fontWeight: 700,
                            marginBottom: 4,
                        }}
                    >
                        Sohojogi
                    </h1>
                    <p
                        style={{
                            textAlign: "center",
                            color: "#888",
                            fontSize: 12,
                            marginBottom: 16,
                        }}
                    >
                        Credit Transaction Receipt
                    </p>
                    <div
                        style={{borderTop: "1px dashed #444", margin: "12px 0"}}
                    />
                    <div className='space-y-1 text-sm'>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary'>
                                Receipt #
                            </span>
                            <span className='font-mono'>{dueCode}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary'>Shop</span>
                            <span className='font-medium'>{shopName}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary'>Date</span>
                            <span>{formatFullDate(t.created_at)}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary'>Status</span>
                            <span className='capitalize'>
                                {(t.status || "")
                                    .replace(/_/g, " ")
                                    .toLowerCase()}
                            </span>
                        </div>
                        {t.due_date && (
                            <div className='flex justify-between'>
                                <span className='text-text-secondary'>
                                    Due Date
                                </span>
                                <span>{formatDate(t.due_date)}</span>
                            </div>
                        )}
                    </div>
                    {items.length > 0 && (
                        <>
                            <div
                                style={{
                                    borderTop: "1px dashed #444",
                                    margin: "12px 0",
                                }}
                            />
                            <p className='font-semibold text-sm mb-2'>Items</p>
                            <div className='space-y-1'>
                                {items.map((item, idx) => (
                                    <div
                                        key={item.item_id || idx}
                                        className='flex justify-between text-sm'
                                    >
                                        <span>
                                            {item.item_name ||
                                                item.product_name ||
                                                `Item ${idx + 1}`}
                                            {item.quantity > 1 && (
                                                <span className='text-text-secondary'>
                                                    {" "}
                                                    x{item.quantity}
                                                </span>
                                            )}
                                        </span>
                                        <span>
                                            {formatCurrency(item.total_price)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                    <div
                        style={{borderTop: "1px dashed #444", margin: "12px 0"}}
                    />
                    <div className='space-y-1 text-sm'>
                        <div className='flex justify-between'>
                            <span className='text-text-secondary'>
                                Subtotal
                            </span>
                            <span>
                                {formatCurrency(t.original_amount || amount)}
                            </span>
                        </div>
                        {(t.late_fee || 0) > 0 && (
                            <div className='flex justify-between'>
                                <span className='text-text-secondary'>
                                    Late Fee
                                </span>
                                <span className='text-red-400'>
                                    {formatCurrency(t.late_fee)}
                                </span>
                            </div>
                        )}
                        <div className='flex justify-between font-bold text-base pt-2 border-t border-border'>
                            <span>Total</span>
                            <span>{formatCurrency(amount)}</span>
                        </div>
                        {paidAmount > 0 && (
                            <div className='flex justify-between text-green-400'>
                                <span>Paid</span>
                                <span>{formatCurrency(paidAmount)}</span>
                            </div>
                        )}
                        {remaining > 0 && (
                            <div className='flex justify-between text-amber-400 font-medium'>
                                <span>Remaining</span>
                                <span>{formatCurrency(remaining)}</span>
                            </div>
                        )}
                    </div>
                    {payments.length > 0 && (
                        <>
                            <div
                                style={{
                                    borderTop: "1px dashed #444",
                                    margin: "12px 0",
                                }}
                            />
                            <p className='font-semibold text-sm mb-2'>
                                Payments Made
                            </p>
                            <div className='space-y-1'>
                                {payments.map((p, idx) => (
                                    <div
                                        key={p.payment_id || idx}
                                        className='flex justify-between text-sm'
                                    >
                                        <span className='text-text-secondary'>
                                            {formatDate(p.created_at)} —{" "}
                                            {(p.payment_method || "").replace(
                                                /_/g,
                                                " ",
                                            )}
                                        </span>
                                        <span className='text-green-400'>
                                            {formatCurrency(p.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                    <div
                        style={{borderTop: "1px dashed #444", margin: "16px 0"}}
                    />
                    <p
                        style={{
                            textAlign: "center",
                            color: "#888",
                            fontSize: 11,
                        }}
                    >
                        Thank you for using Sohojogi
                    </p>
                </div>
            </div>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Report Issue / Dispute Modal
// ═══════════════════════════════════════════════════════════
function ReportIssueModal({transaction, onClose}) {
    const {createDispute} = useUserStore();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({type: "", amount: "", description: ""});

    if (!transaction) return null;
    const id = transaction.id || transaction.due_id;
    const shopName = transaction.shop_name || transaction.shopName || "Unknown";
    const amount = transaction.total_amount || transaction.amount || 0;

    const handleSubmit = async () => {
        if (!form.type) return toast.error("Please select an issue type");
        if (form.description.trim().length < 20)
            return toast.error("Description must be at least 20 characters");
        setLoading(true);
        const payload = {
            dispute_type: form.type,
            description: form.description.trim(),
            ...(form.amount && {amount_disputed: parseFloat(form.amount)}),
        };
        const result = await createDispute(id, payload);
        setLoading(false);
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Issue reported successfully!");
            onClose();
        }
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-surface rounded-2xl border border-border p-6 z-101 max-h-[90vh] overflow-y-auto'>
                <div className='flex items-center gap-3 mb-4'>
                    <div className='p-2 bg-amber-500/20 rounded-xl text-amber-400'>
                        <FlagIcon />
                    </div>
                    <div>
                        <h3 className='font-bold text-lg'>Report Issue</h3>
                        <p className='text-sm text-text-secondary'>
                            {shopName} — {formatCurrency(amount)}
                        </p>
                    </div>
                </div>
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-2'>
                            Issue Type <span className='text-red-400'>*</span>
                        </label>
                        <div className='grid grid-cols-2 gap-2'>
                            {DISPUTE_TYPES.map((dt) => (
                                <button
                                    key={dt.value}
                                    type='button'
                                    onClick={() =>
                                        setForm((f) => ({...f, type: dt.value}))
                                    }
                                    className={`p-3 rounded-xl border text-left text-sm transition-all ${form.type === dt.value ? "border-amber-500 bg-amber-500/10 font-medium" : "border-border hover:border-amber-500/50"}`}
                                >
                                    {dt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    {form.type === "WRONG_AMOUNT" && (
                        <div>
                            <label className='block text-sm text-text-secondary mb-2'>
                                Correct Amount
                            </label>
                            <div className='relative'>
                                <span className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                                    ৳
                                </span>
                                <input
                                    type='number'
                                    value={form.amount}
                                    onChange={(e) =>
                                        setForm((f) => ({
                                            ...f,
                                            amount: e.target.value,
                                        }))
                                    }
                                    step='0.01'
                                    className='w-full pl-8 pr-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-amber-500 focus:outline-none text-sm'
                                />
                            </div>
                        </div>
                    )}
                    <div>
                        <label className='block text-sm text-text-secondary mb-2'>
                            Description <span className='text-red-400'>*</span>
                        </label>
                        <textarea
                            value={form.description}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    description: e.target.value,
                                }))
                            }
                            placeholder='Describe the issue in detail (min. 20 characters)...'
                            rows={4}
                            className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-amber-500 focus:outline-none resize-none text-sm'
                        />
                        <p
                            className={`text-xs mt-1 ${form.description.length < 20 ? "text-text-secondary" : "text-green-400"}`}
                        >
                            {form.description.length}/2000
                        </p>
                    </div>
                </div>
                <div className='flex gap-3 mt-6'>
                    <button
                        onClick={onClose}
                        className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={
                            !form.type ||
                            form.description.trim().length < 20 ||
                            loading
                        }
                        className='flex-1 px-4 py-3 bg-amber-500 text-black rounded-xl text-sm font-medium hover:bg-amber-400 disabled:opacity-50 transition-all'
                    >
                        {loading ? "Submitting..." : "Submit Report"}
                    </button>
                </div>
            </div>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Active Dues Dashboard Section
// ═══════════════════════════════════════════════════════════
function ActiveDuesDashboard({
    getStatusColor,
    onViewDetail,
    onPay,
    refreshKey = 0,
}) {
    const {fetchDueSummary, fetchActiveDues, fetchTransactionAnalytics} =
        useUserStore();
    const [summary, setSummary] = useState(null);
    const [activeDues, setActiveDues] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dueFilter, setDueFilter] = useState("all"); // all | upcoming | overdue
    const loadedRef = useRef(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        const [sumRes, duesRes, analyticsRes] = await Promise.all([
            fetchDueSummary(),
            fetchActiveDues(),
            fetchTransactionAnalytics(),
        ]);
        setSummary(sumRes || {});
        setActiveDues(
            duesRes?.dues ||
                duesRes?.rows ||
                (Array.isArray(duesRes) ? duesRes : []),
        );
        setAnalytics(analyticsRes || {});
        setLoading(false);
    }, [fetchDueSummary, fetchActiveDues, fetchTransactionAnalytics]);

    useEffect(() => {
        if (loadedRef.current) return;
        loadedRef.current = true;
        loadData();
    }, [loadData]);

    // Re-fetch when refreshKey changes (e.g. after a payment)
    useEffect(() => {
        if (refreshKey > 0) {
            loadData();
        }
    }, [refreshKey, loadData]);

    if (loading) {
        return (
            <div className='space-y-4'>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className='h-28 bg-surface-alt rounded-2xl animate-pulse'
                        />
                    ))}
                </div>
                <div className='h-48 bg-surface-alt rounded-2xl animate-pulse' />
            </div>
        );
    }

    // summary from API is nested: { summary: { total_outstanding, ... }, upcoming_dues, overdue_dues, ... }
    const summaryData = summary?.summary || summary || {};
    const totalOutstanding = Number(summaryData.total_outstanding || 0);
    const overdueDues = Number(summaryData.overdue_count || 0);
    const upcomingDues = Number(summaryData.upcoming_count || 0);
    const paidThisMonth = Number(
        summaryData.paid_this_month || analytics?.stats?.total_paid || 0,
    );
    const overdueAmount = Number(summaryData.overdue_amount || 0);

    const filteredDues = Array.isArray(activeDues)
        ? activeDues.filter((d) => {
              if (dueFilter === "overdue") return d.is_overdue;
              if (dueFilter === "upcoming")
                  return !d.is_overdue && daysUntil(d.due_date) <= 7;
              return true;
          })
        : [];

    // Analytics breakdown
    const paymentMethods = analytics?.payment_methods || [];
    const topShops = analytics?.top_shops || [];

    return (
        <div className='space-y-6'>
            {/* Pending Approvals */}
            <UserApprovalsSection />

            {/* Summary Cards */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dash-element p-5 rounded-2xl'>
                    <p className='text-xs text-text-secondary mb-1'>
                        Total Outstanding
                    </p>
                    <p className='text-2xl font-bold text-amber-400'>
                        {formatCurrency(totalOutstanding)}
                    </p>
                    <p className='text-xs text-text-secondary mt-1'>
                        Across all shops
                    </p>
                </div>
                <div className='dash-element p-5 rounded-2xl'>
                    <p className='text-xs text-text-secondary mb-1'>Overdue</p>
                    <p className='text-2xl font-bold text-red-400'>
                        {overdueDues}
                    </p>
                    {overdueAmount > 0 && (
                        <p className='text-xs text-red-400/70 mt-1'>
                            {formatCurrency(overdueAmount)} total
                        </p>
                    )}
                </div>
                <div className='dash-element p-5 rounded-2xl'>
                    <p className='text-xs text-text-secondary mb-1'>
                        Upcoming (7 days)
                    </p>
                    <p className='text-2xl font-bold text-blue-400'>
                        {upcomingDues}
                    </p>
                    <p className='text-xs text-text-secondary mt-1'>Due soon</p>
                </div>
                <div className='dash-element p-5 rounded-2xl'>
                    <p className='text-xs text-text-secondary mb-1'>
                        Paid This Month
                    </p>
                    <p className='text-2xl font-bold text-green-400'>
                        {formatCurrency(paidThisMonth)}
                    </p>
                    <p className='text-xs text-text-secondary mt-1'>
                        Payments made
                    </p>
                </div>
            </div>

            {/* Active Dues List */}
            <div className='dash-element rounded-2xl overflow-hidden'>
                <div className='flex items-center justify-between p-5 border-b border-border'>
                    <h3 className='font-bold'>Active Dues</h3>
                    <div className='flex gap-2'>
                        {["all", "upcoming", "overdue"].map((f) => (
                            <button
                                key={f}
                                onClick={() => setDueFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${dueFilter === f ? "bg-purple-500 text-white" : "bg-surface-alt text-text-secondary hover:bg-surface-alt/80"}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredDues.length === 0 ? (
                    <div className='p-12 text-center text-text-secondary'>
                        <p className='text-4xl mb-2'>
                            {dueFilter === "overdue"
                                ? "✅"
                                : dueFilter === "upcoming"
                                  ? "📅"
                                  : "🎉"}
                        </p>
                        <p className='font-medium'>
                            {dueFilter === "overdue"
                                ? "No overdue dues!"
                                : dueFilter === "upcoming"
                                  ? "No upcoming dues"
                                  : "No active dues"}
                        </p>
                    </div>
                ) : (
                    <div className='divide-y divide-border'>
                        {filteredDues.map((due) => {
                            const balance =
                                Number(due.current_balance) ||
                                Number(due.total_amount) ||
                                0;
                            const total =
                                Number(due.total_amount) ||
                                Number(due.original_amount) ||
                                balance;
                            const paid = total - balance;
                            const progress =
                                total > 0 ? (paid / total) * 100 : 0;
                            const days = daysUntil(due.due_date);
                            const shopName = due.shop_name || "Unknown Shop";

                            return (
                                <div
                                    key={due.id}
                                    className='p-4 hover:bg-surface-alt/50 transition-colors'
                                >
                                    <div className='flex items-start justify-between gap-4'>
                                        <div className='flex-1 min-w-0'>
                                            <div className='flex items-center gap-2 mb-1'>
                                                <p className='font-medium truncate'>
                                                    {shopName}
                                                </p>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getStatusColor(due.status)}`}
                                                >
                                                    {(due.status || "")
                                                        .replace(/_/g, " ")
                                                        .toLowerCase()}
                                                </span>
                                            </div>
                                            <div className='flex items-center gap-3 text-xs text-text-secondary'>
                                                <span className='font-mono'>
                                                    {due.due_code}
                                                </span>
                                                {due.description && (
                                                    <span className='truncate max-w-[200px]'>
                                                        {due.description}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className='text-right shrink-0'>
                                            <p className='font-bold text-lg'>
                                                {formatCurrency(balance)}
                                            </p>
                                            {due.due_date && (
                                                <p
                                                    className={`text-xs ${due.is_overdue ? "text-red-400 font-medium" : days <= 3 ? "text-amber-400" : "text-text-secondary"}`}
                                                >
                                                    {due.is_overdue
                                                        ? `${due.overdue_days || Math.abs(days)}d overdue`
                                                        : days <= 0
                                                          ? "Due today"
                                                          : `${days}d left`}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    {paid > 0 && (
                                        <div className='mt-2'>
                                            <div className='flex justify-between text-xs text-text-secondary mb-1'>
                                                <span>
                                                    Paid: {formatCurrency(paid)}
                                                </span>
                                                <span>
                                                    {Math.round(progress)}%
                                                </span>
                                            </div>
                                            <div className='h-1.5 bg-surface rounded-full overflow-hidden'>
                                                <div
                                                    className='h-full bg-linear-to-r from-green-500 to-emerald-400 rounded-full transition-all'
                                                    style={{
                                                        width: `${progress}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className='flex gap-2 mt-3'>
                                        <button
                                            onClick={() => onViewDetail(due)}
                                            className='flex items-center gap-1.5 px-3 py-1.5 bg-surface-alt border border-border rounded-lg text-xs hover:border-purple-500/50 transition-all'
                                        >
                                            <EyeIcon /> Details
                                        </button>
                                        {[
                                            "ACTIVE",
                                            "PARTIALLY_PAID",
                                            "OVERDUE",
                                        ].includes(due.status) && (
                                            <button
                                                onClick={() => onPay(due)}
                                                className='flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium hover:bg-purple-500/30 transition-all'
                                            >
                                                <WalletIcon /> Pay Now
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Analytics Summary */}
            {(paymentMethods.length > 0 || topShops.length > 0) && (
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                    {/* Payment Methods Breakdown */}
                    {paymentMethods.length > 0 && (
                        <div className='dash-element p-5 rounded-2xl'>
                            <h4 className='font-bold mb-4'>Payment Methods</h4>
                            <div className='space-y-3'>
                                {paymentMethods.map((pm, idx) => {
                                    const total = paymentMethods.reduce(
                                        (s, p) =>
                                            s +
                                            Number(p.total || p.amount || 0),
                                        0,
                                    );
                                    const val = Number(
                                        pm.total || pm.amount || 0,
                                    );
                                    const pct =
                                        total > 0 ? (val / total) * 100 : 0;
                                    return (
                                        <div key={idx}>
                                            <div className='flex items-center justify-between text-sm mb-1'>
                                                <span className='flex items-center gap-2'>
                                                    <span>
                                                        {PAYMENT_METHOD_ICONS[
                                                            pm.payment_method
                                                        ] || "💰"}
                                                    </span>
                                                    <span>
                                                        {(
                                                            pm.payment_method ||
                                                            ""
                                                        ).replace(/_/g, " ")}
                                                    </span>
                                                </span>
                                                <span className='font-medium'>
                                                    {formatCurrency(val)}
                                                </span>
                                            </div>
                                            <div className='h-1.5 bg-surface rounded-full overflow-hidden'>
                                                <div
                                                    className='h-full bg-purple-500 rounded-full'
                                                    style={{width: `${pct}%`}}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Top Shops */}
                    {topShops.length > 0 && (
                        <div className='dash-element p-5 rounded-2xl'>
                            <h4 className='font-bold mb-4'>Top Shops</h4>
                            <div className='space-y-3'>
                                {topShops.slice(0, 5).map((shop, idx) => (
                                    <div
                                        key={idx}
                                        className='flex items-center justify-between'
                                    >
                                        <div className='flex items-center gap-3'>
                                            <div className='w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-sm font-bold text-purple-400'>
                                                {idx + 1}
                                            </div>
                                            <span className='text-sm font-medium truncate max-w-[160px]'>
                                                {shop.shop_name || "Unknown"}
                                            </span>
                                        </div>
                                        <span className='text-sm font-bold'>
                                            {formatCurrency(
                                                shop.total_amount ||
                                                    shop.total ||
                                                    0,
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Payment History Section
// ═══════════════════════════════════════════════════════════
function PaymentHistorySection() {
    const {fetchPaymentHistory} = useUserStore();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const limit = 20;
    const loadedRef = useRef(false);

    useEffect(() => {
        if (loadedRef.current && page === 1) return;
        loadedRef.current = true;
        (async () => {
            setLoading(true);
            const res = await fetchPaymentHistory({page, limit});
            const data = res?.data || res || {};
            setPayments(data.payments || data.data || []);
            setTotal(data.total || data.pagination?.total || 0);
            setLoading(false);
        })();
    }, [fetchPaymentHistory, page]);

    const totalPages = Math.ceil(total / limit) || 1;

    if (loading) {
        return (
            <div className='space-y-3'>
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className='h-20 bg-surface-alt rounded-xl animate-pulse'
                    />
                ))}
            </div>
        );
    }

    return (
        <div className='space-y-4'>
            {payments.length === 0 ? (
                <div className='text-center py-16'>
                    <p className='text-4xl mb-3'>💳</p>
                    <p className='font-medium'>No payments yet</p>
                    <p className='text-sm text-text-secondary mt-1'>
                        Your payment history will appear here
                    </p>
                </div>
            ) : (
                <>
                    <div className='space-y-3'>
                        {payments.map((p) => {
                            const method = p.payment_method || "CASH";
                            const statusColors = {
                                COMPLETED: "bg-green-500/10 text-green-400",
                                PENDING: "bg-amber-500/10 text-amber-400",
                                FAILED: "bg-red-500/10 text-red-400",
                                REFUNDED: "bg-blue-500/10 text-blue-400",
                            };
                            return (
                                <div
                                    key={p.id || p.payment_id}
                                    className='dash-element p-4 rounded-xl flex items-center gap-4'
                                >
                                    <div className='w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-lg'>
                                        {PAYMENT_METHOD_ICONS[method] || "💰"}
                                    </div>
                                    <div className='flex-1 min-w-0'>
                                        <p className='font-medium text-sm truncate'>
                                            {p.shop_name || "Unknown Shop"}
                                        </p>
                                        <div className='flex items-center gap-2 text-xs text-text-secondary'>
                                            <span>
                                                {method.replace(/_/g, " ")}
                                            </span>
                                            <span>·</span>
                                            <span>
                                                {formatDate(p.created_at)}
                                            </span>
                                            {p.payment_code && (
                                                <span className='font-mono'>
                                                    #{p.payment_code}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className='text-right shrink-0'>
                                        <p className='font-bold text-green-400'>
                                            {formatCurrency(p.amount)}
                                        </p>
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[p.status] || statusColors.PENDING}`}
                                        >
                                            {(
                                                p.status || "pending"
                                            ).toLowerCase()}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className='flex items-center justify-center gap-2'>
                            <button
                                onClick={() =>
                                    setPage((p) => Math.max(1, p - 1))
                                }
                                disabled={page === 1}
                                className='px-4 py-2 bg-surface border border-border rounded-xl text-sm disabled:opacity-50 hover:border-purple-500/50 transition-all'
                            >
                                Previous
                            </button>
                            <span className='text-sm text-text-secondary'>
                                {page} / {totalPages}
                            </span>
                            <button
                                onClick={() =>
                                    setPage((p) => Math.min(totalPages, p + 1))
                                }
                                disabled={page === totalPages}
                                className='px-4 py-2 bg-surface border border-border rounded-xl text-sm disabled:opacity-50 hover:border-purple-500/50 transition-all'
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Transaction History Section (extracted from original)
// ═══════════════════════════════════════════════════════════
function TransactionHistorySection({
    getStatusColor,
    onViewDetail,
    onPay,
    refreshKey = 0,
}) {
    const {
        transactionHistory,
        transactionHistoryTotal,
        transactionHistoryLoading,
        fetchTransactionHistory,
        approveTransaction,
        rejectTransaction,
        fetchTransactionDetail,
    } = useUserStore();

    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("");
    const [sortBy, setSortBy] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [showFilters, setShowFilters] = useState(false);
    const limit = 20;

    const [actionLoading, setActionLoading] = useState(null);
    const [rejectModal, setRejectModal] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [actionMenu, setActionMenu] = useState(null);
    const [receiptModal, setReceiptModal] = useState(null);
    const [receiptLoading, setReceiptLoading] = useState(false);
    const [reportModal, setReportModal] = useState(null);

    const searchTimeoutRef = useRef(null);

    const loadTransactions = useCallback(() => {
        fetchTransactionHistory({
            page,
            limit,
            ...(statusFilter && {status: statusFilter}),
            ...(sortBy && {sort: sortBy}),
            ...(searchQuery.length >= 2 && {search: searchQuery}),
            ...(dateFrom && {date_from: dateFrom}),
            ...(dateTo && {date_to: dateTo}),
        });
    }, [
        fetchTransactionHistory,
        page,
        statusFilter,
        sortBy,
        searchQuery,
        dateFrom,
        dateTo,
    ]);

    useEffect(() => {
        loadTransactions();
    }, [loadTransactions]);

    // Re-fetch when refreshKey changes (e.g. after a payment)
    useEffect(() => {
        if (refreshKey > 0) {
            loadTransactions();
        }
    }, [refreshKey, loadTransactions]);

    const totalPages = Math.ceil(transactionHistoryTotal / limit) || 1;
    const hasFilters =
        statusFilter || sortBy || searchQuery || dateFrom || dateTo;

    const handleSearchChange = (val) => {
        setSearchQuery(val);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => setPage(1), 400);
    };
    const clearFilters = () => {
        setStatusFilter("");
        setSortBy("");
        setSearchQuery("");
        setDateFrom("");
        setDateTo("");
        setPage(1);
    };

    const handleApprove = async (dueId) => {
        setActionLoading(dueId);
        const result = await approveTransaction(dueId);
        setActionLoading(null);
        if (result?.error) toast.error(result.error);
        else toast.success("Transaction approved!");
    };
    const handleReject = async () => {
        if (!rejectModal) return;
        if (rejectReason.trim().length < 10) {
            toast.error("Reason must be at least 10 characters");
            return;
        }
        setActionLoading(rejectModal);
        const result = await rejectTransaction(
            rejectModal,
            rejectReason.trim(),
        );
        setActionLoading(null);
        setRejectModal(null);
        setRejectReason("");
        if (result?.error) toast.error(result.error);
        else toast.success("Transaction rejected");
    };
    const handleViewReceipt = async (txn) => {
        const isPurchase = txn.transaction_type === "PURCHASE";
        if (isPurchase) {
            // For cash purchases, show receipt from available txn data directly
            setReceiptModal({transaction: txn});
            return;
        }
        const id = txn.id || txn.due_id;
        setReceiptLoading(true);
        const detail = await fetchTransactionDetail(id);
        setReceiptLoading(false);
        if (detail) setReceiptModal(detail);
        else setReceiptModal({transaction: txn});
    };

    return (
        <div className='space-y-4'>
            {/* Filters */}
            <div className='dash-element space-y-3'>
                <div className='flex flex-col sm:flex-row gap-3'>
                    <div className='relative flex-1'>
                        <span className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
                            <SearchIcon />
                        </span>
                        <input
                            type='text'
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder='Search by shop name...'
                            className='w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-purple-500 transition-colors'
                        />
                    </div>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-all ${showFilters || hasFilters ? "border-purple-500 bg-purple-500/10 text-purple-400" : "border-border hover:border-purple-500/50"}`}
                        >
                            <FilterIcon /> Filters{" "}
                            {hasFilters && (
                                <span className='w-2 h-2 bg-purple-500 rounded-full' />
                            )}
                        </button>
                        <select
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setPage(1);
                            }}
                            className='px-3 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-purple-500'
                        >
                            <option value=''>Sort By</option>
                            <option value='date_desc'>Newest First</option>
                            <option value='date_asc'>Oldest First</option>
                            <option value='amount_desc'>
                                Amount (High-Low)
                            </option>
                            <option value='amount_asc'>
                                Amount (Low-High)
                            </option>
                        </select>
                    </div>
                </div>
                {showFilters && (
                    <div className='flex flex-wrap items-end gap-3 p-4 bg-surface-alt rounded-xl border border-border'>
                        <div className='flex-1 min-w-[140px]'>
                            <label className='block text-xs text-text-secondary mb-1'>
                                Status
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className='w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:border-purple-500'
                            >
                                <option value=''>All Status</option>
                                <option value='PENDING_APPROVAL'>
                                    Pending Approval
                                </option>
                                <option value='ACTIVE'>Active</option>
                                <option value='PARTIALLY_PAID'>Partial</option>
                                <option value='PAID'>Paid</option>
                                <option value='OVERDUE'>Overdue</option>
                                <option value='CANCELLED'>Cancelled</option>
                                <option value='DISPUTED'>Disputed</option>
                            </select>
                        </div>
                        <div className='flex-1 min-w-[140px]'>
                            <label className='block text-xs text-text-secondary mb-1'>
                                From Date
                            </label>
                            <input
                                type='date'
                                value={dateFrom}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    setPage(1);
                                }}
                                className='w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:border-purple-500'
                            />
                        </div>
                        <div className='flex-1 min-w-[140px]'>
                            <label className='block text-xs text-text-secondary mb-1'>
                                To Date
                            </label>
                            <input
                                type='date'
                                value={dateTo}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    setPage(1);
                                }}
                                className='w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:border-purple-500'
                            />
                        </div>
                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                className='flex items-center gap-1 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-all'
                            >
                                <XIcon /> Clear
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Transaction List */}
            <div className='dash-element bg-surface rounded-2xl border border-border overflow-hidden'>
                <div className='hidden md:grid grid-cols-7 gap-4 p-4 bg-surface-alt text-sm font-medium text-text-secondary'>
                    <span>Shop</span>
                    <span>Amount</span>
                    <span>Type</span>
                    <span>Date</span>
                    <span>Status</span>
                    <span>Action</span>
                    <span className='text-right'>More</span>
                </div>

                {transactionHistoryLoading ? (
                    <div className='divide-y divide-border'>
                        {[...Array(5)].map((_, i) => (
                            <TransactionRowSkeleton key={i} />
                        ))}
                    </div>
                ) : transactionHistory.length === 0 ? (
                    <div className='p-12 text-center text-text-secondary'>
                        <p className='text-5xl mb-4'>📋</p>
                        <p className='font-semibold text-lg mb-1'>
                            No transactions found
                        </p>
                        <p className='text-sm'>
                            {hasFilters
                                ? "Try adjusting your filters."
                                : "Your transaction history will appear here once shops add credit for you."}
                        </p>
                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                className='mt-4 px-4 py-2 text-sm text-purple-400 border border-purple-500/30 rounded-xl hover:bg-purple-500/10 transition-all'
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className='divide-y divide-border'>
                        {transactionHistory.map((txn) => {
                            const id = txn.id || txn.due_id;
                            const shopName =
                                txn.shop_name || txn.shopName || "Unknown Shop";
                            const amount =
                                txn.total_amount ||
                                txn.remaining_amount ||
                                txn.amount ||
                                0;
                            const isPurchase =
                                txn.transaction_type === "PURCHASE";
                            const type = isPurchase
                                ? "purchase"
                                : txn.type || txn.due_type || "credit";
                            const date = txn.created_at || txn.date || "";
                            const status = txn.status || "unknown";
                            const isPending = status === "PENDING_APPROVAL";
                            const paidAmount = txn.paid_amount || 0;
                            const isOverdue = txn.is_overdue;
                            const isDisputed = status === "DISPUTED";
                            const isMenuOpen = actionMenu === id;
                            const canPay =
                                !isPurchase &&
                                [
                                    "ACTIVE",
                                    "PARTIALLY_PAID",
                                    "OVERDUE",
                                ].includes(status);

                            return (
                                <div
                                    key={id}
                                    className={`p-4 hover:bg-surface-alt/50 transition-colors group ${isPurchase ? "" : "cursor-pointer"}`}
                                    onClick={() =>
                                        !isPurchase && onViewDetail(txn)
                                    }
                                >
                                    <div className='md:grid md:grid-cols-7 md:gap-4 md:items-center space-y-2 md:space-y-0'>
                                        <div>
                                            <p className='font-medium truncate'>
                                                {shopName}
                                            </p>
                                            <p className='text-xs text-text-secondary md:hidden'>
                                                {formatDate(date)} · {type}
                                            </p>
                                        </div>
                                        <div>
                                            <p className='font-semibold'>
                                                {formatCurrency(amount)}
                                            </p>
                                            {paidAmount > 0 &&
                                                paidAmount < amount && (
                                                    <p className='text-xs text-green-400'>
                                                        Paid:{" "}
                                                        {formatCurrency(
                                                            paidAmount,
                                                        )}
                                                    </p>
                                                )}
                                        </div>
                                        <p className='hidden md:block capitalize text-sm'>
                                            {type}
                                        </p>
                                        <p className='hidden md:block text-sm text-text-secondary'>
                                            {formatDate(date)}
                                        </p>
                                        <div>
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(status)}`}
                                            >
                                                {status
                                                    .replace(/_/g, " ")
                                                    .toLowerCase()}
                                            </span>
                                            {isOverdue && (
                                                <span className='block text-xs text-red-400 mt-0.5'>
                                                    {txn.overdue_days}d overdue
                                                </span>
                                            )}
                                        </div>
                                        {/* Actions */}
                                        <div
                                            className='flex gap-2'
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {isPending && (
                                                <>
                                                    <button
                                                        onClick={() =>
                                                            handleApprove(id)
                                                        }
                                                        disabled={
                                                            actionLoading === id
                                                        }
                                                        className='px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 disabled:opacity-50 transition-all'
                                                    >
                                                        {actionLoading === id
                                                            ? "..."
                                                            : "Approve"}
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setRejectModal(id)
                                                        }
                                                        disabled={
                                                            actionLoading === id
                                                        }
                                                        className='px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30 disabled:opacity-50 transition-all'
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {canPay && (
                                                <button
                                                    onClick={() => onPay(txn)}
                                                    className='px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium hover:bg-purple-500/30 transition-all'
                                                >
                                                    Pay
                                                </button>
                                            )}
                                        </div>
                                        {/* More */}
                                        <div
                                            className='relative text-right'
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                onClick={() =>
                                                    setActionMenu(
                                                        isMenuOpen ? null : id,
                                                    )
                                                }
                                                className='p-2 hover:bg-surface-alt rounded-lg transition-colors inline-flex'
                                            >
                                                <EllipsisIcon />
                                            </button>
                                            {isMenuOpen && (
                                                <>
                                                    <div
                                                        className='fixed inset-0 z-[50]'
                                                        onClick={() =>
                                                            setActionMenu(null)
                                                        }
                                                    />
                                                    <div className='absolute right-0 top-full mt-1 w-48 bg-surface border border-border rounded-xl shadow-xl z-[51] overflow-hidden'>
                                                        <button
                                                            onClick={() => {
                                                                setActionMenu(
                                                                    null,
                                                                );
                                                                handleViewReceipt(
                                                                    txn,
                                                                );
                                                            }}
                                                            className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-alt transition-colors text-left'
                                                        >
                                                            <ReceiptIcon /> View
                                                            Receipt
                                                        </button>
                                                        {!isPurchase &&
                                                            !isPending &&
                                                            !isDisputed &&
                                                            status !==
                                                                "CANCELLED" &&
                                                            status !==
                                                                "PAID" && (
                                                                <button
                                                                    onClick={() => {
                                                                        setActionMenu(
                                                                            null,
                                                                        );
                                                                        setReportModal(
                                                                            txn,
                                                                        );
                                                                    }}
                                                                    className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-alt transition-colors text-left text-amber-400'
                                                                >
                                                                    <FlagIcon />{" "}
                                                                    Report Issue
                                                                </button>
                                                            )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {paidAmount > 0 && paidAmount < amount && (
                                        <div className='mt-3 p-3 bg-blue-500/10 rounded-xl'>
                                            <div className='flex justify-between text-sm mb-1'>
                                                <span className='text-text-secondary'>
                                                    Payment Progress
                                                </span>
                                                <span className='font-medium'>
                                                    {formatCurrency(paidAmount)}{" "}
                                                    / {formatCurrency(amount)}
                                                </span>
                                            </div>
                                            <div className='h-2 bg-surface rounded-full overflow-hidden'>
                                                <div
                                                    className='h-full bg-linear-to-r from-blue-500 to-cyan-500 rounded-full transition-all'
                                                    style={{
                                                        width: `${Math.min((paidAmount / amount) * 100, 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className='flex items-center justify-between'>
                    <p className='text-sm text-text-secondary'>
                        Showing {(page - 1) * limit + 1}-
                        {Math.min(page * limit, transactionHistoryTotal)} of{" "}
                        {transactionHistoryTotal}
                    </p>
                    <div className='flex items-center gap-2'>
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className='px-4 py-2 bg-surface border border-border rounded-xl text-sm disabled:opacity-50 hover:border-purple-500/50 transition-all'
                        >
                            Previous
                        </button>
                        <div className='hidden sm:flex items-center gap-1'>
                            {Array.from(
                                {length: Math.min(5, totalPages)},
                                (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) pageNum = i + 1;
                                    else if (page <= 3) pageNum = i + 1;
                                    else if (page >= totalPages - 2)
                                        pageNum = totalPages - 4 + i;
                                    else pageNum = page - 2 + i;
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setPage(pageNum)}
                                            className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === pageNum ? "bg-purple-500 text-white" : "hover:bg-surface-alt"}`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                },
                            )}
                        </div>
                        <span className='sm:hidden text-sm text-text-secondary'>
                            {page} / {totalPages}
                        </span>
                        <button
                            onClick={() =>
                                setPage((p) => Math.min(totalPages, p + 1))
                            }
                            disabled={page === totalPages}
                            className='px-4 py-2 bg-surface border border-border rounded-xl text-sm disabled:opacity-50 hover:border-purple-500/50 transition-all'
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {rejectModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => {
                            setRejectModal(null);
                            setRejectReason("");
                        }}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                        <div className='flex items-center gap-3 mb-4'>
                            <div className='p-2 bg-red-500/20 rounded-xl text-red-400'>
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
                                        d='M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
                                    />
                                </svg>
                            </div>
                            <h3 className='text-lg font-bold'>
                                Reject Transaction
                            </h3>
                        </div>
                        <p className='text-sm text-text-secondary mb-4'>
                            Please provide a reason for rejection (minimum 10
                            characters).
                        </p>
                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder='Explain why you are rejecting this transaction...'
                            rows={4}
                            className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none resize-none text-sm'
                        />
                        <p
                            className={`text-xs mt-1 mb-4 ${rejectReason.trim().length >= 10 ? "text-green-400" : "text-text-secondary"}`}
                        >
                            {rejectReason.length}/500 characters
                        </p>
                        <div className='flex gap-3'>
                            <button
                                onClick={() => {
                                    setRejectModal(null);
                                    setRejectReason("");
                                }}
                                className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={
                                    rejectReason.trim().length < 10 ||
                                    actionLoading
                                }
                                className='flex-1 px-4 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-all'
                            >
                                {actionLoading
                                    ? "Rejecting..."
                                    : "Reject Transaction"}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {receiptModal && (
                <ReceiptModal
                    transaction={receiptModal}
                    onClose={() => setReceiptModal(null)}
                />
            )}
            {reportModal && (
                <ReportIssueModal
                    transaction={reportModal}
                    onClose={() => setReportModal(null)}
                />
            )}
            {receiptLoading && (
                <div className='fixed inset-0 bg-black/40 z-[99] flex items-center justify-center'>
                    <div className='bg-surface p-6 rounded-2xl border border-border flex items-center gap-3'>
                        <div className='w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                        <span className='text-sm'>Loading receipt...</span>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Main UserTransactionsTab
// ═══════════════════════════════════════════════════════════
export function UserTransactionsTab({getStatusColor}) {
    const [subTab, setSubTab] = useState("dashboard");
    const [refreshKey, setRefreshKey] = useState(0);

    // Detail & Payment modals (shared across sub-tabs)
    const [detailDueId, setDetailDueId] = useState(null);
    const [paymentDue, setPaymentDue] = useState(null);

    const handleViewDetail = (txn) => {
        setDetailDueId(txn.id || txn.due_id);
    };
    const handlePay = (txn) => {
        setPaymentDue(txn);
    };
    const handlePaymentSuccess = () => {
        setPaymentDue(null);
        setDetailDueId(null);
        // Trigger data refresh across all sub-tabs
        setRefreshKey((k) => k + 1);
    };

    return (
        <div className='space-y-6'>
            {/* Sub-tab Navigation */}
            <div className='flex gap-2 overflow-x-auto pb-1'>
                {SUB_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setSubTab(tab.key)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                            subTab === tab.key
                                ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20"
                                : "bg-surface-alt text-text-secondary hover:bg-surface-alt/80 border border-border"
                        }`}
                    >
                        <span>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Sub-tab Content */}
            {subTab === "dashboard" && (
                <ActiveDuesDashboard
                    getStatusColor={getStatusColor}
                    onViewDetail={handleViewDetail}
                    onPay={handlePay}
                    refreshKey={refreshKey}
                />
            )}

            {subTab === "history" && (
                <TransactionHistorySection
                    getStatusColor={getStatusColor}
                    onViewDetail={handleViewDetail}
                    onPay={handlePay}
                    refreshKey={refreshKey}
                />
            )}

            {subTab === "payments" && <PaymentHistorySection />}

            {subTab === "disputes" && <UserDisputesSection />}

            {/* Transaction Detail Modal */}
            {detailDueId && (
                <UserTransactionDetailModal
                    dueId={detailDueId}
                    onClose={() => setDetailDueId(null)}
                    onPay={(txn) => {
                        setDetailDueId(null);
                        setPaymentDue(txn);
                    }}
                    onDispute={() => {
                        setDetailDueId(null);
                        setSubTab("disputes");
                    }}
                />
            )}

            {/* Payment Modal */}
            {paymentDue && (
                <UserPaymentModal
                    due={paymentDue}
                    onClose={() => setPaymentDue(null)}
                    onSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
}
