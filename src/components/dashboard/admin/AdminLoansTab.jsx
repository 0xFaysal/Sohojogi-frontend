"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

// ── Status Colors ────────────────────────────────────────
const LOAN_STATUS_COLORS = {
    ACTIVE: "text-green-400 bg-green-500/20",
    CLOSED: "text-gray-400 bg-gray-500/20",
    DEFAULTED: "text-red-400 bg-red-500/20",
    WRITTEN_OFF: "text-orange-400 bg-orange-500/20",
};
const APP_STATUS_COLORS = {
    DRAFT: "text-gray-400 bg-gray-500/20",
    SUBMITTED: "text-blue-400 bg-blue-500/20",
    UNDER_REVIEW: "text-purple-400 bg-purple-500/20",
    DOCUMENTS_REQUIRED: "text-yellow-400 bg-yellow-500/20",
    APPROVED: "text-green-400 bg-green-500/20",
    REJECTED: "text-red-400 bg-red-500/20",
    CANCELLED: "text-gray-400 bg-gray-500/20",
    DISBURSED: "text-emerald-400 bg-emerald-500/20",
};
const EMI_STATUS_COLORS = {
    UPCOMING: "text-gray-400 bg-gray-500/20",
    DUE: "text-yellow-400 bg-yellow-500/20",
    PAID: "text-green-400 bg-green-500/20",
    OVERDUE: "text-red-400 bg-red-500/20",
    PARTIALLY_PAID: "text-blue-400 bg-blue-500/20",
};
const REPAY_STATUS_COLORS = {
    PENDING: "text-yellow-400 bg-yellow-500/20",
    COMPLETED: "text-green-400 bg-green-500/20",
    FAILED: "text-red-400 bg-red-500/20",
    REFUNDED: "text-orange-400 bg-orange-500/20",
};
const DISB_STATUS_COLORS = {
    PENDING: "text-yellow-400 bg-yellow-500/20",
    PROCESSING: "text-blue-400 bg-blue-500/20",
    COMPLETED: "text-green-400 bg-green-500/20",
    FAILED: "text-red-400 bg-red-500/20",
};

// ── Helpers ──────────────────────────────────────────────
const formatAmount = (v) =>
    v != null ? `৳${Number(v).toLocaleString("en-BD")}` : "—";
const formatDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "—";
const formatDateTime = (d) =>
    d
        ? new Date(d).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
          })
        : "—";
