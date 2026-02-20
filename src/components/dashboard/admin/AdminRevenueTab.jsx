"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

function Modal({open, onClose, title, children}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto'>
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
            className={`fixed top-6 right-6 z-60 px-5 py-3 rounded-xl border ${bg} shadow-lg`}
        >
            {message}
        </div>
    );
}

function formatAmount(v) {
    return v == null || isNaN(v)
        ? "৳0"
        : `৳${Number(v).toLocaleString("en-BD")}`;
}
function formatDate(d) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

const SUB_TABS = [
    "overview",
    "subscriptions",
    "commissions",
    "pending",
    "by-period",
];

// ═══════════════════════════════════════════════════════════════
export function AdminRevenueTab() {
    const [subTab, setSubTab] = useState("overview");
    const [toast, setToast] = useState(null);

    return (
        <div className='space-y-6'>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            {/* Sub-tab navigation */}
            <div className='flex flex-wrap gap-2'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t}
                        onClick={() => setSubTab(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${subTab === t ? "bg-red-500 text-white" : "bg-surface border border-white/10 hover:bg-white/10"}`}
                    >
                        {t === "overview"
                            ? "Overview"
                            : t === "subscriptions"
                              ? "Subscriptions"
                              : t === "commissions"
                                ? "Commissions"
                                : t === "pending"
                                  ? "Pending"
                                  : "By Period"}
                    </button>
                ))}
            </div>

            {subTab === "overview" && <RevenueOverview setToast={setToast} />}
            {subTab === "subscriptions" && (
                <SubscriptionsView setToast={setToast} />
            )}
            {subTab === "commissions" && (
                <CommissionsView setToast={setToast} />
            )}
            {subTab === "pending" && (
                <PendingPaymentsView setToast={setToast} />
            )}
            {subTab === "by-period" && <ByPeriodView setToast={setToast} />}
        </div>
    );
}

// ── Revenue Overview ────────────────────────────────────────
function RevenueOverview({setToast}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const res = await api.get("/admin/revenue/total");
                setData(res.data);
            } catch {
                setToast({message: "Failed to load revenue", type: "error"});
            } finally {
                setLoading(false);
            }
        })();
    }, [setToast]);

    if (loading)
        return (
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className='h-28 bg-surface border border-white/10 rounded-2xl animate-pulse'
                    />
                ))}
            </div>
        );
    if (!data) return null;

    const growthColor =
        data.monthOverMonthGrowth > 0
            ? "text-green-400"
            : data.monthOverMonthGrowth < 0
              ? "text-red-400"
              : "text-text-secondary";

    return (
        <div className='space-y-6'>
            {/* Top stats */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                {[
                    {
                        label: "Total Net Revenue",
                        value: formatAmount(data.summary?.totalNet),
                    },
                    {label: "Today", value: formatAmount(data.todayRevenue)},
                    {
                        label: "This Month",
                        value: formatAmount(data.thisMonthRevenue),
                    },
                    {
                        label: "MoM Growth",
                        value:
                            data.monthOverMonthGrowth != null
                                ? `${data.monthOverMonthGrowth > 0 ? "+" : ""}${data.monthOverMonthGrowth}%`
                                : "N/A",
                        className: growthColor,
                    },
                ].map((s) => (
                    <div
                        key={s.label}
                        className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'
                    >
                        <p className='text-text-secondary text-sm'>{s.label}</p>
                        <p
                            className={`text-2xl font-bold mt-1 ${s.className || ""}`}
                        >
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* By Revenue Type */}
            {data.byRevenueType?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Revenue by Type</h3>
                    <div className='space-y-3'>
                        {data.byRevenueType.map((r) => (
                            <div
                                key={r.type}
                                className='flex items-center justify-between p-3 bg-background rounded-xl'
                            >
                                <div>
                                    <p className='font-medium text-sm'>
                                        {r.type?.replace(/_/g, " ")}
                                    </p>
                                    <p className='text-text-secondary text-xs'>
                                        {r.transactionCount} txns
                                    </p>
                                </div>
                                <p className='font-bold'>
                                    {formatAmount(r.netAmount)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* By Source Type */}
            {data.bySourceType?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Revenue by Source</h3>
                    <div className='space-y-3'>
                        {data.bySourceType.map((r) => (
                            <div
                                key={r.source}
                                className='flex items-center justify-between p-3 bg-background rounded-xl'
                            >
                                <div>
                                    <p className='font-medium text-sm'>
                                        {r.source?.replace(/_/g, " ")}
                                    </p>
                                    <p className='text-text-secondary text-xs'>
                                        {r.transactionCount} txns
                                    </p>
                                </div>
                                <p className='font-bold'>
                                    {formatAmount(r.netAmount)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Subscriptions ───────────────────────────────────────────
function SubscriptionsView({setToast}) {
    const [subs, setSubs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");

    const fetchSubs = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page,
                    limit: 20,
                    sortBy: "created_at",
                    sortOrder: "DESC",
                });
                if (statusFilter) params.set("status", statusFilter);
                const res = await api.get(
                    `/admin/revenue/subscriptions?${params}`,
                );
                setSubs(res.data.subscriptions || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load subscriptions",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [statusFilter, setToast],
    );

    useEffect(() => {
        fetchSubs(1);
    }, [fetchSubs]);

    const {page, totalPages, total} = pagination;
    return (
        <div className='space-y-4'>
            <div className='flex gap-3'>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Statuses</option>
                    {[
                        "TRIAL",
                        "ACTIVE",
                        "EXPIRED",
                        "CANCELLED",
                        "SUSPENDED",
                        "GRACE",
                    ].map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Shop</th>
                                <th className='p-4 font-medium'>Plan</th>
                                <th className='p-4 font-medium'>Cycle</th>
                                <th className='p-4 font-medium'>Amount</th>
                                <th className='p-4 font-medium'>Status</th>
                                <th className='p-4 font-medium'>Start</th>
                                <th className='p-4 font-medium'>End</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr
                                        key={i}
                                        className='border-t border-white/5'
                                    >
                                        {[...Array(7)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : subs.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No subscriptions found
                                    </td>
                                </tr>
                            ) : (
                                subs.map((s) => (
                                    <tr
                                        key={s.id}
                                        className='border-t border-white/5 hover:bg-white/5'
                                    >
                                        <td className='p-4 text-sm font-medium'>
                                            {s.shopName || s.shop_name}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {s.planName || s.plan_name}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {s.billingCycle || s.billing_cycle}
                                        </td>
                                        <td className='p-4 text-sm font-medium'>
                                            {formatAmount(
                                                s.subscriptionAmount ||
                                                    s.subscription_amount,
                                            )}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${s.status === "ACTIVE" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}
                                            >
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDate(
                                                s.startDate || s.start_date,
                                            )}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDate(
                                                s.endDate || s.end_date,
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/5'>
                        <p className='text-text-secondary text-sm'>
                            {(page - 1) * 20 + 1}–{Math.min(page * 20, total)}{" "}
                            of {total}
                        </p>
                        <div className='flex gap-2'>
                            <button
                                onClick={() => fetchSubs(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => fetchSubs(page + 1)}
                                disabled={page >= totalPages}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Commissions ─────────────────────────────────────────────
function CommissionsView({setToast}) {
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);

    const fetchComm = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const res = await api.get(
                    `/admin/revenue/commissions?page=${page}&limit=20`,
                );
                setData(res.data.commissions || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load commissions",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [setToast],
    );

    useEffect(() => {
        fetchComm(1);
    }, [fetchComm]);

    const {page, totalPages, total} = pagination;
    return (
        <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full'>
                    <thead>
                        <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                            <th className='p-4 font-medium'>Bank</th>
                            <th className='p-4 font-medium'>Type</th>
                            <th className='p-4 font-medium'>Amount</th>
                            <th className='p-4 font-medium'>Status</th>
                            <th className='p-4 font-medium'>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className='border-t border-white/5'>
                                    {[...Array(5)].map((_, j) => (
                                        <td key={j} className='p-4'>
                                            <div className='h-4 bg-white/5 rounded animate-pulse' />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className='p-12 text-center text-text-secondary'
                                >
                                    No commissions found
                                </td>
                            </tr>
                        ) : (
                            data.map((c, i) => (
                                <tr
                                    key={c.id || i}
                                    className='border-t border-white/5 hover:bg-white/5'
                                >
                                    <td className='p-4 text-sm font-medium'>
                                        {c.bankName || c.bank_name}
                                    </td>
                                    <td className='p-4 text-sm'>
                                        {c.commissionType ||
                                            c.commission_type ||
                                            "—"}
                                    </td>
                                    <td className='p-4 text-sm font-medium'>
                                        {formatAmount(c.amount)}
                                    </td>
                                    <td className='p-4'>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${c.status === "PAID" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                        >
                                            {c.status}
                                        </span>
                                    </td>
                                    <td className='p-4 text-sm text-text-secondary'>
                                        {formatDate(
                                            c.createdAt || c.created_at,
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className='flex items-center justify-between p-4 border-t border-white/5'>
                    <p className='text-text-secondary text-sm'>
                        {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of{" "}
                        {total}
                    </p>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => fetchComm(page - 1)}
                            disabled={page <= 1}
                            className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => fetchComm(page + 1)}
                            disabled={page >= totalPages}
                            className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Pending Payments ────────────────────────────────────────
function PendingPaymentsView({setToast}) {
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);

    const fetchPending = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const res = await api.get(
                    `/admin/revenue/pending?page=${page}&limit=20`,
                );
                setData(res.data.pendingPayments || res.data.payments || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load pending payments",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [setToast],
    );

    useEffect(() => {
        fetchPending(1);
    }, [fetchPending]);

    const {page, totalPages, total} = pagination;
    return (
        <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full'>
                    <thead>
                        <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                            <th className='p-4 font-medium'>Entity</th>
                            <th className='p-4 font-medium'>Type</th>
                            <th className='p-4 font-medium'>Amount</th>
                            <th className='p-4 font-medium'>Days Overdue</th>
                            <th className='p-4 font-medium'>Due Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className='border-t border-white/5'>
                                    {[...Array(5)].map((_, j) => (
                                        <td key={j} className='p-4'>
                                            <div className='h-4 bg-white/5 rounded animate-pulse' />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className='p-12 text-center text-text-secondary'
                                >
                                    No pending payments
                                </td>
                            </tr>
                        ) : (
                            data.map((p, i) => (
                                <tr
                                    key={p.id || i}
                                    className='border-t border-white/5 hover:bg-white/5'
                                >
                                    <td className='p-4 text-sm font-medium'>
                                        {p.entityName || p.entity_name || "—"}
                                    </td>
                                    <td className='p-4 text-sm'>
                                        {p.type || "—"}
                                    </td>
                                    <td className='p-4 text-sm font-medium text-red-400'>
                                        {formatAmount(p.amount)}
                                    </td>
                                    <td className='p-4 text-sm'>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-xs ${(p.daysOverdue || 0) > 30 ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                        >
                                            {p.daysOverdue ||
                                                p.days_overdue ||
                                                0}
                                            d
                                        </span>
                                    </td>
                                    <td className='p-4 text-sm text-text-secondary'>
                                        {formatDate(p.dueDate || p.due_date)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className='flex items-center justify-between p-4 border-t border-white/5'>
                    <p className='text-text-secondary text-sm'>
                        {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of{" "}
                        {total}
                    </p>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => fetchPending(page - 1)}
                            disabled={page <= 1}
                            className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => fetchPending(page + 1)}
                            disabled={page >= totalPages}
                            className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Revenue by Period ───────────────────────────────────────
function ByPeriodView({setToast}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState("monthly");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get(
                `/admin/revenue/by-period?period=${period}`,
            );
            setData(res.data);
        } catch {
            setToast({
                message: "Failed to load revenue by period",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    }, [period, setToast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className='space-y-4'>
            <div className='flex gap-2'>
                {["daily", "weekly", "monthly"].map((p) => (
                    <button
                        key={p}
                        onClick={() => setPeriod(p)}
                        className={`px-4 py-2 rounded-xl text-sm ${period === p ? "bg-red-500 text-white" : "bg-surface border border-white/10 hover:bg-white/10"}`}
                    >
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                ))}
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                {loading ? (
                    <div className='p-12 text-center text-text-secondary'>
                        Loading...
                    </div>
                ) : !data?.periods?.length ? (
                    <div className='p-12 text-center text-text-secondary'>
                        No data available
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                    <th className='p-4 font-medium'>Period</th>
                                    <th className='p-4 font-medium'>Gross</th>
                                    <th className='p-4 font-medium'>Tax</th>
                                    <th className='p-4 font-medium'>Net</th>
                                    <th className='p-4 font-medium'>
                                        Transactions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.periods.map((p, i) => (
                                    <tr
                                        key={i}
                                        className='border-t border-white/5 hover:bg-white/5'
                                    >
                                        <td className='p-4 text-sm font-medium'>
                                            {p.period || p.date || p.label}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {formatAmount(
                                                p.grossAmount || p.gross,
                                            )}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatAmount(p.taxAmount || p.tax)}
                                        </td>
                                        <td className='p-4 text-sm font-bold'>
                                            {formatAmount(p.netAmount || p.net)}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.transactionCount || p.count || 0}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
