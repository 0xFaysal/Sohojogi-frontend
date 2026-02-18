"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {XIcon} from "@/components/dashboard/shared";

/* ─── Formatters ─────────────────────────────────────────── */
const fmt = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const fmtDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "—";
const fmtDateTime = (d) =>
    d
        ? new Date(d).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
          })
        : "—";

/* ─── Status helpers ─────────────────────────────────────── */
const STATUS_COLORS = {
    ACTIVE: "text-green-400 bg-green-500/20 border-green-500/30",
    SUSPENDED: "text-yellow-400 bg-yellow-500/20 border-yellow-500/30",
    INACTIVE: "text-gray-400 bg-gray-500/20 border-gray-500/30",
    PAID: "text-green-400 bg-green-500/20 border-green-500/30",
    PENDING: "text-yellow-400 bg-yellow-500/20 border-yellow-500/30",
    OVERDUE: "text-orange-400 bg-orange-500/20 border-orange-500/30",
    DEFAULTED: "text-red-400 bg-red-500/20 border-red-500/30",
    SUBMITTED: "text-cyan-400 bg-cyan-500/20 border-cyan-500/30",
    UNDER_REVIEW: "text-blue-400 bg-blue-500/20 border-blue-500/30",
    APPROVED: "text-green-400 bg-green-500/20 border-green-500/30",
    REJECTED: "text-red-400 bg-red-500/20 border-red-500/30",
    CLOSED: "text-gray-400 bg-gray-500/20 border-gray-500/30",
};
const getStatusColor = (s) =>
    STATUS_COLORS[s] || "text-gray-400 bg-gray-500/20 border-gray-500/30";

/* ═══════════════════════════════════════════════════════════
   Reusable UI Components
   ═══════════════════════════════════════════════════════════ */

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
                        className='p-2 hover:bg-white/10 rounded-lg transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>
                <div className='p-6'>{children}</div>
            </div>
        </div>
    );
}

function InfoCard({label, value, icon}) {
    return (
        <div className='bg-background rounded-lg p-3 border border-white/5'>
            <p className='text-xs text-text-secondary mb-1'>
                {icon && <span className='mr-1'>{icon}</span>}
                {label}
            </p>
            <p className='font-medium text-sm truncate'>{value ?? "—"}</p>
        </div>
    );
}

function StatCard({label, value, color = "text-white", icon}) {
    return (
        <div className='bg-surface rounded-xl p-5 border border-white/10 dashboard-card'>
            <div className='flex items-start justify-between'>
                <div>
                    <p className={`text-2xl font-bold ${color}`}>{value}</p>
                    <p className='text-sm text-text-secondary mt-1'>{label}</p>
                </div>
                {icon && <span className='text-2xl opacity-60'>{icon}</span>}
            </div>
        </div>
    );
}

function Alert({type, message, onClose}) {
    if (!message) return null;
    const cls =
        type === "error"
            ? "bg-red-500/20 border-red-500/30 text-red-400"
            : "bg-green-500/20 border-green-500/30 text-green-400";
    return (
        <div
            className={`p-4 rounded-xl border ${cls} mb-6 flex items-center justify-between`}
        >
            <span>{message}</span>
            {onClose && (
                <button
                    onClick={onClose}
                    className='ml-4 hover:opacity-80 text-lg'
                >
                    ✕
                </button>
            )}
        </div>
    );
}

