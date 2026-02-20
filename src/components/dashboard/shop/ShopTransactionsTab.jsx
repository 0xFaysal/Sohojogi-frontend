"use client";

import {useState, useEffect, useRef} from "react";
import {useShopStore} from "@/store/shopStore";

// ─── Helpers ───────────────────────────
function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    return d
        ? new Date(d).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "N/A";
}
function formatTime(d) {
    return d
        ? new Date(d).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
          })
        : "";
}

const METHOD_INFO = {
    CASH: {icon: "💵", label: "Cash"},
    BKASH: {icon: "📱", label: "bKash"},
    NAGAD: {icon: "📲", label: "Nagad"},
    ROCKET: {icon: "🚀", label: "Rocket"},
    CARD: {icon: "💳", label: "Card"},
    BANK_TRANSFER: {icon: "🏦", label: "Bank"},
    SSL_COMMERZ: {icon: "🔐", label: "SSL"},
};

// ═══════════════════════════════════════
// POS Sales Sub-Tab
// ═══════════════════════════════════════
function POSSalesSection({getStatusColor}) {
    const {fetchSales} = useShopStore();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const loadedRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            const result = await fetchSales({
                page: 1,
                limit: 20,
                ...(statusFilter !== "all"
                    ? {sale_status: statusFilter.toUpperCase()}
                    : {}),
                ...(paymentFilter !== "all"
                    ? {payment_status: paymentFilter.toUpperCase()}
                    : {}),
            });
            if (!cancelled && result) {
                setSales(result.sales || []);
                setTotal(
                    result.pagination?.total_items ||
                        result.pagination?.total ||
                        0,
                );
                setPage(1);
                setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [statusFilter, paymentFilter, fetchSales]);

    const handlePageChange = async (newPage) => {
        setPage(newPage);
        setLoading(true);
        const result = await fetchSales({
            page: newPage,
            limit: 20,
            ...(statusFilter !== "all"
                ? {sale_status: statusFilter.toUpperCase()}
                : {}),
            ...(paymentFilter !== "all"
                ? {payment_status: paymentFilter.toUpperCase()}
                : {}),
        });
        if (result) {
            setSales(result.sales || []);
            setTotal(
                result.pagination?.total_items || result.pagination?.total || 0,
            );
        }
        setLoading(false);
    };

    const getPaymentStatusColor = (status) => {
        switch (status) {
            case "PAID":
                return "bg-green-500/20 text-green-400";
            case "PARTIAL":
                return "bg-yellow-500/20 text-yellow-400";
            case "DUE":
                return "bg-red-500/20 text-red-400";
            case "PENDING":
                return "bg-orange-500/20 text-orange-400";
            case "CANCELLED":
                return "bg-gray-500/20 text-gray-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    const getSaleStatusColor = (status) => {
        switch (status) {
            case "COMPLETED":
                return "bg-green-500/20 text-green-400";
            case "VOIDED":
                return "bg-red-500/20 text-red-400";
            case "REFUNDED":
                return "bg-blue-500/20 text-blue-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    return (
        <div className='space-y-5'>
            {/* Filters */}
            <div className='flex flex-wrap gap-3'>
                <div className='flex gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Sale:
                    </span>
                    {["all", "completed", "voided", "refunded"].map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${statusFilter === s ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"}`}
                        >
                            {s === "all" ? "All" : s}
                        </button>
                    ))}
                </div>
                <div className='flex gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Payment:
                    </span>
                    {["all", "paid", "partial", "due", "pending"].map((m) => (
                        <button
                            key={m}
                            onClick={() => setPaymentFilter(m)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${paymentFilter === m ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"}`}
                        >
                            {m === "all" ? "All" : m}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && sales.length === 0 && (
                <div className='bg-surface rounded-2xl border border-white/10 p-6'>
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className='flex items-center gap-4 py-4 border-b border-white/5 animate-pulse'
                        >
                            <div className='h-4 bg-surface-light rounded w-24' />
                            <div className='h-4 bg-surface-light rounded w-32' />
                            <div className='h-4 bg-surface-light rounded w-20' />
                        </div>
                    ))}
                </div>
            )}

            {/* Sales Table */}
            {sales.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                    <th className='p-4 font-medium'>
                                        Sale Code
                                    </th>
                                    <th className='p-4 font-medium'>
                                        Customer
                                    </th>
                                    <th className='p-4 font-medium'>Items</th>
                                    <th className='p-4 font-medium'>Amount</th>
                                    <th className='p-4 font-medium'>Payment</th>
                                    <th className='p-4 font-medium'>Status</th>
                                    <th className='p-4 font-medium'>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sales.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4 font-mono text-sm text-purple-400'>
                                            {sale.sale_code}
                                        </td>
                                        <td className='p-4'>
                                            <div className='flex items-center gap-2'>
                                                <div className='w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold'>
                                                    {(
                                                        sale.customer?.name ||
                                                        "W"
                                                    )
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className='text-sm'>
                                                        {sale.customer?.name ||
                                                            "Walk-in"}
                                                    </span>
                                                    {sale.customer?.phone && (
                                                        <p className='text-text-secondary text-xs'>
                                                            {
                                                                sale.customer
                                                                    .phone
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className='p-4 text-text-secondary text-sm'>
                                            {sale.item_count || 0} items
                                        </td>
                                        <td className='p-4'>
                                            <p className='font-medium text-green-400'>
                                                {formatCurrency(
                                                    sale.total_amount,
                                                )}
                                            </p>
                                            {sale.discount_amount > 0 && (
                                                <p className='text-text-secondary text-xs'>
                                                    -
                                                    {formatCurrency(
                                                        sale.discount_amount,
                                                    )}{" "}
                                                    disc.
                                                </p>
                                            )}
                                            {sale.cash_paid > 0 &&
                                                sale.due_amount > 0 && (
                                                    <p className='text-xs text-text-secondary'>
                                                        💵{" "}
                                                        {formatCurrency(
                                                            sale.cash_paid,
                                                        )}{" "}
                                                        cash, 📋{" "}
                                                        {formatCurrency(
                                                            sale.due_amount,
                                                        )}{" "}
                                                        due
                                                    </p>
                                                )}
                                            {sale.due_amount > 0 &&
                                                sale.cash_paid === 0 && (
                                                    <p className='text-xs text-red-400/70'>
                                                        📋 Full due:{" "}
                                                        {formatCurrency(
                                                            sale.due_amount,
                                                        )}
                                                    </p>
                                                )}
                                            {sale.ssl_amount > 0 && (
                                                <p className='text-xs text-purple-400/70'>
                                                    🔐 SSL:{" "}
                                                    {formatCurrency(
                                                        sale.ssl_amount,
                                                    )}
                                                </p>
                                            )}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-2 py-1 rounded-lg text-xs font-medium ${getPaymentStatusColor(sale.payment_status)}`}
                                            >
                                                {sale.payment_status}
                                            </span>
                                            {sale.due_code && (
                                                <p className='text-[10px] text-text-secondary mt-1 font-mono'>
                                                    {sale.due_code}
                                                </p>
                                            )}
                                            {sale.due_status &&
                                                sale.due_status !==
                                                    sale.payment_status && (
                                                    <p className='text-[10px] text-text-secondary mt-0.5'>
                                                        Due:{" "}
                                                        {sale.due_status
                                                            .replace(/_/g, " ")
                                                            .toLowerCase()}
                                                    </p>
                                                )}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-2 py-1 rounded-lg text-xs font-medium ${getSaleStatusColor(sale.sale_status)}`}
                                            >
                                                {sale.sale_status}
                                            </span>
                                        </td>
                                        <td className='p-4 text-text-secondary text-sm'>
                                            {formatDate(sale.created_at)}
                                            <br />
                                            <span className='text-xs'>
                                                {formatTime(sale.created_at)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {!loading && sales.length === 0 && (
                <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                    <p className='text-4xl mb-3'>💰</p>
                    <p className='text-text-secondary'>No sales found</p>
                    <p className='text-text-secondary text-sm mt-1'>
                        Complete a sale from the POS tab to see it here
                    </p>
                </div>
            )}

            {sales.length > 0 && (
                <div className='flex justify-center gap-2'>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-text-secondary text-sm'>
                        Page {page} of {Math.ceil(total / 20) || 1}
                    </span>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page * 20 >= total}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════
// Due Payments Sub-Tab
// ═══════════════════════════════════════
function DuePaymentsSection() {
    const {fetchPayments} = useShopStore();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [methodFilter, setMethodFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            const result = await fetchPayments({
                page: 1,
                limit: 20,
                ...(methodFilter !== "all"
                    ? {payment_method: methodFilter}
                    : {}),
                ...(statusFilter !== "all"
                    ? {status: statusFilter.toUpperCase()}
                    : {}),
            });
            if (!cancelled && result) {
                const data = result.data || result;
                setPayments(data.payments || data || []);
                setTotal(
                    data.pagination?.total_items || data.pagination?.total || 0,
                );
                setPage(1);
            }
            if (!cancelled) setLoading(false);
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [methodFilter, statusFilter, fetchPayments]);

    const handlePageChange = async (newPage) => {
        setPage(newPage);
        setLoading(true);
        const result = await fetchPayments({
            page: newPage,
            limit: 20,
            ...(methodFilter !== "all" ? {payment_method: methodFilter} : {}),
            ...(statusFilter !== "all"
                ? {status: statusFilter.toUpperCase()}
                : {}),
        });
        if (result) {
            const data = result.data || result;
            setPayments(data.payments || data || []);
            setTotal(
                data.pagination?.total_items || data.pagination?.total || 0,
            );
        }
        setLoading(false);
    };

    const getPaymentColor = (status) => {
        switch (status) {
            case "COMPLETED":
                return "bg-green-500/20 text-green-400";
            case "PENDING":
                return "bg-amber-500/20 text-amber-400";
            case "FAILED":
                return "bg-red-500/20 text-red-400";
            case "REFUNDED":
                return "bg-blue-500/20 text-blue-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    const methodFilters = [
        {id: "all", label: "All Methods"},
        {id: "CASH", label: "💵 Cash"},
        {id: "BKASH", label: "📱 bKash"},
        {id: "NAGAD", label: "📲 Nagad"},
        {id: "ROCKET", label: "🚀 Rocket"},
        {id: "CARD", label: "💳 Card"},
        {id: "BANK_TRANSFER", label: "🏦 Bank"},
        {id: "SSL", label: "🔐 SSL"},
    ];

    return (
        <div className='space-y-5'>
            {/* Filters */}
            <div className='flex flex-wrap gap-3'>
                <div className='flex flex-wrap gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Method:
                    </span>
                    {methodFilters.map((f) => (
                        <button
                            key={f.id}
                            onClick={() => setMethodFilter(f.id)}
                            className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${methodFilter === f.id ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <div className='flex gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Status:
                    </span>
                    {["all", "completed", "pending", "failed"].map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${statusFilter === s ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"}`}
                        >
                            {s === "all" ? "All" : s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && payments.length === 0 && (
                <div className='bg-surface rounded-2xl border border-white/10 p-6'>
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className='flex items-center gap-4 py-4 border-b border-white/5 animate-pulse'
                        >
                            <div className='h-4 bg-surface-light rounded w-24' />
                            <div className='h-4 bg-surface-light rounded w-32' />
                            <div className='h-4 bg-surface-light rounded w-20' />
                        </div>
                    ))}
                </div>
            )}

            {/* Payments List */}
            {payments.length > 0 && (
                <div className='space-y-3'>
                    {payments.map((pmt) => {
                        const method = METHOD_INFO[pmt.payment_method] || {
                            icon: "💸",
                            label: pmt.payment_method,
                        };
                        return (
                            <div
                                key={pmt.id}
                                className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all'
                            >
                                <div className='flex items-center justify-between'>
                                    <div className='flex items-center gap-4'>
                                        <div className='w-11 h-11 rounded-xl bg-surface-light flex items-center justify-center text-xl'>
                                            {method.icon}
                                        </div>
                                        <div>
                                            <p className='font-mono text-sm text-purple-400'>
                                                {pmt.payment_code ||
                                                    `#${pmt.id}`}
                                            </p>
                                            <p className='text-sm'>
                                                {pmt.customer?.name ||
                                                    "Unknown Customer"}
                                            </p>
                                            <p className='text-text-secondary text-xs'>
                                                {pmt.due?.due_code ||
                                                    "Due payment"}{" "}
                                                · {method.label}
                                            </p>
                                        </div>
                                    </div>
                                    <div className='text-right'>
                                        <p className='font-bold text-green-400 text-lg'>
                                            {formatCurrency(pmt.amount)}
                                        </p>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getPaymentColor(pmt.status)}`}
                                        >
                                            {(pmt.status || "").toLowerCase()}
                                        </span>
                                        <p className='text-text-secondary text-xs mt-1'>
                                            {formatDate(pmt.created_at)}
                                        </p>
                                    </div>
                                </div>
                                {pmt.transaction_id && (
                                    <div className='mt-2 pt-2 border-t border-white/5'>
                                        <p className='text-xs text-text-secondary'>
                                            Txn ID:{" "}
                                            <span className='font-mono text-purple-400/70'>
                                                {pmt.transaction_id}
                                            </span>
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && payments.length === 0 && (
                <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                    <p className='text-4xl mb-3'>💳</p>
                    <p className='text-text-secondary'>No payments found</p>
                    <p className='text-text-secondary text-sm mt-1'>
                        Due payments will appear here when customers make
                        payments
                    </p>
                </div>
            )}

            {payments.length > 0 && (
                <div className='flex justify-center gap-2'>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-text-secondary text-sm'>
                        Page {page} of {Math.ceil(total / 20) || 1}
                    </span>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page * 20 >= total}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════
// Main ShopTransactionsTab with Sub-Tabs
// ═══════════════════════════════════════
export function ShopTransactionsTab({getStatusColor}) {
    const {fetchPayments} = useShopStore();
    const [activeSubTab, setActiveSubTab] = useState("sales");
    const [summary, setSummary] = useState(null);
    const summaryLoadedRef = useRef(false);

    // Load payment summary stats once
    useEffect(() => {
        if (summaryLoadedRef.current) return;
        summaryLoadedRef.current = true;
        (async () => {
            const result = await fetchPayments({page: 1, limit: 1});
            if (result) {
                const data = result.data || result;
                setSummary(data.summary || null);
            }
        })();
    }, [fetchPayments]);

    const subTabs = [
        {id: "sales", label: "POS Sales", icon: "🧾"},
        {id: "payments", label: "Due Payments", icon: "💳"},
    ];

    return (
        <div className='space-y-6'>
            {/* Summary Stats */}
            {summary && (
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    <div className='bg-surface rounded-xl border border-white/10 p-4'>
                        <p className='text-text-secondary text-xs uppercase tracking-wide'>
                            Total Received
                        </p>
                        <p className='text-xl font-bold text-green-400 mt-1'>
                            {formatCurrency(summary.total_received || 0)}
                        </p>
                        <p className='text-xs text-text-secondary mt-0.5'>
                            {summary.completed_count || 0} payments
                        </p>
                    </div>
                    <div className='bg-surface rounded-xl border border-white/10 p-4'>
                        <p className='text-text-secondary text-xs uppercase tracking-wide'>
                            Pending
                        </p>
                        <p className='text-xl font-bold text-amber-400 mt-1'>
                            {summary.pending_count || 0}
                        </p>
                        <p className='text-xs text-text-secondary mt-0.5'>
                            awaiting
                        </p>
                    </div>
                    <div className='bg-surface rounded-xl border border-white/10 p-4'>
                        <p className='text-text-secondary text-xs uppercase tracking-wide'>
                            Cash
                        </p>
                        <p className='text-xl font-bold text-emerald-400 mt-1'>
                            {formatCurrency(summary.by_method?.cash || 0)}
                        </p>
                    </div>
                    <div className='bg-surface rounded-xl border border-white/10 p-4'>
                        <p className='text-text-secondary text-xs uppercase tracking-wide'>
                            Online (SSL)
                        </p>
                        <p className='text-xl font-bold text-purple-400 mt-1'>
                            {formatCurrency(summary.by_method?.ssl || 0)}
                        </p>
                    </div>
                </div>
            )}

            {/* Sub-Tab Navigation */}
            <div className='flex gap-1 bg-surface rounded-xl p-1 border border-white/10 w-fit'>
                {subTabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSubTab(tab.id)}
                        className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeSubTab === tab.id ? "bg-linear-to-r from-purple-500 to-pink-500 text-white shadow-lg" : "text-text-secondary hover:text-white hover:bg-white/5"}`}
                    >
                        <span className='mr-2'>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            {activeSubTab === "sales" && (
                <POSSalesSection getStatusColor={getStatusColor} />
            )}
            {activeSubTab === "payments" && <DuePaymentsSection />}
        </div>
    );
}
