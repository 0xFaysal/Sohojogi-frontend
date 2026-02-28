"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

// ── Status helpers ──────────────────────────────────────────
const STATUS_COLORS = {
    PENDING_APPROVAL: "text-purple-400 bg-purple-500/20",
    ACTIVE: "text-yellow-400 bg-yellow-500/20",
    PAID: "text-green-400 bg-green-500/20",
    PARTIALLY_PAID: "text-blue-400 bg-blue-500/20",
    OVERDUE: "text-red-400 bg-red-500/20",
    CANCELLED: "text-gray-400 bg-gray-500/20",
    DISPUTED: "text-orange-400 bg-orange-500/20",
};
const getStatusColor = (s) =>
    STATUS_COLORS[s] || "text-gray-400 bg-gray-500/20";
const STATUS_OPTIONS = [
    "",
    "PENDING_APPROVAL",
    "ACTIVE",
    "PARTIALLY_PAID",
    "PAID",
    "OVERDUE",
    "CANCELLED",
    "DISPUTED",
];

// ── Modal ───────────────────────────────────────────────────
function Modal({open, onClose, title, children, wide}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div
                className={`relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}
            >
                <div className='sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface rounded-t-2xl'>
                    <h2 className='text-xl font-bold'>{title}</h2>
                    <button
                        onClick={onClose}
                        className='p-1 rounded-lg hover:bg-white/10 transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>
                <div className='p-6'>{children}</div>
            </div>
        </div>
    );
}

// ── Toast ───────────────────────────────────────────────────
function Toast({message, type, onClose}) {
    useEffect(() => {
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, [onClose]);
    const bg =
        type === "success"
            ? "bg-green-500/20 border-green-500/30 text-green-400"
            : "bg-red-500/20 border-red-500/30 text-red-400";
    return (
        <div
            className={`fixed top-6 right-6 z-[60] px-5 py-3 rounded-xl border ${bg} shadow-lg animate-slide-in`}
        >
            {message}
        </div>
    );
}

// ── Helpers ─────────────────────────────────────────────────
function formatAmount(v) {
    if (v == null || isNaN(v)) return "৳0";
    return `৳${Number(v).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}
function formatDateTime(d) {
    if (!d) return "—";
    return new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

// ── Main Component ──────────────────────────────────────────
export function AdminTransactionsTab() {
    // List state
    const [transactions, setTransactions] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sortBy, setSortBy] = useState("created_at");
    const [sortOrder, setSortOrder] = useState("desc");

    // Stats
    const [stats, setStats] = useState(null);

    // Detail modal
    const [viewTxn, setViewTxn] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    // Action modals
    const [cancelTxn, setCancelTxn] = useState(null);
    const [refundTxn, setRefundTxn] = useState(null);
    const [adjustTxn, setAdjustTxn] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState("");

    // Toast
    const [toast, setToast] = useState(null);

    // ── Fetch transactions ───────────────────────────────────
    const fetchTransactions = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page,
                    limit: 20,
                    sortBy,
                    sortOrder,
                });
                if (searchQuery) params.set("search", searchQuery);
                if (statusFilter) params.set("status", statusFilter);
                const res = await api.get(`/admin/transactions?${params}`);
                if (res.error) throw new Error(res.error);
                const d = res.data?.data || res.data;
                setTransactions(d?.transactions || []);
                setPagination(
                    d?.pagination || {page, limit: 20, total: 0, totalPages: 1},
                );
            } catch (err) {
                console.error("Fetch transactions error:", err);
                setToast({
                    message: "Failed to load transactions",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [searchQuery, statusFilter, sortBy, sortOrder],
    );

    // ── Fetch stats ──────────────────────────────────────────
    const fetchStats = useCallback(async () => {
        try {
            const res = await api.get("/admin/transactions/stats");
            if (res.error) throw new Error(res.error);
            setStats(res.data?.data || res.data);
        } catch {
            /* stats are optional */
        }
    }, []);

    useEffect(() => {
        fetchTransactions(1);
        fetchStats();
    }, [fetchTransactions, fetchStats]);

    // Debounced search
    useEffect(() => {
        const t = setTimeout(() => fetchTransactions(1), 400);
        return () => clearTimeout(t);
    }, [searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── View detail ──────────────────────────────────────────
    const openDetail = async (txn) => {
        setViewTxn(txn);
        setViewLoading(true);
        try {
            const res = await api.get(`/admin/transactions/${txn.id}`);
            if (res.error) throw new Error(res.error);
            setViewTxn(res.data?.data || res.data);
        } catch {
            setToast({
                message: "Failed to load transaction details",
                type: "error",
            });
        } finally {
            setViewLoading(false);
        }
    };

    // ── Cancel ───────────────────────────────────────────────
    const handleCancel = async (reason) => {
        if (!cancelTxn) return;
        setActionLoading(true);
        setActionError("");
        try {
            const res = await api.post(
                `/admin/transactions/${cancelTxn.id}/cancel`,
                {
                    reason,
                },
            );
            if (res.error) throw new Error(res.error);
            setToast({message: "Transaction cancelled", type: "success"});
            setCancelTxn(null);
            fetchTransactions(pagination.page);
        } catch (err) {
            setActionError(err.message || "Failed to cancel");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Refund ───────────────────────────────────────────────
    const handleRefund = async (refundAmount, reason) => {
        if (!refundTxn) return;
        setActionLoading(true);
        setActionError("");
        try {
            const res = await api.post(
                `/admin/transactions/${refundTxn.id}/refund`,
                {
                    refundAmount: Number(refundAmount),
                    reason,
                },
            );
            if (res.error) throw new Error(res.error);
            setToast({message: "Refund processed", type: "success"});
            setRefundTxn(null);
            fetchTransactions(pagination.page);
        } catch (err) {
            setActionError(err.message || "Refund failed");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Adjust ───────────────────────────────────────────────
    const handleAdjust = async (newAmount, reason) => {
        if (!adjustTxn) return;
        setActionLoading(true);
        setActionError("");
        try {
            const res = await api.patch(
                `/admin/transactions/${adjustTxn.id}/adjust`,
                {
                    newAmount: Number(newAmount),
                    reason,
                },
            );
            if (res.error) throw new Error(res.error);
            setToast({message: "Transaction adjusted", type: "success"});
            setAdjustTxn(null);
            fetchTransactions(pagination.page);
        } catch (err) {
            setActionError(err.message || "Adjustment failed");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Sort handler ─────────────────────────────────────────
    const handleSort = (col) => {
        if (sortBy === col) {
            setSortOrder((o) => (o === "desc" ? "asc" : "desc"));
        } else {
            setSortBy(col);
            setSortOrder("desc");
        }
    };
    const SortArrow = ({col}) => {
        if (sortBy !== col) return null;
        return (
            <span className='ml-1 text-xs'>
                {sortOrder === "desc" ? "▼" : "▲"}
            </span>
        );
    };

    // ── Pagination ───────────────────────────────────────────
    const {page, totalPages, total} = pagination;
    const goPage = (p) => {
        if (p >= 1 && p <= totalPages) fetchTransactions(p);
    };

    return (
        <div className='space-y-6'>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            {/* Stats Row */}
            {stats && (
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[
                        {
                            label: "Total Dues",
                            value:
                                stats.transactions?.total?.toLocaleString() ||
                                "0",
                            icon: "📊",
                            bg: "bg-blue-500/20",
                            text: "text-blue-400",
                        },
                        {
                            label: "Total Amount",
                            value: formatAmount(stats.values?.totalValue),
                            icon: "৳",
                            bg: "bg-yellow-500/20",
                            text: "text-yellow-400",
                        },
                        {
                            label: "Paid Amount",
                            value: formatAmount(stats.values?.collectedValue),
                            icon: "✅",
                            bg: "bg-green-500/20",
                            text: "text-green-400",
                        },
                        {
                            label: "Outstanding",
                            value: formatAmount(stats.values?.outstandingValue),
                            icon: "⏳",
                            bg: "bg-red-500/20",
                            text: "text-red-400",
                        },
                    ].map((s) => (
                        <div
                            key={s.label}
                            className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'
                        >
                            <div className='flex items-center gap-3 mb-2'>
                                <div
                                    className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}
                                >
                                    <span className={`${s.text} text-sm`}>
                                        {s.icon}
                                    </span>
                                </div>
                                <span className='text-text-secondary text-sm'>
                                    {s.label}
                                </span>
                            </div>
                            <p className='text-xl font-bold'>{s.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Filters */}
            <div className='flex flex-col sm:flex-row gap-3'>
                <div className='relative flex-1'>
                    <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary w-4 h-4' />
                    <input
                        type='text'
                        placeholder='Search by code, user, shop...'
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className='w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Statuses</option>
                    {STATUS_OPTIONS.filter(Boolean).map((s) => (
                        <option key={s} value={s}>
                            {s.replace(/_/g, " ")}
                        </option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th
                                    className='p-4 font-medium cursor-pointer select-none'
                                    onClick={() => handleSort("created_at")}
                                >
                                    Code <SortArrow col='created_at' />
                                </th>
                                <th className='p-4 font-medium'>User</th>
                                <th className='p-4 font-medium'>Shop</th>
                                <th
                                    className='p-4 font-medium cursor-pointer select-none'
                                    onClick={() => handleSort("total_amount")}
                                >
                                    Amount <SortArrow col='total_amount' />
                                </th>
                                <th className='p-4 font-medium'>Paid</th>
                                <th
                                    className='p-4 font-medium cursor-pointer select-none'
                                    onClick={() => handleSort("due_date")}
                                >
                                    Due Date <SortArrow col='due_date' />
                                </th>
                                <th
                                    className='p-4 font-medium cursor-pointer select-none'
                                    onClick={() => handleSort("status")}
                                >
                                    Status <SortArrow col='status' />
                                </th>
                                <th className='p-4 font-medium text-right'>
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr
                                        key={i}
                                        className='border-t border-white/5'
                                    >
                                        {[...Array(8)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No transactions found
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((txn) => (
                                    <tr
                                        key={txn.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <button
                                                onClick={() => openDetail(txn)}
                                                className='font-mono text-sm text-red-400 hover:underline'
                                            >
                                                {txn.code ||
                                                    `#${txn.id.slice(-6)}`}
                                            </button>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {txn.user ? (
                                                <div>
                                                    <p className='font-medium'>
                                                        {txn.user.name}
                                                    </p>
                                                    <p className='text-text-secondary text-xs'>
                                                        {txn.user.phone}
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className='text-text-secondary'>
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {txn.shop?.name || "—"}
                                        </td>
                                        <td className='p-4 font-medium'>
                                            {formatAmount(txn.totalAmount)}
                                        </td>
                                        <td className='p-4 text-sm text-green-400'>
                                            {formatAmount(txn.paidAmount)}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDate(txn.dueDate)}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status)}`}
                                            >
                                                {txn.status?.replace(/_/g, " ")}
                                            </span>
                                        </td>
                                        <td className='p-4 text-right'>
                                            <div className='flex items-center justify-end gap-1'>
                                                <button
                                                    onClick={() =>
                                                        openDetail(txn)
                                                    }
                                                    className='p-1.5 rounded-lg hover:bg-white/10 text-text-secondary hover:text-text transition-colors'
                                                    title='View'
                                                >
                                                    👁
                                                </button>
                                                {(txn.status === "ACTIVE" ||
                                                    txn.status ===
                                                        "PENDING_APPROVAL") && (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setActionError(
                                                                    "",
                                                                );
                                                                setCancelTxn(
                                                                    txn,
                                                                );
                                                            }}
                                                            className='p-1.5 rounded-lg hover:bg-red-500/20 text-text-secondary hover:text-red-400 transition-colors'
                                                            title='Cancel'
                                                        >
                                                            ✕
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setActionError(
                                                                    "",
                                                                );
                                                                setAdjustTxn(
                                                                    txn,
                                                                );
                                                            }}
                                                            className='p-1.5 rounded-lg hover:bg-yellow-500/20 text-text-secondary hover:text-yellow-400 transition-colors'
                                                            title='Adjust'
                                                        >
                                                            ✏️
                                                        </button>
                                                    </>
                                                )}
                                                {(txn.status === "PAID" ||
                                                    txn.status ===
                                                        "PARTIALLY_PAID") && (
                                                    <button
                                                        onClick={() => {
                                                            setActionError("");
                                                            setRefundTxn(txn);
                                                        }}
                                                        className='p-1.5 rounded-lg hover:bg-blue-500/20 text-text-secondary hover:text-blue-400 transition-colors'
                                                        title='Refund'
                                                    >
                                                        ↩
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/5'>
                        <p className='text-text-secondary text-sm'>
                            Showing {(page - 1) * 20 + 1}–
                            {Math.min(page * 20, total)} of {total}
                        </p>
                        <div className='flex items-center gap-2'>
                            <button
                                onClick={() => goPage(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm transition-colors'
                            >
                                Prev
                            </button>
                            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                                let p;
                                if (totalPages <= 5) p = i + 1;
                                else if (page <= 3) p = i + 1;
                                else if (page >= totalPages - 2)
                                    p = totalPages - 4 + i;
                                else p = page - 2 + i;
                                return (
                                    <button
                                        key={p}
                                        onClick={() => goPage(p)}
                                        className={`w-8 h-8 rounded-lg text-sm transition-colors ${p === page ? "bg-red-500 text-white" : "bg-surface-light hover:bg-white/10"}`}
                                    >
                                        {p}
                                    </button>
                                );
                            })}
                            <button
                                onClick={() => goPage(page + 1)}
                                disabled={page >= totalPages}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm transition-colors'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Detail Modal ──────────────────────────────── */}
            <Modal
                open={!!viewTxn}
                onClose={() => setViewTxn(null)}
                title={`Transaction ${viewTxn?.code || viewTxn?.dueCode || ""}`}
                wide
            >
                {viewLoading ? (
                    <div className='text-center py-12 text-text-secondary'>
                        Loading details...
                    </div>
                ) : (
                    viewTxn && (
                        <div className='space-y-6'>
                            {/* Summary */}
                            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Total Amount
                                    </p>
                                    <p className='font-bold'>
                                        {formatAmount(
                                            viewTxn.totalAmount ||
                                                viewTxn.total_amount,
                                        )}
                                    </p>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Current Balance
                                    </p>
                                    <p className='font-bold'>
                                        {formatAmount(
                                            viewTxn.currentBalance ||
                                                viewTxn.current_balance,
                                        )}
                                    </p>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Status
                                    </p>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(viewTxn.status)}`}
                                    >
                                        {viewTxn.status?.replace(/_/g, " ")}
                                    </span>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Due Date
                                    </p>
                                    <p className='font-medium text-sm'>
                                        {formatDate(
                                            viewTxn.dueDate || viewTxn.due_date,
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Parties */}
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                {viewTxn.user && (
                                    <div className='bg-background rounded-xl p-4'>
                                        <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                            User
                                        </h4>
                                        <p className='font-medium'>
                                            {viewTxn.user.name ||
                                                `${viewTxn.user.first_name || ""} ${viewTxn.user.last_name || ""}`}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {viewTxn.user.phone ||
                                                viewTxn.user.email}
                                        </p>
                                    </div>
                                )}
                                {viewTxn.shop && (
                                    <div className='bg-background rounded-xl p-4'>
                                        <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                            Shop
                                        </h4>
                                        <p className='font-medium'>
                                            {viewTxn.shop.name ||
                                                viewTxn.shop.shop_name}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {viewTxn.shop.email ||
                                                viewTxn.shop.shop_email}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Items */}
                            {viewTxn.items?.length > 0 && (
                                <div>
                                    <h4 className='font-semibold mb-3'>
                                        Items
                                    </h4>
                                    <div className='bg-background rounded-xl overflow-hidden'>
                                        <table className='w-full text-sm'>
                                            <thead>
                                                <tr className='text-text-secondary bg-surface-light'>
                                                    <th className='p-3 text-left font-medium'>
                                                        Product
                                                    </th>
                                                    <th className='p-3 text-right font-medium'>
                                                        Qty
                                                    </th>
                                                    <th className='p-3 text-right font-medium'>
                                                        Price
                                                    </th>
                                                    <th className='p-3 text-right font-medium'>
                                                        Total
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {viewTxn.items.map(
                                                    (item, i) => (
                                                        <tr
                                                            key={item.id || i}
                                                            className='border-t border-white/5'
                                                        >
                                                            <td className='p-3'>
                                                                {item.product_name ||
                                                                    item.productName}
                                                            </td>
                                                            <td className='p-3 text-right'>
                                                                {item.quantity}
                                                            </td>
                                                            <td className='p-3 text-right'>
                                                                {formatAmount(
                                                                    item.unit_price ||
                                                                        item.unitPrice,
                                                                )}
                                                            </td>
                                                            <td className='p-3 text-right font-medium'>
                                                                {formatAmount(
                                                                    item.total_price ||
                                                                        item.totalPrice,
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* Payments */}
                            {viewTxn.payments?.length > 0 && (
                                <div>
                                    <h4 className='font-semibold mb-3'>
                                        Payments ({viewTxn.payments.length})
                                    </h4>
                                    <div className='space-y-2'>
                                        {viewTxn.payments.map((p, i) => (
                                            <div
                                                key={p.id || i}
                                                className='flex items-center justify-between p-3 bg-background rounded-xl'
                                            >
                                                <div>
                                                    <p className='font-medium text-sm'>
                                                        {formatAmount(p.amount)}
                                                    </p>
                                                    <p className='text-text-secondary text-xs'>
                                                        {p.payment_method ||
                                                            p.paymentMethod}{" "}
                                                        —{" "}
                                                        {formatDateTime(
                                                            p.created_at ||
                                                                p.createdAt,
                                                        )}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-xs ${p.status === "COMPLETED" || p.status === "SUCCESS" ? "text-green-400 bg-green-500/20" : "text-yellow-400 bg-yellow-500/20"}`}
                                                >
                                                    {p.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Timeline */}
                            {viewTxn.timeline?.length > 0 && (
                                <div>
                                    <h4 className='font-semibold mb-3'>
                                        Timeline
                                    </h4>
                                    <div className='space-y-2'>
                                        {viewTxn.timeline.map((ev, i) => (
                                            <div
                                                key={i}
                                                className='flex items-start gap-3 p-2'
                                            >
                                                <div className='w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0' />
                                                <div>
                                                    <p className='text-sm'>
                                                        {ev.description ||
                                                            ev.action}
                                                    </p>
                                                    <p className='text-text-secondary text-xs'>
                                                        {formatDateTime(
                                                            ev.created_at ||
                                                                ev.date,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                )}
            </Modal>

            {/* ── Cancel Modal ──────────────────────────────── */}
            <CancelModal
                key={cancelTxn?.id ?? "cancel"}
                open={!!cancelTxn}
                txn={cancelTxn}
                loading={actionLoading}
                error={actionError}
                onClose={() => setCancelTxn(null)}
                onConfirm={handleCancel}
            />

            {/* ── Refund Modal ──────────────────────────────── */}
            <RefundModal
                open={!!refundTxn}
                txn={refundTxn}
                loading={actionLoading}
                error={actionError}
                onClose={() => setRefundTxn(null)}
                onConfirm={handleRefund}
            />

            {/* ── Adjust Modal ──────────────────────────────── */}
            <AdjustModal
                open={!!adjustTxn}
                txn={adjustTxn}
                loading={actionLoading}
                error={actionError}
                onClose={() => setAdjustTxn(null)}
                onConfirm={handleAdjust}
            />
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// Action sub-modals
// ═══════════════════════════════════════════════════════════════

function CancelModal({open, txn, loading, error, onClose, onConfirm}) {
    const [reason, setReason] = useState("");
    if (!open) return null;
    return (
        <Modal open onClose={onClose} title='Cancel Transaction'>
            <div className='space-y-4'>
                <p className='text-text-secondary'>
                    Cancel{" "}
                    <strong>{txn?.code || `#${txn?.id?.slice(-6)}`}</strong> —{" "}
                    {formatAmount(txn?.totalAmount)}?
                </p>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder='Reason for cancellation (required)'
                    rows={3}
                    className={inputClass}
                />
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(reason)}
                        disabled={!reason.trim() || loading}
                        className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50 transition-colors'
                    >
                        {loading ? "Processing..." : "Confirm Cancel"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

function RefundModal({open, txn, loading, error, onClose, onConfirm}) {
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    if (!open) return null;
    return (
        <Modal
            open
            onClose={() => {
                setAmount("");
                setReason("");
                onClose();
            }}
            title='Refund Transaction'
        >
            <div className='space-y-4'>
                <p className='text-text-secondary'>
                    Refund for{" "}
                    <strong>{txn?.code || `#${txn?.id?.slice(-6)}`}</strong>{" "}
                    (Paid: {formatAmount(txn?.paidAmount)})
                </p>
                <div>
                    <label className='block text-sm text-text-secondary mb-1'>
                        Refund Amount
                    </label>
                    <input
                        type='number'
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder='Enter amount'
                        className={inputClass}
                    />
                </div>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder='Reason for refund (required)'
                    rows={3}
                    className={inputClass}
                />
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(amount, reason)}
                        disabled={!amount || !reason.trim() || loading}
                        className='px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium disabled:opacity-50 transition-colors'
                    >
                        {loading ? "Processing..." : "Process Refund"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

function AdjustModal({open, txn, loading, error, onClose, onConfirm}) {
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    if (!open) return null;
    return (
        <Modal
            open
            onClose={() => {
                setAmount("");
                setReason("");
                onClose();
            }}
            title='Adjust Transaction'
        >
            <div className='space-y-4'>
                <p className='text-text-secondary'>
                    Adjust{" "}
                    <strong>{txn?.code || `#${txn?.id?.slice(-6)}`}</strong>{" "}
                    (Current: {formatAmount(txn?.totalAmount)})
                </p>
                <div>
                    <label className='block text-sm text-text-secondary mb-1'>
                        New Amount
                    </label>
                    <input
                        type='number'
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        defaultValue={txn?.totalAmount?.toString() || ""}
                        className={inputClass}
                    />
                </div>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder='Reason for adjustment (required)'
                    rows={3}
                    className={inputClass}
                />
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(amount, reason)}
                        disabled={!amount || !reason.trim() || loading}
                        className='px-4 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-medium disabled:opacity-50 transition-colors'
                    >
                        {loading ? "Processing..." : "Adjust Amount"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