function InputField({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    required,
    disabled,
    helpText,
}) {
    return (
        <div>
            <label className='block text-sm font-medium mb-1.5'>
                {label} {required && <span className='text-red-400'>*</span>}
            </label>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className='w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-text focus:outline-none focus:ring-2 focus:ring-red-500/50 disabled:opacity-50'
            />
            {helpText && (
                <p className='text-xs text-text-secondary mt-1'>{helpText}</p>
            )}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT — Single Bank Management
   ═══════════════════════════════════════════════════════════ */
export function AdminBanksTab() {
    // ─── Core state ────────────────────────────────────────
    const [loading, setLoading] = useState(true);
    const [bank, setBank] = useState(null);
    const [bankDetails, setBankDetails] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    // ─── Sub-tab ───────────────────────────────────────────
    const [subTab, setSubTab] = useState("profile");

    // ─── Modals ────────────────────────────────────────────
    const [showCreate, setShowCreate] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [showSuspend, setShowSuspend] = useState(false);
    const [showDelete, setShowDelete] = useState(false);

    // ─── Create form ───────────────────────────────────────
    const [createForm, setCreateForm] = useState({
        bankName: "",
        bankEmail: "",
        bankPhone: "",
        defaultMinLoan: 3000,
        defaultMaxLoan: 50000,
        defaultInterestRate: 15,
        defaultTenureMonths: 12,
        defaultMinCreditScore: 500,
        autoApproveEnabled: false,
    });
    const [tempPassword, setTempPassword] = useState("");

    // ─── Edit form ─────────────────────────────────────────
    const [editForm, setEditForm] = useState({
        bankName: "",
        bankEmail: "",
        bankPhone: "",
    });

    // ─── Suspend / Delete forms ────────────────────────────
    const [suspendReason, setSuspendReason] = useState("");
    const [deleteReason, setDeleteReason] = useState("");
    const [forceDelete, setForceDelete] = useState(false);

    // ─── Sub-tab data ──────────────────────────────────────
    const [loansData, setLoansData] = useState(null);
    const [commissionData, setCommissionData] = useState(null);
    const [activityData, setActivityData] = useState(null);
    const [loansPage, setLoansPage] = useState(1);
    const [commPage, setCommPage] = useState(1);

    // ─── Auto-clear alerts ─────────────────────────────────
    useEffect(() => {
        if (success) {
            const t = setTimeout(() => setSuccess(""), 5000);
            return () => clearTimeout(t);
        }
    }, [success]);
    useEffect(() => {
        if (error) {
            const t = setTimeout(() => setError(""), 8000);
            return () => clearTimeout(t);
        }
    }, [error]);

    /* ─── Fetch bank (single bank) ─────────────────────────── */
    const fetchBankDetails = async (bankId) => {
        const res = await api.get(`/admin/banks/${bankId}`);
        if (!res.error && res.data?.data) {
            setBankDetails(res.data.data);
        }
    };

    const fetchBank = useCallback(async () => {
        setLoading(true);
        setError("");
        const res = await api.get("/admin/banks");
        if (res.error) {
            if (res.status === 404) {
                setBank(null);
            } else {
                setError(res.error);
            }
        } else {
            const b = res.data?.data?.bank || null;
            setBank(b);
            if (b) {
                await fetchBankDetails(b.id);
            }
        }
        setLoading(false);
    }, []);

    /* ─── Create bank ──────────────────────────────────────── */
    const handleCreate = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError("");
        const body = {
            bankName: createForm.bankName,
            bankEmail: createForm.bankEmail,
            bankPhone: createForm.bankPhone,
            settings: {
                defaultMinLoan: Number(createForm.defaultMinLoan),
                defaultMaxLoan: Number(createForm.defaultMaxLoan),
                defaultInterestRate: Number(createForm.defaultInterestRate),
                defaultTenureMonths: Number(createForm.defaultTenureMonths),
                defaultMinCreditScore: Number(createForm.defaultMinCreditScore),
                autoApproveEnabled: createForm.autoApproveEnabled,
            },
        };
        const res = await api.post("/admin/banks", body);
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        const tp = res.data?.data?.temp_password;
        if (tp) setTempPassword(tp);
        setSuccess(
            "Bank created successfully! Credentials have been sent to the bank email.",
        );
        setShowCreate(false);
        await fetchBank();
    };

    /* ─── Update bank ──────────────────────────────────────── */
    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!bank) return;
        setActionLoading(true);
        setError("");
        const body = {};
        if (editForm.bankName && editForm.bankName !== bank.bank_name)
            body.bankName = editForm.bankName;
        if (editForm.bankEmail && editForm.bankEmail !== bank.bank_email)
            body.bankEmail = editForm.bankEmail;
        if (editForm.bankPhone && editForm.bankPhone !== bank.bank_phone)
            body.bankPhone = editForm.bankPhone;
        if (Object.keys(body).length === 0) {
            setError("No changes to save");
            setActionLoading(false);
            return;
        }
        const res = await api.put(`/admin/banks/${bank.id}`, body);
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        setSuccess("Bank updated successfully");
        setShowEdit(false);
        await fetchBank();
    };

    /* ─── Suspend bank ─────────────────────────────────────── */
    const handleSuspend = async (e) => {
        e.preventDefault();
        if (!bank) return;
        setActionLoading(true);
        setError("");
        const res = await api.post(`/admin/banks/${bank.id}/suspend`, {
            reason: suspendReason,
            notifyBank: true,
        });
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        setSuccess("Bank suspended. All active sessions invalidated.");
        setShowSuspend(false);
        setSuspendReason("");
        await fetchBank();
    };

    /* ─── Activate bank ────────────────────────────────────── */
    const handleActivate = async () => {
        if (!bank) return;
        setActionLoading(true);
        setError("");
        const res = await api.post(`/admin/banks/${bank.id}/activate`, {
            notifyBank: true,
        });
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        setSuccess("Bank activated successfully");
        await fetchBank();
    };

    /* ─── Delete bank ──────────────────────────────────────── */
    const handleDelete = async (e) => {
        e.preventDefault();
        if (!bank) return;
        setActionLoading(true);
        setError("");
        const res = await api.request(`/admin/banks/${bank.id}`, {
            method: "DELETE",
            body: {reason: deleteReason, forceDelete},
        });
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        setSuccess("Bank deleted successfully");
        setShowDelete(false);
        setDeleteReason("");
        setForceDelete(false);
        setBank(null);
        setBankDetails(null);
    };

    /* ─── Force logout ─────────────────────────────────────── */
    const handleForceLogout = async () => {
        if (!bank) return;
        if (!window.confirm("Force logout bank from all sessions?")) return;
        setActionLoading(true);
        const res = await api.post(`/admin/banks/${bank.id}/force-logout`);
        setActionLoading(false);
        if (res.error) {
            setError(res.error);
            return;
        }
        setSuccess(res.data?.data?.message || "Bank force logged out");
    };

    /* ─── Fetch loans ──────────────────────────────────────── */
    const fetchLoans = useCallback(
        async (page = 1) => {
            if (!bank) return;
            const res = await api.get(
                `/admin/banks/${bank.id}/loans?page=${page}&limit=10`,
            );
            if (!res.error && res.data?.data) {
                setLoansData(res.data.data);
                setLoansPage(page);
            }
        },
        [bank],
    );

    /* ─── Fetch commission ─────────────────────────────────── */
    const fetchCommission = useCallback(
        async (page = 1) => {
            if (!bank) return;
            const res = await api.get(
                `/admin/banks/${bank.id}/commission?page=${page}&limit=10`,
            );
            if (!res.error && res.data?.data) {
                setCommissionData(res.data.data);
                setCommPage(page);
            }
        },
        [bank],
    );

    /* ─── Fetch activity ───────────────────────────────────── */
    const fetchActivity = useCallback(async () => {
        if (!bank) return;
        const res = await api.get(`/admin/banks/${bank.id}/activity`);
        if (!res.error && res.data?.data) {
            setActivityData(res.data.data);
        }
    }, [bank]);

    /* ─── Load sub-tab data on switch ──────────────────────── */
    useEffect(() => {
        if (!bank) return;
        (async () => {
            if (subTab === "loans" && !loansData) await fetchLoans();
            if (subTab === "commission" && !commissionData)
                await fetchCommission();
            if (subTab === "activity" && !activityData) await fetchActivity();
        })();
    }, [
        subTab,
        bank,
        loansData,
        commissionData,
        activityData,
        fetchLoans,
        fetchCommission,
        fetchActivity,
    ]);

    /* ─── Init ─────────────────────────────────────────────── */
    useEffect(() => {
        (async () => {
            await fetchBank();
        })();
    }, [fetchBank]);

    // ════════════════════════════════════════════════════════
    //  RENDER
    // ════════════════════════════════════════════════════════

    /* ─── Loading ──────────────────────────────────────────── */
    if (loading) {
        return (
            <div className='flex items-center justify-center py-20'>
                <div className='animate-spin w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full' />
                <span className='ml-3 text-text-secondary'>
                    Loading bank data…
                </span>
            </div>
        );
    }

    /* ─── No Bank — Create Bank ────────────────────────────── */
    if (!bank) {
        return (
            <div>
                <Alert
                    type='error'
                    message={error}
                    onClose={() => setError("")}
                />
                <Alert
                    type='success'
                    message={success}
                    onClose={() => setSuccess("")}
                />

                {/* Temp password after creation */}
                {tempPassword && (
                    <div className='mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl'>
                        <p className='font-semibold text-blue-400 mb-2'>
                            🔐 Bank Temporary Password
                        </p>
                        <p className='text-sm text-text-secondary mb-2'>
                            Save this password — it won&apos;t be shown again:
                        </p>
                        <code className='block p-3 bg-background rounded-lg font-mono text-lg text-white select-all'>
                            {tempPassword}
                        </code>
                    </div>
                )}

                {/* Empty state */}
                <div className='text-center py-16'>
                    <div className='w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center text-5xl mx-auto mb-6'>
                        🏦
                    </div>
                    <h2 className='text-2xl font-bold mb-3'>No Bank Account</h2>
                    <p className='text-text-secondary max-w-md mx-auto mb-8'>
                        The platform doesn&apos;t have a bank partner yet.
                        Create a bank account to enable loan services for your
                        users.
                    </p>
                    <button
                        onClick={() => setShowCreate(true)}
                        className='px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-red-500/25 transition-all'
                    >
                        + Create Bank Account
                    </button>
                </div>

                {/* Create Bank Modal */}
                <Modal
                    open={showCreate}
                    onClose={() => setShowCreate(false)}
                    title='Create Bank Account'
                    wide
                >
                    <form onSubmit={handleCreate} className='space-y-6'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                            <InputField
                                label='Bank Name'
                                value={createForm.bankName}
                                onChange={(v) =>
                                    setCreateForm({
                                        ...createForm,
                                        bankName: v,
                                    })
                                }
                                placeholder='e.g. Sohojogi Microfinance'
                                required
                            />
                            <InputField
                                label='Bank Email'
                                type='email'
                                value={createForm.bankEmail}
                                onChange={(v) =>
                                    setCreateForm({
                                        ...createForm,
                                        bankEmail: v,
                                    })
                                }
                                placeholder='bank@example.com'
                                required
                            />
                            <InputField
                                label='Bank Phone'
                                value={createForm.bankPhone}
                                onChange={(v) =>
                                    setCreateForm({
                                        ...createForm,
                                        bankPhone: v,
                                    })
                                }
                                placeholder='+8801XXXXXXXXX'
                                required
                                helpText='Bangladesh format: +880 or 01…'
                            />
                        </div>

                        <div className='border-t border-white/10 pt-4'>
                            <h3 className='font-semibold mb-3'>
                                Loan Settings (Defaults)
                            </h3>
                            <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                                <InputField
                                    label='Min Loan Amount'
                                    type='number'
                                    value={createForm.defaultMinLoan}
                                    onChange={(v) =>
                                        setCreateForm({
                                            ...createForm,
                                            defaultMinLoan: v,
                                        })
                                    }
                                />
                                <InputField
                                    label='Max Loan Amount'
                                    type='number'
                                    value={createForm.defaultMaxLoan}
                                    onChange={(v) =>
                                        setCreateForm({
                                            ...createForm,
                                            defaultMaxLoan: v,
                                        })
                                    }
                                />
                                <InputField
                                    label='Interest Rate (%)'
                                    type='number'
                                    value={createForm.defaultInterestRate}
                                    onChange={(v) =>
                                        setCreateForm({
                                            ...createForm,
                                            defaultInterestRate: v,
                                        })
                                    }
                                />
                                <InputField
                                    label='Tenure (months)'
                                    type='number'
                                    value={createForm.defaultTenureMonths}
                                    onChange={(v) =>
                                        setCreateForm({
                                            ...createForm,
                                            defaultTenureMonths: v,
                                        })
                                    }
                                />
                                <InputField
                                    label='Min Credit Score'
                                    type='number'
                                    value={createForm.defaultMinCreditScore}
                                    onChange={(v) =>
                                        setCreateForm({
                                            ...createForm,
                                            defaultMinCreditScore: v,
                                        })
                                    }
                                />
                                <div className='flex items-center gap-3 pt-6'>
                                    <input
                                        type='checkbox'
                                        checked={createForm.autoApproveEnabled}
                                        onChange={(e) =>
                                            setCreateForm({
                                                ...createForm,
                                                autoApproveEnabled:
                                                    e.target.checked,
                                            })
                                        }
                                        className='w-4 h-4 rounded accent-red-500'
                                    />
                                    <label className='text-sm'>
                                        Auto-approve Loans
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className='flex justify-end gap-3 pt-2'>
                            <button
                                type='button'
                                onClick={() => setShowCreate(false)}
                                className='px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                type='submit'
                                disabled={actionLoading}
                                className='px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-medium hover:shadow-lg disabled:opacity-50'
                            >
                                {actionLoading ? "Creating…" : "Create Bank"}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        );
    }

    /* ─── Bank Dashboard ───────────────────────────────────── */
    const details = bankDetails;
    const stats = details?.statistics;
    const settings = details?.settings;
    const loanProducts = details?.loan_products || [];

    const SUB_TABS = [
        {id: "profile", label: "Profile", icon: "👤"},
        {id: "loans", label: "Loans", icon: "💰"},
        {id: "commission", label: "Commission", icon: "💵"},
        {id: "activity", label: "Activity", icon: "📋"},
    ];

    return (
        <div>
            <Alert type='error' message={error} onClose={() => setError("")} />
            <Alert
                type='success'
                message={success}
                onClose={() => setSuccess("")}
            />

            {/* Temp password display */}
            {tempPassword && (
                <div className='mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl'>
                    <p className='font-semibold text-blue-400 mb-2'>
                        🔐 Bank Temporary Password
                    </p>
                    <p className='text-sm text-text-secondary mb-2'>
                        Save this password — it won&apos;t be shown again:
                    </p>
                    <code className='block p-3 bg-background rounded-lg font-mono text-lg text-white select-all'>
                        {tempPassword}
                    </code>
                </div>
            )}

            {/* ── Bank Header ─────────────────────────────────── */}
            <div className='bg-surface rounded-2xl border border-white/10 p-6 mb-6'>
                <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
                    <div className='flex items-center gap-4'>
                        <div className='w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center text-3xl overflow-hidden'>
                            {bank.bank_logo ? (
                                <img
                                    src={bank.bank_logo}
                                    alt=''
                                    className='w-full h-full object-cover rounded-2xl'
                                />
                            ) : (
                                "🏦"
                            )}
                        </div>
                        <div>
                            <h2 className='text-xl font-bold flex items-center gap-2'>
                                {bank.bank_name}
                                <span
                                    className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(bank.status)}`}
                                >
                                    {bank.status}
                                </span>
                            </h2>
                            <p className='text-text-secondary text-sm'>
                                {bank.bank_email}
                            </p>
                            <p className='text-text-secondary text-xs mt-0.5'>
                                {bank.bank_phone}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className='flex flex-wrap gap-2'>
                        <button
                            onClick={() => {
                                setEditForm({
                                    bankName: bank.bank_name,
                                    bankEmail: bank.bank_email,
                                    bankPhone: bank.bank_phone,
                                });
                                setShowEdit(true);
                            }}
                            className='px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-sm transition-colors flex items-center gap-1.5'
                        >
                            ✏️ Edit
                        </button>
                        {bank.status === "ACTIVE" ? (
                            <button
                                onClick={() => setShowSuspend(true)}
                                className='px-4 py-2 rounded-xl border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10 text-sm transition-colors flex items-center gap-1.5'
                            >
                                ⏸️ Suspend
                            </button>
                        ) : bank.status === "SUSPENDED" ? (
                            <button
                                onClick={handleActivate}
                                disabled={actionLoading}
                                className='px-4 py-2 rounded-xl border border-green-500/30 text-green-400 hover:bg-green-500/10 text-sm transition-colors flex items-center gap-1.5 disabled:opacity-50'
                            >
                                ▶️ Activate
                            </button>
                        ) : null}
                        <button
                            onClick={handleForceLogout}
                            disabled={actionLoading}
                            className='px-4 py-2 rounded-xl border border-orange-500/30 text-orange-400 hover:bg-orange-500/10 text-sm transition-colors flex items-center gap-1.5 disabled:opacity-50'
                        >
                            🔒 Force Logout
                        </button>
                        <button
                            onClick={() => setShowDelete(true)}
                            className='px-4 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm transition-colors flex items-center gap-1.5'
                        >
                            🗑️ Delete
                        </button>
                        <button
                            onClick={fetchBank}
                            disabled={loading}
                            className='px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-sm transition-colors'
                        >
                            🔄
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Stats Row ───────────────────────────────────── */}
            {stats && (
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-6'>
                    <StatCard
                        label='Active Loans'
                        value={stats.active_loans || 0}
                        color='text-green-400'
                        icon='📊'
                    />
                    <StatCard
                        label='Total Disbursed'
                        value={fmt(stats.total_disbursed)}
                        color='text-blue-400'
                        icon='💸'
                    />
                    <StatCard
                        label='Outstanding'
                        value={fmt(stats.total_outstanding)}
                        color='text-yellow-400'
                        icon='⏳'
                    />
                    <StatCard
                        label='Total Commission'
                        value={fmt(stats.total_commission)}
                        color='text-cyan-400'
                        icon='💵'
                    />
                </div>
            )}

            {/* ── Sub-tabs ────────────────────────────────────── */}
            <div className='flex gap-2 mb-6 overflow-x-auto pb-1'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setSubTab(t.id)}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                            subTab === t.id
                                ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border border-red-500/30"
                                : "text-text-secondary hover:bg-white/5 border border-transparent"
                        }`}
                    >
                        <span>{t.icon}</span> {t.label}
                    </button>
                ))}
            </div>

            {/* ══════════════════════════════════════════════════
                PROFILE TAB
               ══════════════════════════════════════════════════ */}
            {subTab === "profile" && (
                <div className='space-y-6'>
                    {/* Bank Information */}
                    <div className='bg-surface rounded-xl border border-white/10 p-6'>
                        <h3 className='font-semibold mb-4'>Bank Information</h3>
                        <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
                            <InfoCard
                                label='Bank Name'
                                value={bank.bank_name}
                                icon='🏦'
                            />
                            <InfoCard
                                label='Email'
                                value={bank.bank_email}
                                icon='📧'
                            />
                            <InfoCard
                                label='Phone'
                                value={bank.bank_phone}
                                icon='📱'
                            />
                            <InfoCard
                                label='Email Verified'
                                value={bank.email_verified ? "Yes ✅" : "No ❌"}
                            />
                            <InfoCard
                                label='Last Login'
                                value={fmtDateTime(bank.last_login)}
                                icon='🕐'
                            />
                            <InfoCard
                                label='Created'
                                value={fmtDate(bank.created_at)}
                                icon='📅'
                            />
                        </div>
                    </div>

                    {/* Statistics */}
                    {stats && (
                        <div className='bg-surface rounded-xl border border-white/10 p-6'>
                            <h3 className='font-semibold mb-4'>Statistics</h3>
                            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                                <InfoCard
                                    label='Total Loans'
                                    value={stats.total_loans}
                                />
                                <InfoCard
                                    label='Active Loans'
                                    value={stats.active_loans}
                                />
                                <InfoCard
                                    label='Completed Loans'
                                    value={stats.completed_loans}
                                />
                                <InfoCard
                                    label='Defaulted Loans'
                                    value={stats.defaulted_loans}
                                />
                                <InfoCard
                                    label='Total Disbursed'
                                    value={fmt(stats.total_disbursed)}
                                />
                                <InfoCard
                                    label='Outstanding'
                                    value={fmt(stats.total_outstanding)}
                                />
                                <InfoCard
                                    label='Total Collected'
                                    value={fmt(stats.total_collected)}
                                />
                                <InfoCard
                                    label='Pending Applications'
                                    value={stats.pending_applications}
                                />
                                <InfoCard
                                    label='Active Sessions'
                                    value={stats.active_sessions}
                                />
                            </div>
                        </div>
                    )}

                    {/* Bank Settings */}
                    {settings && (
                        <div className='bg-surface rounded-xl border border-white/10 p-6'>
                            <h3 className='font-semibold mb-4'>
                                Loan Settings
                            </h3>
                            <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
                                <InfoCard
                                    label='Min Loan Amount'
                                    value={fmt(settings.default_min_loan)}
                                    icon='💰'
                                />
                                <InfoCard
                                    label='Max Loan Amount'
                                    value={fmt(settings.default_max_loan)}
                                    icon='💰'
                                />
                                <InfoCard
                                    label='Interest Rate'
                                    value={`${settings.default_interest_rate}%`}
                                    icon='📈'
                                />
                                <InfoCard
                                    label='Tenure (months)'
                                    value={settings.default_tenure_months}
                                    icon='📆'
                                />
                                <InfoCard
                                    label='Min Credit Score'
                                    value={settings.default_min_credit_score}
                                    icon='⭐'
                                />
                                <InfoCard
                                    label='Auto-approve'
                                    value={
                                        settings.auto_approve_enabled
                                            ? "Enabled ✅"
                                            : "Disabled ❌"
                                    }
                                />
                                {settings.auto_approve_max_amount && (
                                    <InfoCard
                                        label='Auto-approve Max'
                                        value={fmt(
                                            settings.auto_approve_max_amount,
                                        )}
                                    />
                                )}
                                {settings.auto_approve_min_score && (
                                    <InfoCard
                                        label='Auto-approve Min Score'
                                        value={settings.auto_approve_min_score}
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {/* Loan Products */}
                    {loanProducts.length > 0 && (
                        <div className='bg-surface rounded-xl border border-white/10 p-6'>
                            <h3 className='font-semibold mb-4'>
                                Loan Products ({loanProducts.length})
                            </h3>
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                    <thead>
                                        <tr className='text-left text-text-secondary border-b border-white/10'>
                                            <th className='pb-3 pr-4'>
                                                Product
                                            </th>
                                            <th className='pb-3 pr-4'>Code</th>
                                            <th className='pb-3 pr-4'>
                                                Amount Range
                                            </th>
                                            <th className='pb-3 pr-4'>
                                                Interest
                                            </th>
                                            <th className='pb-3 pr-4'>
                                                Tenure
                                            </th>
                                            <th className='pb-3 pr-4'>
                                                Min Score
                                            </th>
                                            <th className='pb-3'>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loanProducts.map((lp) => (
                                            <tr
                                                key={lp.id}
                                                className='border-b border-white/5 hover:bg-white/5'
                                            >
                                                <td className='py-3 pr-4 font-medium'>
                                                    {lp.product_name}
                                                </td>
                                                <td className='py-3 pr-4 text-text-secondary'>
                                                    {lp.product_code}
                                                </td>
                                                <td className='py-3 pr-4'>
                                                    {fmt(lp.min_amount)} –{" "}
                                                    {fmt(lp.max_amount)}
                                                </td>
                                                <td className='py-3 pr-4'>
                                                    {lp.interest_rate}% (
                                                    {lp.interest_type})
                                                </td>
                                                <td className='py-3 pr-4'>
                                                    {lp.min_tenure_months}–
                                                    {lp.max_tenure_months} mo
                                                </td>
                                                <td className='py-3 pr-4'>
                                                    {lp.min_credit_score}
                                                </td>
                                                <td className='py-3'>
                                                    <span
                                                        className={`text-xs px-2 py-0.5 rounded-full ${lp.is_active ? "text-green-400 bg-green-500/20" : "text-gray-400 bg-gray-500/20"}`}
                                                    >
                                                        {lp.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════
                LOANS TAB
               ══════════════════════════════════════════════════ */}
            {subTab === "loans" && (
                <div className='bg-surface rounded-xl border border-white/10 p-6'>
                    <div className='flex items-center justify-between mb-4'>
                        <h3 className='font-semibold'>Loan Portfolio</h3>
                        <button
                            onClick={() => fetchLoans(loansPage)}
                            className='text-sm text-text-secondary hover:text-text'
                        >
                            🔄 Refresh
                        </button>
                    </div>

                    {/* Summary */}
                    {loansData?.summary && (
                        <div className='grid grid-cols-2 md:grid-cols-5 gap-3 mb-6'>
                            <InfoCard
                                label='Total Loans'
                                value={loansData.summary.total_loans}
                            />
                            <InfoCard
                                label='Active'
                                value={loansData.summary.active_loans}
                            />
                            <InfoCard
                                label='Completed'
                                value={loansData.summary.completed_loans}
                            />
                            <InfoCard
                                label='Overdue'
                                value={loansData.summary.overdue_loans}
                            />
                            <InfoCard
                                label='Defaulted'
                                value={loansData.summary.defaulted_loans}
                            />
                        </div>
                    )}

                    {/* Loans Table */}
                    {loansData?.loans?.length > 0 ? (
                        <>
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                    <thead>
                                        <tr className='text-left text-text-secondary border-b border-white/10'>
                                            <th className='pb-3 pr-3'>
                                                Loan Code
                                            </th>
                                            <th className='pb-3 pr-3'>User</th>
                                            <th className='pb-3 pr-3'>Shop</th>
                                            <th className='pb-3 pr-3'>
                                                Amount
                                            </th>
                                            <th className='pb-3 pr-3'>
                                                Outstanding
                                            </th>
                                            <th className='pb-3 pr-3'>Rate</th>
                                            <th className='pb-3 pr-3'>EMIs</th>
                                            <th className='pb-3'>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loansData.loans.map((loan) => (
                                            <tr
                                                key={loan.id}
                                                className='border-b border-white/5 hover:bg-white/5'
                                            >
                                                <td className='py-3 pr-3 font-mono text-xs'>
                                                    {loan.loan_code}
                                                </td>
                                                <td className='py-3 pr-3'>
                                                    {loan.user_name}
                                                </td>
                                                <td className='py-3 pr-3 text-text-secondary'>
                                                    {loan.shop_name}
                                                </td>
                                                <td className='py-3 pr-3'>
                                                    {fmt(loan.principal_amount)}
                                                </td>
                                                <td className='py-3 pr-3 text-yellow-400'>
                                                    {fmt(
                                                        loan.outstanding_amount,
                                                    )}
                                                </td>
                                                <td className='py-3 pr-3'>
                                                    {loan.interest_rate}%
                                                </td>
                                                <td className='py-3 pr-3'>
                                                    {loan.paid_emis}/
                                                    {loan.total_emis}
                                                </td>
                                                <td className='py-3'>
                                                    <span
                                                        className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(loan.status)}`}
                                                    >
                                                        {loan.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {loansData?.pagination &&
                                loansData.pagination.total_pages > 1 && (
                                    <div className='flex items-center justify-between mt-4 pt-4 border-t border-white/10'>
                                        <span className='text-sm text-text-secondary'>
                                            Page{" "}
                                            {loansData.pagination.current_page}{" "}
                                            of{" "}
                                            {loansData.pagination.total_pages} (
                                            {loansData.pagination.total} total)
                                        </span>
                                        <div className='flex gap-2'>
                                            <button
                                                disabled={loansPage <= 1}
                                                onClick={() =>
                                                    fetchLoans(loansPage - 1)
                                                }
                                                className='px-3 py-1.5 rounded-lg border border-white/10 text-sm hover:bg-white/5 disabled:opacity-30'
                                            >
                                                ← Prev
                                            </button>
                                            <button
                                                disabled={
                                                    loansPage >=
                                                    loansData.pagination
                                                        .total_pages
                                                }
                                                onClick={() =>
                                                    fetchLoans(loansPage + 1)
                                                }
                                                className='px-3 py-1.5 rounded-lg border border-white/10 text-sm hover:bg-white/5 disabled:opacity-30'
                                            >
                                                Next →
                                            </button>
                                        </div>
                                    </div>
                                )}
                        </>
                    ) : (
                        <p className='text-text-secondary text-center py-8'>
                            No loans found
                        </p>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════
                COMMISSION TAB
               ══════════════════════════════════════════════════ */}
            {subTab === "commission" && (
                <div className='bg-surface rounded-xl border border-white/10 p-6'>
                    <div className='flex items-center justify-between mb-4'>
                        <h3 className='font-semibold'>Commission Details</h3>
                        <button
                            onClick={() => fetchCommission(commPage)}
                            className='text-sm text-text-secondary hover:text-text'
                        >
                            🔄 Refresh
                        </button>
                    </div>

                    {/* Summary */}
                    {commissionData?.summary && (
                        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
                            <InfoCard
                                label='Total Commissions'
                                value={commissionData.summary.total_commissions}
                            />
                            <InfoCard
                                label='Total Amount'
                                value={fmt(commissionData.summary.total_amount)}
                            />
                            <InfoCard
                                label='Paid'
                                value={fmt(commissionData.summary.paid_amount)}
                            />
                            <InfoCard
                                label='Pending'
                                value={fmt(
                                    commissionData.summary.pending_amount,
                                )}
                            />
                        </div>
                    )}

                    {/* Commission Table */}
                    {commissionData?.commissions?.length > 0 ? (
                        <>
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                    <thead>
                                        <tr className='text-left text-text-secondary border-b border-white/10'>
                                            <th className='pb-3 pr-3'>
                                                Loan Code
                                            </th>
                                            <th className='pb-3 pr-3'>User</th>
                                            <th className='pb-3 pr-3'>Shop</th>
                                            <th className='pb-3 pr-3'>
                                                Loan Principal
                                            </th>
                                            <th className='pb-3 pr-3'>
                                                Commission
                                            </th>
                                            <th className='pb-3 pr-3'>Rate</th>
                                            <th className='pb-3'>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {commissionData.commissions.map(
                                            (c, i) => (
                                                <tr
                                                    key={c.id || i}
                                                    className='border-b border-white/5 hover:bg-white/5'
                                                >
                                                    <td className='py-3 pr-3 font-mono text-xs'>
                                                        {c.loan_code}
                                                    </td>
                                                    <td className='py-3 pr-3'>
                                                        {c.user_name}
                                                    </td>
                                                    <td className='py-3 pr-3 text-text-secondary'>
                                                        {c.shop_name}
                                                    </td>
                                                    <td className='py-3 pr-3'>
                                                        {fmt(c.loan_principal)}
                                                    </td>
                                                    <td className='py-3 pr-3 text-cyan-400'>
                                                        {fmt(
                                                            c.commission_amount,
                                                        )}
                                                    </td>
                                                    <td className='py-3 pr-3'>
                                                        {c.commission_rate}%
                                                    </td>
                                                    <td className='py-3'>
                                                        <span
                                                            className={`text-xs px-2 py-0.5 rounded-full ${c.status === "PAID" ? "text-green-400 bg-green-500/20" : "text-yellow-400 bg-yellow-500/20"}`}
                                                        >
                                                            {c.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {commissionData?.pagination &&
                                commissionData.pagination.total_pages > 1 && (
                                    <div className='flex items-center justify-between mt-4 pt-4 border-t border-white/10'>
                                        <span className='text-sm text-text-secondary'>
                                            Page{" "}
                                            {
                                                commissionData.pagination
                                                    .current_page
                                            }{" "}
                                            of{" "}
                                            {
                                                commissionData.pagination
                                                    .total_pages
                                            }
                                        </span>
                                        <div className='flex gap-2'>
                                            <button
                                                disabled={commPage <= 1}
                                                onClick={() =>
                                                    fetchCommission(
                                                        commPage - 1,
                                                    )
                                                }
                                                className='px-3 py-1.5 rounded-lg border border-white/10 text-sm hover:bg-white/5 disabled:opacity-30'
                                            >
                                                ← Prev
                                            </button>
                                            <button
                                                disabled={
                                                    commPage >=
                                                    commissionData.pagination
                                                        .total_pages
                                                }
                                                onClick={() =>
                                                    fetchCommission(
                                                        commPage + 1,
                                                    )
                                                }
                                                className='px-3 py-1.5 rounded-lg border border-white/10 text-sm hover:bg-white/5 disabled:opacity-30'
                                            >
                                                Next →
                                            </button>
                                        </div>
                                    </div>
                                )}
                        </>
                    ) : (
                        <p className='text-text-secondary text-center py-8'>
                            No commission data found
                        </p>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════
                ACTIVITY TAB
               ══════════════════════════════════════════════════ */}
            {subTab === "activity" && (
                <div className='space-y-6'>
                    <div className='flex items-center justify-between'>
                        <h3 className='font-semibold'>Bank Activity</h3>
                        <button
                            onClick={fetchActivity}
                            className='text-sm text-text-secondary hover:text-text'
                        >
                            🔄 Refresh
                        </button>
                    </div>

                    {/* Session History */}
                    <div className='bg-surface rounded-xl border border-white/10 p-6'>
                        <h4 className='font-medium mb-3 text-sm text-text-secondary uppercase tracking-wider'>
                            Session History
                        </h4>
                        {activityData?.session_history?.length > 0 ? (
                            <div className='space-y-2'>
                                {activityData.session_history.map((s) => (
                                    <div
                                        key={s.id}
                                        className='flex items-center justify-between p-3 bg-background rounded-lg border border-white/5'
                                    >
                                        <div>
                                            <p className='text-sm font-medium'>
                                                {s.device_info ||
                                                    "Unknown Device"}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                IP: {s.ip_address || "—"}
                                            </p>
                                        </div>
                                        <div className='text-right'>
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full ${s.is_active ? "text-green-400 bg-green-500/20" : "text-gray-400 bg-gray-500/20"}`}
                                            >
                                                {s.is_active
                                                    ? "Active"
                                                    : "Expired"}
                                            </span>
                                            <p className='text-xs text-text-secondary mt-1'>
                                                {fmtDateTime(s.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className='text-text-secondary text-sm'>
                                No sessions recorded
                            </p>
                        )}
                    </div>

                    {/* Admin Actions */}
                    <div className='bg-surface rounded-xl border border-white/10 p-6'>
                        <h4 className='font-medium mb-3 text-sm text-text-secondary uppercase tracking-wider'>
                            Admin Actions
                        </h4>
                        {activityData?.admin_actions?.length > 0 ? (
                            <div className='space-y-2'>
                                {activityData.admin_actions.map((a, i) => (
                                    <div
                                        key={i}
                                        className='flex items-center justify-between p-3 bg-background rounded-lg border border-white/5'
                                    >
                                        <div>
                                            <p className='text-sm font-medium'>
                                                {a.action_type}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {a.description}
                                            </p>
                                        </div>
                                        <div className='text-right'>
                                            <p className='text-xs text-text-secondary'>
                                                {a.admin_name} ({a.admin_role})
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {fmtDateTime(a.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className='text-text-secondary text-sm'>
                                No admin actions recorded
                            </p>
                        )}
                    </div>

                    {/* Loan Application Activities */}
                    <div className='bg-surface rounded-xl border border-white/10 p-6'>
                        <h4 className='font-medium mb-3 text-sm text-text-secondary uppercase tracking-wider'>
                            Recent Loan Applications
                        </h4>
                        {activityData?.loan_activities?.length > 0 ? (
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                    <thead>
                                        <tr className='text-left text-text-secondary border-b border-white/10'>
                                            <th className='pb-2 pr-3'>Code</th>
                                            <th className='pb-2 pr-3'>User</th>
                                            <th className='pb-2 pr-3'>
                                                Product
                                            </th>
                                            <th className='pb-2 pr-3'>
                                                Requested
                                            </th>
                                            <th className='pb-2 pr-3'>
                                                Approved
                                            </th>
                                            <th className='pb-2'>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activityData.loan_activities.map(
                                            (la) => (
                                                <tr
                                                    key={la.id}
                                                    className='border-b border-white/5'
                                                >
                                                    <td className='py-2 pr-3 font-mono text-xs'>
                                                        {la.application_code}
                                                    </td>
                                                    <td className='py-2 pr-3'>
                                                        {la.user_name}
                                                    </td>
                                                    <td className='py-2 pr-3 text-text-secondary'>
                                                        {la.product_name || "—"}
                                                    </td>
                                                    <td className='py-2 pr-3'>
                                                        {fmt(
                                                            la.requested_amount,
                                                        )}
                                                    </td>
                                                    <td className='py-2 pr-3'>
                                                        {la.approved_amount
                                                            ? fmt(
                                                                  la.approved_amount,
                                                              )
                                                            : "—"}
                                                    </td>
                                                    <td className='py-2'>
                                                        <span
                                                            className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(la.status)}`}
                                                        >
                                                            {la.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className='text-text-secondary text-sm'>
                                No loan applications yet
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════════
                MODALS
               ══════════════════════════════════════════════════ */}

            {/* Edit Bank Modal */}
            <Modal
                open={showEdit}
                onClose={() => setShowEdit(false)}
                title='Edit Bank Details'
            >
                <form onSubmit={handleUpdate} className='space-y-4'>
                    <InputField
                        label='Bank Name'
                        value={editForm.bankName}
                        onChange={(v) =>
                            setEditForm({...editForm, bankName: v})
                        }
                        required
                    />
                    <InputField
                        label='Bank Email'
                        type='email'
                        value={editForm.bankEmail}
                        onChange={(v) =>
                            setEditForm({...editForm, bankEmail: v})
                        }
                        required
                    />
                    <InputField
                        label='Bank Phone'
                        value={editForm.bankPhone}
                        onChange={(v) =>
                            setEditForm({...editForm, bankPhone: v})
                        }
                        required
                        helpText='Bangladesh format: +880 or 01…'
                    />
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            type='button'
                            onClick={() => setShowEdit(false)}
                            className='px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            type='submit'
                            disabled={actionLoading}
                            className='px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-medium disabled:opacity-50'
                        >
                            {actionLoading ? "Saving…" : "Save Changes"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Suspend Bank Modal */}
            <Modal
                open={showSuspend}
                onClose={() => setShowSuspend(false)}
                title='Suspend Bank'
            >
                <form onSubmit={handleSuspend} className='space-y-4'>
                    <p className='text-text-secondary text-sm'>
                        This will suspend the bank and invalidate all active
                        sessions. The bank will not be able to log in.
                    </p>
                    <div>
                        <label className='block text-sm font-medium mb-1.5'>
                            Reason <span className='text-red-400'>*</span>
                        </label>
                        <textarea
                            value={suspendReason}
                            onChange={(e) => setSuspendReason(e.target.value)}
                            placeholder='Why is the bank being suspended?'
                            required
                            rows={3}
                            className='w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-text resize-none focus:outline-none focus:ring-2 focus:ring-red-500/50'
                        />
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            type='button'
                            onClick={() => setShowSuspend(false)}
                            className='px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            type='submit'
                            disabled={actionLoading || !suspendReason.trim()}
                            className='px-5 py-2.5 rounded-xl bg-yellow-500 text-black font-medium disabled:opacity-50'
                        >
                            {actionLoading ? "Suspending…" : "Suspend Bank"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Bank Modal */}
            <Modal
                open={showDelete}
                onClose={() => setShowDelete(false)}
                title='Delete Bank'
            >
                <form onSubmit={handleDelete} className='space-y-4'>
                    <div className='p-4 bg-red-500/10 border border-red-500/30 rounded-xl'>
                        <p className='text-red-400 font-medium'>
                            ⚠️ This action cannot be undone
                        </p>
                        <p className='text-sm text-text-secondary mt-1'>
                            The bank will be deactivated, all sessions
                            invalidated, and loan products disabled.
                        </p>
                    </div>
                    <div>
                        <label className='block text-sm font-medium mb-1.5'>
                            Reason <span className='text-red-400'>*</span>
                        </label>
                        <textarea
                            value={deleteReason}
                            onChange={(e) => setDeleteReason(e.target.value)}
                            placeholder='Why is the bank being deleted?'
                            required
                            rows={3}
                            className='w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-text resize-none focus:outline-none focus:ring-2 focus:ring-red-500/50'
                        />
                    </div>
                    <div className='flex items-center gap-2'>
                        <input
                            type='checkbox'
                            checked={forceDelete}
                            onChange={(e) => setForceDelete(e.target.checked)}
                            className='w-4 h-4 accent-red-500'
                        />
                        <label className='text-sm text-text-secondary'>
                            Force delete (even with active loans)
                        </label>
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            type='button'
                            onClick={() => setShowDelete(false)}
                            className='px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            type='submit'
                            disabled={actionLoading || !deleteReason.trim()}
                            className='px-5 py-2.5 rounded-xl bg-red-500 text-white font-medium disabled:opacity-50'
                        >
                            {actionLoading ? "Deleting…" : "Delete Bank"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