const Badge = ({value, colors}) => (
    <span
        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[value] || "text-gray-400 bg-gray-500/20"}`}
    >
        {value?.replace(/_/g, " ")}
    </span>
);

// ── Modal ────────────────────────────────────────────────
function Modal({open, onClose, title, children, wide}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div
                className={`relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full ${wide ? "max-w-5xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}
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

// ── Toast ────────────────────────────────────────────────
function Toast({message, type, onClose}) {
    useEffect(() => {
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [onClose]);
    const bg =
        type === "success"
            ? "bg-green-500/20 border-green-500/40 text-green-400"
            : type === "error"
              ? "bg-red-500/20 border-red-500/40 text-red-400"
              : "bg-blue-500/20 border-blue-500/40 text-blue-400";
    return (
        <div
            className={`fixed top-6 right-6 z-60 px-5 py-3 rounded-xl border ${bg} shadow-lg`}
        >
            {message}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
//  MAIN EXPORT
// ═══════════════════════════════════════════════════════════
export function AdminLoansTab() {
    const [subTab, setSubTab] = useState("loans"); // loans | applications | products
    const tabs = [
        {id: "loans", label: "Active Loans"},
        {id: "applications", label: "Applications"},
        {id: "products", label: "Loan Products"},
    ];

    return (
        <div className='space-y-6'>
            {/* Stats */}
            <StatsBar />

            {/* Sub-tabs */}
            <div className='flex gap-2 border-b border-white/10 pb-1'>
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setSubTab(t.id)}
                        className={`px-4 py-2 rounded-t-xl text-sm font-medium transition-colors ${subTab === t.id ? "bg-red-500/20 text-red-400 border-b-2 border-red-500" : "text-text-secondary hover:text-text"}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {subTab === "loans" && <LoansPanel />}
            {subTab === "applications" && <ApplicationsPanel />}
            {subTab === "products" && <ProductsPanel />}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
//  STATS BAR
// ═══════════════════════════════════════════════════════════
function StatsBar() {
    const [stats, setStats] = useState(null);
    useEffect(() => {
        api.get("/admin/loans/stats")
            .then((r) => setStats(r.data?.data))
            .catch(() => {});
    }, []);
    if (!stats)
        return (
            <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
                {[...Array(5)].map((_, i) => (
                    <div
                        key={i}
                        className='h-24 bg-surface border border-white/10 rounded-2xl animate-pulse'
                    />
                ))}
            </div>
        );

    const cards = [
        {
            label: "Active Loans",
            value: stats.loans?.active_loans ?? 0,
            color: "text-green-400",
        },
        {
            label: "Outstanding",
            value: formatAmount(stats.loans?.total_outstanding),
            color: "text-yellow-400",
        },
        {
            label: "Pending Apps",
            value:
                Number(stats.applications?.pending_review ?? 0) +
                Number(stats.applications?.under_review ?? 0),
            color: "text-blue-400",
        },
        {
            label: "Overdue EMIs",
            value: stats.emis?.overdue_emis ?? 0,
            color: "text-red-400",
        },
        {
            label: "Collected",
            value: formatAmount(stats.loans?.total_collected),
            color: "text-emerald-400",
        },
    ];

    return (
        <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
            {cards.map((c) => (
                <div
                    key={c.label}
                    className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                >
                    <p className='text-text-secondary text-sm'>{c.label}</p>
                    <p className={`text-2xl font-bold mt-1 ${c.color}`}>
                        {c.value}
                    </p>
                </div>
            ))}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
//  LOANS PANEL
// ═══════════════════════════════════════════════════════════
function LoansPanel() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [viewLoan, setViewLoan] = useState(null);
    const [toast, setToast] = useState(null);

    const fetchLoans = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({page, limit: 20});
                if (search) params.append("search", search);
                if (statusFilter) params.append("status", statusFilter);
                const res = await api.get(`/admin/loans?${params}`);
                const d = res.data?.data;
                setLoans(d?.loans || []);
                setPagination(
                    d?.pagination || {page: 1, totalPages: 1, total: 0},
                );
            } catch {
                setToast({message: "Failed to load loans", type: "error"});
            }
            setLoading(false);
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const t = setTimeout(fetchLoans, 0);
        return () => clearTimeout(t);
    }, [fetchLoans]);

    const openDetail = async (loan) => {
        try {
            const res = await api.get(`/admin/loans/${loan.id}`);
            setViewLoan(res.data?.data);
        } catch {
            setToast({message: "Failed to load loan details", type: "error"});
        }
    };

    return (
        <>
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Filters */}
            <div className='flex flex-wrap gap-3 items-center'>
                <div className='relative flex-1 min-w-[200px]'>
                    <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary' />
                    <input
                        type='text'
                        placeholder='Search loans...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className='w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Statuses</option>
                    {["ACTIVE", "CLOSED", "DEFAULTED", "WRITTEN_OFF"].map(
                        (s) => (
                            <option key={s} value={s}>
                                {s.replace(/_/g, " ")}
                            </option>
                        ),
                    )}
                </select>
            </div>

            {/* Table */}
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Code</th>
                                <th className='p-4 font-medium'>User</th>
                                <th className='p-4 font-medium'>Bank</th>
                                <th className='p-4 font-medium'>Amount</th>
                                <th className='p-4 font-medium'>Outstanding</th>
                                <th className='p-4 font-medium'>EMIs</th>
                                <th className='p-4 font-medium'>Next EMI</th>
                                <th className='p-4 font-medium'>Status</th>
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
                                        {[...Array(9)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : loans.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No loans found
                                    </td>
                                </tr>
                            ) : (
                                loans.map((l) => (
                                    <tr
                                        key={l.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <button
                                                onClick={() => openDetail(l)}
                                                className='font-mono text-sm text-red-400 hover:underline'
                                            >
                                                {l.loan_code}
                                            </button>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {l.user_name || "—"}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {l.bank_name || "—"}
                                        </td>
                                        <td className='p-4 text-sm font-medium'>
                                            {formatAmount(l.total_amount)}
                                        </td>
                                        <td className='p-4 text-sm font-medium'>
                                            {formatAmount(l.outstanding_amount)}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {l.paid_emis}/{l.total_emis}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {formatDate(l.next_emi_date)}
                                        </td>
                                        <td className='p-4'>
                                            <Badge
                                                value={l.status}
                                                colors={LOAN_STATUS_COLORS}
                                            />
                                        </td>
                                        <td className='p-4 text-right'>
                                            <button
                                                onClick={() => openDetail(l)}
                                                className='text-sm text-blue-400 hover:underline'
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/10'>
                        <span className='text-text-secondary text-sm'>
                            {pagination.total} total
                        </span>
                        <div className='flex gap-2'>
                            <button
                                onClick={() => fetchLoans(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Prev
                            </button>
                            <span className='px-3 py-1.5 text-sm'>
                                {pagination.page}/{pagination.totalPages}
                            </span>
                            <button
                                onClick={() => fetchLoans(pagination.page + 1)}
                                disabled={
                                    pagination.page >= pagination.totalPages
                                }
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Loan Detail Modal */}
            {viewLoan && (
                <Modal
                    open
                    onClose={() => setViewLoan(null)}
                    title={`Loan ${viewLoan.loan?.loan_code}`}
                    wide
                >
                    <LoanDetailView data={viewLoan} />
                </Modal>
            )}
        </>
    );
}

// ═══════════════════════════════════════════════════════════
//  LOAN DETAIL VIEW
// ═══════════════════════════════════════════════════════════
function LoanDetailView({data}) {
    const {loan, emis, repayments, disbursements} = data;
    const [activeSection, setActiveSection] = useState("overview");

    return (
        <div className='space-y-6'>
            {/* Loan overview */}
            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                {[
                    {
                        label: "Principal",
                        value: formatAmount(loan.principal_amount),
                    },
                    {label: "Interest", value: `${loan.interest_rate}%`},
                    {label: "Total", value: formatAmount(loan.total_amount)},
                    {
                        label: "Outstanding",
                        value: formatAmount(loan.outstanding_amount),
                    },
                    {label: "Tenure", value: `${loan.tenure_months} months`},
                    {label: "EMI Amount", value: formatAmount(loan.emi_amount)},
                    {
                        label: "Paid EMIs",
                        value: `${loan.paid_emis}/${loan.total_emis}`,
                    },
                    {
                        label: "Status",
                        value: (
                            <Badge
                                value={loan.status}
                                colors={LOAN_STATUS_COLORS}
                            />
                        ),
                    },
                    {label: "User", value: loan.user_name},
                    {label: "Bank", value: loan.bank_name},
                    {label: "Shop", value: loan.shop_name},
                    {label: "Start Date", value: formatDate(loan.start_date)},
                ].map((c) => (
                    <div key={c.label} className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            {c.label}
                        </p>
                        <p className='font-bold text-sm'>{c.value}</p>
                    </div>
                ))}
            </div>

            {/* Section switcher */}
            <div className='flex gap-2 border-b border-white/10'>
                {["overview", "emis", "repayments", "disbursements"].map(
                    (s) => (
                        <button
                            key={s}
                            onClick={() => setActiveSection(s)}
                            className={`px-4 py-2 text-sm capitalize ${activeSection === s ? "text-red-400 border-b-2 border-red-500" : "text-text-secondary hover:text-text"}`}
                        >
                            {s === "emis" ? "EMI Schedule" : s}
                        </button>
                    ),
                )}
            </div>

            {activeSection === "overview" && (
                <div className='grid grid-cols-2 gap-3'>
                    <div className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            Late Fees
                        </p>
                        <p className='font-bold'>
                            {formatAmount(loan.late_fees_accumulated)}
                        </p>
                    </div>
                    <div className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            Total Paid
                        </p>
                        <p className='font-bold'>
                            {formatAmount(loan.total_paid)}
                        </p>
                    </div>
                    <div className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            Employment
                        </p>
                        <p className='font-bold text-sm'>
                            {loan.employment_type?.replace(/_/g, " ") || "—"}
                        </p>
                    </div>
                    <div className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            Credit Score at Application
                        </p>
                        <p className='font-bold'>
                            {loan.credit_score_at_application || "—"}
                        </p>
                    </div>
                </div>
            )}

            {activeSection === "emis" && (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='text-left text-text-secondary bg-surface-light'>
                                <th className='p-3'>#</th>
                                <th className='p-3'>Due Date</th>
                                <th className='p-3'>Amount</th>
                                <th className='p-3'>Principal</th>
                                <th className='p-3'>Interest</th>
                                <th className='p-3'>Paid</th>
                                <th className='p-3'>Late Fee</th>
                                <th className='p-3'>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {emis.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className='p-6 text-center text-text-secondary'
                                    >
                                        No EMIs
                                    </td>
                                </tr>
                            ) : (
                                emis.map((e) => (
                                    <tr
                                        key={e.id}
                                        className='border-t border-white/5'
                                    >
                                        <td className='p-3'>{e.emi_number}</td>
                                        <td className='p-3'>
                                            {formatDate(e.due_date)}
                                        </td>
                                        <td className='p-3 font-medium'>
                                            {formatAmount(e.emi_amount)}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(
                                                e.principal_component,
                                            )}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(e.interest_component)}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(e.paid_amount)}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(e.late_fee)}
                                        </td>
                                        <td className='p-3'>
                                            <Badge
                                                value={e.status}
                                                colors={EMI_STATUS_COLORS}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeSection === "repayments" && (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='text-left text-text-secondary bg-surface-light'>
                                <th className='p-3'>Code</th>
                                <th className='p-3'>Amount</th>
                                <th className='p-3'>Principal</th>
                                <th className='p-3'>Interest</th>
                                <th className='p-3'>Method</th>
                                <th className='p-3'>Date</th>
                                <th className='p-3'>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {repayments.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className='p-6 text-center text-text-secondary'
                                    >
                                        No repayments
                                    </td>
                                </tr>
                            ) : (
                                repayments.map((r) => (
                                    <tr
                                        key={r.id}
                                        className='border-t border-white/5'
                                    >
                                        <td className='p-3 font-mono text-xs'>
                                            {r.repayment_code}
                                        </td>
                                        <td className='p-3 font-medium'>
                                            {formatAmount(r.amount)}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(r.principal_paid)}
                                        </td>
                                        <td className='p-3'>
                                            {formatAmount(r.interest_paid)}
                                        </td>
                                        <td className='p-3'>
                                            {r.payment_method?.replace(
                                                /_/g,
                                                " ",
                                            )}
                                        </td>
                                        <td className='p-3'>
                                            {formatDateTime(r.created_at)}
                                        </td>
                                        <td className='p-3'>
                                            <Badge
                                                value={r.status}
                                                colors={REPAY_STATUS_COLORS}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {activeSection === "disbursements" && (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='text-left text-text-secondary bg-surface-light'>
                                <th className='p-3'>Code</th>
                                <th className='p-3'>Amount</th>
                                <th className='p-3'>Method</th>
                                <th className='p-3'>Shop</th>
                                <th className='p-3'>Ref</th>
                                <th className='p-3'>Date</th>
                                <th className='p-3'>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {disbursements.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className='p-6 text-center text-text-secondary'
                                    >
                                        No disbursements
                                    </td>
                                </tr>
                            ) : (
                                disbursements.map((d) => (
                                    <tr
                                        key={d.id}
                                        className='border-t border-white/5'
                                    >
                                        <td className='p-3 font-mono text-xs'>
                                            {d.disbursement_code}
                                        </td>
                                        <td className='p-3 font-medium'>
                                            {formatAmount(d.amount)}
                                        </td>
                                        <td className='p-3'>
                                            {d.disbursement_method?.replace(
                                                /_/g,
                                                " ",
                                            )}
                                        </td>
                                        <td className='p-3'>
                                            {d.shop_name || "—"}
                                        </td>
                                        <td className='p-3 text-xs'>
                                            {d.bank_reference || "—"}
                                        </td>
                                        <td className='p-3'>
                                            {formatDateTime(
                                                d.processed_at || d.created_at,
                                            )}
                                        </td>
                                        <td className='p-3'>
                                            <Badge
                                                value={d.status}
                                                colors={DISB_STATUS_COLORS}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
//  APPLICATIONS PANEL
// ═══════════════════════════════════════════════════════════
function ApplicationsPanel() {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [viewApp, setViewApp] = useState(null);
    const [statusModal, setStatusModal] = useState(null);
    const [toast, setToast] = useState(null);

    const fetchApps = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({page, limit: 20});
                if (search) params.append("search", search);
                if (statusFilter) params.append("status", statusFilter);
                const res = await api.get(
                    `/admin/loans/applications?${params}`,
                );
                const d = res.data?.data;
                setApps(d?.applications || []);
                setPagination(
                    d?.pagination || {page: 1, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load applications",
                    type: "error",
                });
            }
            setLoading(false);
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const t = setTimeout(fetchApps, 0);
        return () => clearTimeout(t);
    }, [fetchApps]);

    const openDetail = async (app) => {
        try {
            const res = await api.get(`/admin/loans/applications/${app.id}`);
            setViewApp(res.data?.data);
        } catch {
            setToast({message: "Failed to load details", type: "error"});
        }
    };

    const handleStatusUpdate = async (appId, body) => {
        try {
            await api.patch(`/admin/loans/applications/${appId}/status`, body);
            setToast({message: "Status updated", type: "success"});
            setStatusModal(null);
            fetchApps(pagination.page);
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Update failed",
                type: "error",
            });
        }
    };

    return (
        <>
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className='flex flex-wrap gap-3 items-center'>
                <div className='relative flex-1 min-w-[200px]'>
                    <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary' />
                    <input
                        type='text'
                        placeholder='Search applications...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className='w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Statuses</option>
                    {[
                        "DRAFT",
                        "SUBMITTED",
                        "UNDER_REVIEW",
                        "DOCUMENTS_REQUIRED",
                        "APPROVED",
                        "REJECTED",
                        "CANCELLED",
                        "DISBURSED",
                    ].map((s) => (
                        <option key={s} value={s}>
                            {s.replace(/_/g, " ")}
                        </option>
                    ))}
                </select>
            </div>

            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Code</th>
                                <th className='p-4 font-medium'>User</th>
                                <th className='p-4 font-medium'>Product</th>
                                <th className='p-4 font-medium'>Requested</th>
                                <th className='p-4 font-medium'>Approved</th>
                                <th className='p-4 font-medium'>Score</th>
                                <th className='p-4 font-medium'>Status</th>
                                <th className='p-4 font-medium'>Date</th>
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
                                        {[...Array(9)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : apps.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No applications found
                                    </td>
                                </tr>
                            ) : (
                                apps.map((a) => (
                                    <tr
                                        key={a.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <button
                                                onClick={() => openDetail(a)}
                                                className='font-mono text-sm text-red-400 hover:underline'
                                            >
                                                {a.application_code}
                                            </button>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {a.user_name || "—"}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {a.product_name || "—"}
                                        </td>
                                        <td className='p-4 text-sm font-medium'>
                                            {formatAmount(a.requested_amount)}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {formatAmount(a.approved_amount)}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {a.credit_score_at_application}
                                        </td>
                                        <td className='p-4'>
                                            <Badge
                                                value={a.status}
                                                colors={APP_STATUS_COLORS}
                                            />
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {formatDate(a.created_at)}
                                        </td>
                                        <td className='p-4 text-right flex gap-2 justify-end'>
                                            <button
                                                onClick={() => openDetail(a)}
                                                className='text-sm text-blue-400 hover:underline'
                                            >
                                                View
                                            </button>
                                            {[
                                                "SUBMITTED",
                                                "UNDER_REVIEW",
                                                "DOCUMENTS_REQUIRED",
                                            ].includes(a.status) && (
                                                <button
                                                    onClick={() =>
                                                        setStatusModal(a)
                                                    }
                                                    className='text-sm text-yellow-400 hover:underline'
                                                >
                                                    Update
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/10'>
                        <span className='text-text-secondary text-sm'>
                            {pagination.total} total
                        </span>
                        <div className='flex gap-2'>
                            <button
                                onClick={() => fetchApps(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Prev
                            </button>
                            <span className='px-3 py-1.5 text-sm'>
                                {pagination.page}/{pagination.totalPages}
                            </span>
                            <button
                                onClick={() => fetchApps(pagination.page + 1)}
                                disabled={
                                    pagination.page >= pagination.totalPages
                                }
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Application Detail Modal */}
            {viewApp && (
                <Modal
                    open
                    onClose={() => setViewApp(null)}
                    title={`Application ${viewApp.application?.application_code}`}
                    wide
                >
                    <ApplicationDetailView data={viewApp} />
                </Modal>
            )}

            {/* Status Update Modal */}
            {statusModal && (
                <StatusUpdateModal
                    app={statusModal}
                    onClose={() => setStatusModal(null)}
                    onSubmit={handleStatusUpdate}
                />
            )}
        </>
    );
}

// ═══════════════════════════════════════════════════════════
//  APPLICATION DETAIL VIEW
// ═══════════════════════════════════════════════════════════
function ApplicationDetailView({data}) {
    const {application: app, documents, creditScore} = data;
    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                {[
                    {label: "User", value: app.user_name},
                    {label: "Phone", value: app.user_phone || "—"},
                    {label: "Bank", value: app.bank_name},
                    {label: "Shop", value: app.shop_name},
                    {label: "Product", value: app.product_name},
                    {
                        label: "Requested",
                        value: formatAmount(app.requested_amount),
                    },
                    {
                        label: "Approved",
                        value: formatAmount(app.approved_amount),
                    },
                    {label: "Tenure", value: `${app.tenure_months} months`},
                    {label: "Interest Rate", value: `${app.interest_rate}%`},
                    {
                        label: "Employment",
                        value: app.employment_type?.replace(/_/g, " "),
                    },
                    {
                        label: "Credit Score",
                        value: app.credit_score_at_application,
                    },
                    {
                        label: "Status",
                        value: (
                            <Badge
                                value={app.status}
                                colors={APP_STATUS_COLORS}
                            />
                        ),
                    },
                ].map((c) => (
                    <div key={c.label} className='bg-background rounded-xl p-3'>
                        <p className='text-text-secondary text-xs mb-1'>
                            {c.label}
                        </p>
                        <p className='font-bold text-sm'>{c.value || "—"}</p>
                    </div>
                ))}
            </div>

            {app.purpose && (
                <div className='bg-background rounded-xl p-4'>
                    <p className='text-text-secondary text-xs mb-1'>Purpose</p>
                    <p className='text-sm'>{app.purpose}</p>
                </div>
            )}

            {creditScore && (
                <div>
                    <h3 className='font-bold mb-2'>Current Credit Profile</h3>
                    <div className='grid grid-cols-4 gap-3'>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>Score</p>
                            <p className='font-bold'>
                                {creditScore.current_score}
                            </p>
                        </div>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>Tier</p>
                            <p className='font-bold text-sm'>
                                {creditScore.score_tier}
                            </p>
                        </div>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>
                                Credit Limit
                            </p>
                            <p className='font-bold'>
                                {formatAmount(creditScore.credit_limit)}
                            </p>
                        </div>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>
                                Available
                            </p>
                            <p className='font-bold'>
                                {formatAmount(creditScore.available_credit)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {documents.length > 0 && (
                <div>
                    <h3 className='font-bold mb-2'>
                        Documents ({documents.length})
                    </h3>
                    <div className='space-y-2'>
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className='flex items-center justify-between bg-background rounded-xl p-3'
                            >
                                <div>
                                    <p className='text-sm font-medium'>
                                        {doc.document_name}
                                    </p>
                                    <p className='text-text-secondary text-xs'>
                                        {doc.document_type} ·{" "}
                                        {(doc.file_size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                                <Badge
                                    value={doc.verification_status}
                                    colors={{
                                        PENDING:
                                            "text-yellow-400 bg-yellow-500/20",
                                        VERIFIED:
                                            "text-green-400 bg-green-500/20",
                                        REJECTED: "text-red-400 bg-red-500/20",
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {app.rejection_reason && (
                <div className='bg-red-500/10 border border-red-500/20 rounded-xl p-4'>
                    <p className='text-red-400 text-xs mb-1'>
                        Rejection Reason
                    </p>
                    <p className='text-sm'>{app.rejection_reason}</p>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
//  STATUS UPDATE MODAL
// ═══════════════════════════════════════════════════════════
function StatusUpdateModal({app, onClose, onSubmit}) {
    const [status, setStatus] = useState("");
    const [reason, setReason] = useState("");
    const [amount, setAmount] = useState(app.requested_amount || "");
    const [error, setError] = useState("");
    const inputClass =
        "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

    const available =
        {
            SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
            UNDER_REVIEW: ["DOCUMENTS_REQUIRED", "APPROVED", "REJECTED"],
            DOCUMENTS_REQUIRED: ["UNDER_REVIEW", "REJECTED"],
        }[app.status] || [];

    const handleSubmit = () => {
        if (!status) return setError("Select a status");
        if (status === "REJECTED" && !reason.trim())
            return setError("Rejection reason is required");
        if (status === "APPROVED" && (!amount || amount <= 0))
            return setError("Approved amount is required");
        const body = {status};
        if (status === "REJECTED") body.rejectionReason = reason;
        if (status === "APPROVED") body.approvedAmount = Number(amount);
        onSubmit(app.id, body);
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={`Update Application ${app.application_code}`}
        >
            <div className='space-y-4'>
                <div>
                    <label className='block text-sm text-text-secondary mb-1'>
                        Current Status
                    </label>
                    <Badge value={app.status} colors={APP_STATUS_COLORS} />
                </div>
                <div>
                    <label className='block text-sm text-text-secondary mb-1'>
                        New Status
                    </label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className={inputClass}
                    >
                        <option value=''>Select status...</option>
                        {available.map((s) => (
                            <option key={s} value={s}>
                                {s.replace(/_/g, " ")}
                            </option>
                        ))}
                    </select>
                </div>
                {status === "REJECTED" && (
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Rejection Reason
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            className={inputClass}
                            placeholder='Reason for rejection...'
                        />
                    </div>
                )}
                {status === "APPROVED" && (
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Approved Amount
                        </label>
                        <input
                            type='number'
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                )}
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium'
                    >
                        Update Status
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// ═══════════════════════════════════════════════════════════
//  PRODUCTS PANEL
// ═══════════════════════════════════════════════════════════
function ProductsPanel() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [toast, setToast] = useState(null);

    const fetchProducts = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const res = await api.get(
                `/admin/loans/products?page=${page}&limit=20`,
            );
            const d = res.data?.data;
            setProducts(d?.products || []);
            setPagination(d?.pagination || {page: 1, totalPages: 1, total: 0});
        } catch {
            setToast({message: "Failed to load products", type: "error"});
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        const t = setTimeout(fetchProducts, 0);
        return () => clearTimeout(t);
    }, [fetchProducts]);

    return (
        <>
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Product</th>
                                <th className='p-4 font-medium'>Bank</th>
                                <th className='p-4 font-medium'>
                                    Amount Range
                                </th>
                                <th className='p-4 font-medium'>Interest</th>
                                <th className='p-4 font-medium'>Tenure</th>
                                <th className='p-4 font-medium'>Min Score</th>
                                <th className='p-4 font-medium'>
                                    Applications
                                </th>
                                <th className='p-4 font-medium'>Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(3)].map((_, i) => (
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
                            ) : products.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No loan products
                                    </td>
                                </tr>
                            ) : (
                                products.map((p) => (
                                    <tr
                                        key={p.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <p className='font-medium text-sm'>
                                                {p.product_name}
                                            </p>
                                            <p className='text-text-secondary text-xs font-mono'>
                                                {p.product_code}
                                            </p>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.bank_name}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {formatAmount(p.min_amount)} —{" "}
                                            {formatAmount(p.max_amount)}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.interest_rate}% (
                                            {p.interest_type})
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.min_tenure_months}–
                                            {p.max_tenure_months}m
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.min_credit_score}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {p.application_count} (
                                            {p.disbursed_count} disbursed)
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.is_active ? "text-green-400 bg-green-500/20" : "text-gray-400 bg-gray-500/20"}`}
                                            >
                                                {p.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/10'>
                        <span className='text-text-secondary text-sm'>
                            {pagination.total} total
                        </span>
                        <div className='flex gap-2'>
                            <button
                                onClick={() =>
                                    fetchProducts(pagination.page - 1)
                                }
                                disabled={pagination.page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Prev
                            </button>
                            <span className='px-3 py-1.5 text-sm'>
                                {pagination.page}/{pagination.totalPages}
                            </span>
                            <button
                                onClick={() =>
                                    fetchProducts(pagination.page + 1)
                                }
                                disabled={
                                    pagination.page >= pagination.totalPages
                                }
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm disabled:opacity-50'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
