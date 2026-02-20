"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

// ── Score Tier Colors ────────────────────────────────────
const TIER_COLORS = {
    EXCELLENT: "text-emerald-400 bg-emerald-500/20",
    VERY_GOOD: "text-green-400 bg-green-500/20",
    GOOD: "text-blue-400 bg-blue-500/20",
    FAIR: "text-yellow-400 bg-yellow-500/20",
    POOR: "text-orange-400 bg-orange-500/20",
    VERY_POOR: "text-red-400 bg-red-500/20",
};
const DISPUTE_STATUS_COLORS = {
    PENDING: "text-yellow-400 bg-yellow-500/20",
    RESOLVED: "text-green-400 bg-green-500/20",
    REJECTED: "text-red-400 bg-red-500/20",
};
const TRIGGER_COLORS = {
    PAYMENT: "text-green-400 bg-green-500/20",
    NEW_DUE: "text-blue-400 bg-blue-500/20",
    OVERDUE: "text-orange-400 bg-orange-500/20",
    DEFAULT: "text-red-400 bg-red-500/20",
    ACCOUNT_AGE: "text-purple-400 bg-purple-500/20",
    MANUAL: "text-yellow-400 bg-yellow-500/20",
    SYSTEM: "text-gray-400 bg-gray-500/20",
};

// ── Helpers ──────────────────────────────────────────────
const Badge = ({value, colors}) => (
    <span
        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[value] || "text-gray-400 bg-gray-500/20"}`}
    >
        {value?.replace(/_/g, " ")}
    </span>
);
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
const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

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

// ── Score Gauge ──────────────────────────────────────────
function ScoreGauge({score, tier}) {
    const pct = Math.min(Math.max(((score - 300) / 550) * 100, 0), 100);
    return (
        <div className='flex items-center gap-3'>
            <div className='flex-1 h-2 bg-white/10 rounded-full overflow-hidden'>
                <div
                    className={`h-full rounded-full transition-all ${pct > 80 ? "bg-emerald-500" : pct > 60 ? "bg-green-500" : pct > 40 ? "bg-yellow-500" : pct > 20 ? "bg-orange-500" : "bg-red-500"}`}
                    style={{width: `${pct}%`}}
                />
            </div>
            <span className='text-sm font-bold tabular-nums'>{score}</span>
            <Badge value={tier} colors={TIER_COLORS} />
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Users Panel
// ═══════════════════════════════════════════════════════════
function UsersPanel({onToast}) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [tierFilter, setTierFilter] = useState("");
    const [sortBy, setSortBy] = useState("score_desc");

    // Adjust modal
    const [adjustUser, setAdjustUser] = useState(null);
    const [adjustPts, setAdjustPts] = useState(0);
    const [adjustReason, setAdjustReason] = useState("");
    const [adjustLoading, setAdjustLoading] = useState(false);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params = {page, limit: 20};
            if (tierFilter) params.tier = tierFilter;
            if (sortBy) params.sort = sortBy;
            const res = await api.get("/admin/credit/users", {params});
            setUsers(res.data?.data?.data || res.data?.data || []);
        } catch {
            onToast("Failed to load users", "error");
        }
        setLoading(false);
    }, [page, tierFilter, sortBy, onToast]);

    useEffect(() => {
        const t = setTimeout(fetchUsers, 0);
        return () => clearTimeout(t);
    }, [fetchUsers]);

    const handleRecalculate = async (userId) => {
        try {
            await api.post(`/admin/credit/recalculate/${userId}`, {
                reason: "Admin-initiated recalculation",
            });
            onToast("Score recalculated", "success");
            fetchUsers();
        } catch (e) {
            onToast(
                e.response?.data?.message || "Recalculation failed",
                "error",
            );
        }
    };

    const handleAdjust = async () => {
        if (!adjustUser || !adjustPts || !adjustReason.trim()) return;
        setAdjustLoading(true);
        try {
            await api.post(
                `/admin/credit/adjust/${adjustUser.user_id || adjustUser.id}`,
                {
                    adjustment_points: adjustPts,
                    reason: adjustReason,
                },
            );
            onToast("Score adjusted", "success");
            setAdjustUser(null);
            setAdjustPts(0);
            setAdjustReason("");
            fetchUsers();
        } catch (e) {
            onToast(e.response?.data?.message || "Adjust failed", "error");
        }
        setAdjustLoading(false);
    };

    return (
        <>
            {/* Filters */}
            <div className='flex flex-wrap gap-3 items-center mb-4'>
                <select
                    value={tierFilter}
                    onChange={(e) => {
                        setTierFilter(e.target.value);
                        setPage(1);
                    }}
                    className={`${inputClass} w-auto min-w-[140px]`}
                >
                    <option value=''>All Tiers</option>
                    {Object.keys(TIER_COLORS).map((t) => (
                        <option key={t} value={t}>
                            {t.replace(/_/g, " ")}
                        </option>
                    ))}
                </select>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className={`${inputClass} w-auto min-w-[150px]`}
                >
                    <option value='score_desc'>Score: High to Low</option>
                    <option value='score_asc'>Score: Low to High</option>
                </select>
            </div>

            {loading ? (
                <div className='text-center py-12 text-primary/30'>
                    Loading users...
                </div>
            ) : (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>User</th>
                                <th className='pb-3 pr-4'>Score</th>
                                <th className='pb-3 pr-4'>Credit Limit</th>
                                <th className='pb-3 pr-4'>Used</th>
                                <th className='pb-3 pr-4'>Available</th>
                                <th className='pb-3 text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {users.map((u) => (
                                <tr
                                    key={u.user_id || u.id}
                                    className='hover:bg-white/5 transition-colors'
                                >
                                    <td className='py-3 pr-4'>
                                        <div className='font-medium'>
                                            {u.username || u.email || "—"}
                                        </div>
                                        <div className='text-xs text-primary/40'>
                                            {u.email}
                                        </div>
                                    </td>
                                    <td className='py-3 pr-4 min-w-[200px]'>
                                        <ScoreGauge
                                            score={u.current_score || 0}
                                            tier={u.score_tier || "POOR"}
                                        />
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        ৳
                                        {Number(
                                            u.credit_limit || 0,
                                        ).toLocaleString()}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        ৳
                                        {Number(
                                            u.used_credit || 0,
                                        ).toLocaleString()}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        ৳
                                        {Number(
                                            u.available_credit || 0,
                                        ).toLocaleString()}
                                    </td>
                                    <td className='py-3 text-right space-x-2'>
                                        <button
                                            onClick={() =>
                                                handleRecalculate(
                                                    u.user_id || u.id,
                                                )
                                            }
                                            className='text-xs text-blue-400 hover:text-blue-300'
                                        >
                                            Recalc
                                        </button>
                                        <button
                                            onClick={() => setAdjustUser(u)}
                                            className='text-xs text-yellow-400 hover:text-yellow-300'
                                        >
                                            Adjust
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className='text-center py-12 text-primary/30'
                                    >
                                        No users found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            <div className='flex gap-2 pt-3'>
                <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Prev
                </button>
                <span className='px-3 py-1.5 text-xs text-primary/50'>
                    Page {page}
                </span>
                <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={users.length < 20}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Next
                </button>
            </div>

            {/* Adjust Modal */}
            <Modal
                open={!!adjustUser}
                onClose={() => setAdjustUser(null)}
                title={`Adjust Score — ${adjustUser?.username || adjustUser?.email || ""}`}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Current Score
                        </label>
                        <div className='text-lg font-bold'>
                            {adjustUser?.current_score || 0}
                        </div>
                    </div>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Adjustment Points (positive or negative)
                        </label>
                        <input
                            type='number'
                            value={adjustPts}
                            onChange={(e) =>
                                setAdjustPts(parseInt(e.target.value) || 0)
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Reason
                        </label>
                        <textarea
                            value={adjustReason}
                            onChange={(e) => setAdjustReason(e.target.value)}
                            rows={2}
                            className={inputClass}
                            placeholder='Reason for adjustment...'
                        />
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            onClick={() => setAdjustUser(null)}
                            className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAdjust}
                            disabled={
                                adjustLoading ||
                                !adjustPts ||
                                !adjustReason.trim()
                            }
                            className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                        >
                            {adjustLoading ? "Saving..." : "Apply Adjustment"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Disputes Panel
// ═══════════════════════════════════════════════════════════
function DisputesPanel({onToast}) {
    const [disputes, setDisputes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);

    // Resolve modal
    const [resolveDispute, setResolveDispute] = useState(null);
    const [resolution, setResolution] = useState("APPROVED");
    const [scoreAdj, setScoreAdj] = useState(0);
    const [notes, setNotes] = useState("");
    const [resolveLoading, setResolveLoading] = useState(false);

    const fetchDisputes = useCallback(async () => {
        setLoading(true);
        try {
            const params = {page, limit: 20};
            if (statusFilter) params.status = statusFilter;
            const res = await api.get("/admin/credit/disputes", {params});
            setDisputes(res.data?.data?.data || []);
        } catch {
            onToast("Failed to load disputes", "error");
        }
        setLoading(false);
    }, [page, statusFilter, onToast]);

    useEffect(() => {
        const t = setTimeout(fetchDisputes, 0);
        return () => clearTimeout(t);
    }, [fetchDisputes]);

    const handleResolve = async () => {
        if (!resolveDispute) return;
        setResolveLoading(true);
        try {
            await api.post(
                `/admin/credit/disputes/${resolveDispute.id}/resolve`,
                {
                    resolution,
                    score_adjustment:
                        resolution === "APPROVED" ? scoreAdj : undefined,
                    notes,
                },
            );
            onToast("Dispute resolved", "success");
            setResolveDispute(null);
            fetchDisputes();
        } catch (e) {
            onToast(e.response?.data?.message || "Resolution failed", "error");
        }
        setResolveLoading(false);
    };

    return (
        <>
            <div className='flex flex-wrap gap-3 items-center mb-4'>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                    }}
                    className={`${inputClass} w-auto min-w-[140px]`}
                >
                    <option value=''>All Status</option>
                    {Object.keys(DISPUTE_STATUS_COLORS).map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className='text-center py-12 text-primary/30'>
                    Loading disputes...
                </div>
            ) : (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>User</th>
                                <th className='pb-3 pr-4'>Reason</th>
                                <th className='pb-3 pr-4'>Status</th>
                                <th className='pb-3 pr-4'>Resolved By</th>
                                <th className='pb-3 pr-4'>Created</th>
                                <th className='pb-3 text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {disputes.map((d) => (
                                <tr
                                    key={d.id}
                                    className='hover:bg-white/5 transition-colors'
                                >
                                    <td className='py-3 pr-4'>
                                        <div className='font-medium'>
                                            {d.username || "—"}
                                        </div>
                                        <div className='text-xs text-primary/40'>
                                            {d.email}
                                        </div>
                                    </td>
                                    <td className='py-3 pr-4 max-w-[250px] truncate text-primary/70'>
                                        {d.reason}
                                    </td>
                                    <td className='py-3 pr-4'>
                                        <Badge
                                            value={d.status}
                                            colors={DISPUTE_STATUS_COLORS}
                                        />
                                    </td>
                                    <td className='py-3 pr-4 text-primary/50 text-xs'>
                                        {d.resolved_by_admin || "—"}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/50 text-xs'>
                                        {formatDateTime(d.created_at)}
                                    </td>
                                    <td className='py-3 text-right'>
                                        {d.status === "PENDING" && (
                                            <button
                                                onClick={() => {
                                                    setResolveDispute(d);
                                                    setResolution("APPROVED");
                                                    setScoreAdj(0);
                                                    setNotes("");
                                                }}
                                                className='text-xs text-blue-400 hover:text-blue-300'
                                            >
                                                Resolve
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {disputes.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className='text-center py-12 text-primary/30'
                                    >
                                        No disputes found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className='flex gap-2 pt-3'>
                <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Prev
                </button>
                <span className='px-3 py-1.5 text-xs text-primary/50'>
                    Page {page}
                </span>
                <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={disputes.length < 20}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Next
                </button>
            </div>

            {/* Resolve Modal */}
            <Modal
                open={!!resolveDispute}
                onClose={() => setResolveDispute(null)}
                title={`Resolve Dispute — ${resolveDispute?.username || ""}`}
            >
                <div className='space-y-4'>
                    <div className='bg-white/5 rounded-xl p-3'>
                        <div className='text-xs text-primary/40 mb-1'>
                            Dispute Reason
                        </div>
                        <p className='text-sm text-primary/80'>
                            {resolveDispute?.reason}
                        </p>
                    </div>
                    {resolveDispute?.evidence_url && (
                        <div className='bg-white/5 rounded-xl p-3'>
                            <div className='text-xs text-primary/40 mb-1'>
                                Evidence
                            </div>
                            <a
                                href={resolveDispute.evidence_url}
                                target='_blank'
                                rel='noreferrer'
                                className='text-sm text-blue-400 hover:underline break-all'
                            >
                                {resolveDispute.evidence_url}
                            </a>
                        </div>
                    )}
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Resolution
                        </label>
                        <select
                            value={resolution}
                            onChange={(e) => setResolution(e.target.value)}
                            className={inputClass}
                        >
                            <option value='APPROVED'>Approve</option>
                            <option value='REJECTED'>Reject</option>
                        </select>
                    </div>
                    {resolution === "APPROVED" && (
                        <div>
                            <label className='block text-xs text-primary/40 mb-1'>
                                Score Adjustment
                            </label>
                            <input
                                type='number'
                                value={scoreAdj}
                                onChange={(e) =>
                                    setScoreAdj(parseInt(e.target.value) || 0)
                                }
                                className={inputClass}
                            />
                        </div>
                    )}
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Notes
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            onClick={() => setResolveDispute(null)}
                            className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleResolve}
                            disabled={resolveLoading}
                            className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                        >
                            {resolveLoading ? "Resolving..." : "Submit"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Factors Config Panel
// ═══════════════════════════════════════════════════════════
function FactorsPanel({onToast}) {
    const [factors, setFactors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editFactor, setEditFactor] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [editLoading, setEditLoading] = useState(false);

    const fetchFactors = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/credit/config/factors");
            setFactors(res.data?.data || []);
        } catch {
            onToast("Failed to load factors", "error");
        }
        setLoading(false);
    }, [onToast]);

    useEffect(() => {
        const t = setTimeout(fetchFactors, 0);
        return () => clearTimeout(t);
    }, [fetchFactors]);

    const handleSave = async () => {
        if (!editFactor) return;
        setEditLoading(true);
        try {
            await api.put(
                `/admin/credit/config/factors/${editFactor.id}`,
                editForm,
            );
            onToast("Factor updated", "success");
            setEditFactor(null);
            fetchFactors();
        } catch (e) {
            onToast(e.response?.data?.message || "Update failed", "error");
        }
        setEditLoading(false);
    };

    return (
        <>
            {loading ? (
                <div className='text-center py-12 text-primary/30'>
                    Loading factors...
                </div>
            ) : (
                <div className='grid gap-3'>
                    {factors.map((f) => (
                        <div
                            key={f.id}
                            className='bg-surface border border-white/5 rounded-xl p-4 flex items-center justify-between'
                        >
                            <div className='flex-1'>
                                <div className='font-medium'>
                                    {f.factor_name}
                                </div>
                                <div className='text-xs text-primary/40 mt-0.5'>
                                    {f.description || "No description"}
                                </div>
                            </div>
                            <div className='flex items-center gap-6 text-sm'>
                                <div className='text-center'>
                                    <div className='text-xs text-primary/40'>
                                        Weight
                                    </div>
                                    <div className='font-bold text-blue-400'>
                                        {f.weight}%
                                    </div>
                                </div>
                                <div className='text-center'>
                                    <div className='text-xs text-primary/40'>
                                        Min Threshold
                                    </div>
                                    <div className='font-bold'>
                                        {f.min_threshold ?? "—"}
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        setEditFactor(f);
                                        setEditForm({
                                            weight: f.weight,
                                            min_threshold: f.min_threshold,
                                            description: f.description,
                                        });
                                    }}
                                    className='text-xs text-yellow-400 hover:text-yellow-300'
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                    ))}
                    {factors.length === 0 && (
                        <div className='text-center py-12 text-primary/30'>
                            No factors configured
                        </div>
                    )}
                </div>
            )}

            {/* Edit Modal */}
            <Modal
                open={!!editFactor}
                onClose={() => setEditFactor(null)}
                title={`Edit Factor — ${editFactor?.factor_name || ""}`}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Weight (%)
                        </label>
                        <input
                            type='number'
                            value={editForm.weight ?? ""}
                            onChange={(e) =>
                                setEditForm((p) => ({
                                    ...p,
                                    weight: parseFloat(e.target.value) || 0,
                                }))
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Min Threshold
                        </label>
                        <input
                            type='number'
                            value={editForm.min_threshold ?? ""}
                            onChange={(e) =>
                                setEditForm((p) => ({
                                    ...p,
                                    min_threshold:
                                        parseFloat(e.target.value) || 0,
                                }))
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Description
                        </label>
                        <textarea
                            value={editForm.description ?? ""}
                            onChange={(e) =>
                                setEditForm((p) => ({
                                    ...p,
                                    description: e.target.value,
                                }))
                            }
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            onClick={() => setEditFactor(null)}
                            className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={editLoading}
                            className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                        >
                            {editLoading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Score Config Panel
// ═══════════════════════════════════════════════════════════
function ScoreConfigPanel({onToast}) {
    const [config, setConfig] = useState(null);
    const [allSettings, setAllSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editConfig, setEditConfig] = useState(null);
    const [editValue, setEditValue] = useState("");
    const [editReason, setEditReason] = useState("");
    const [editLoading, setEditLoading] = useState(false);

    // History
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    const fetchConfig = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/credit/config/score-range");
            const d = res.data?.data;
            setConfig(d?.currentRange || null);
            setAllSettings(d?.allSettings || []);
        } catch {
            onToast("Failed to load config", "error");
        }
        setLoading(false);
    }, [onToast]);

    const fetchHistory = async () => {
        try {
            const res = await api.get(
                "/admin/credit/config/score-range/history",
                {params: {page: 1, limit: 50}},
            );
            setHistory(res.data?.data?.data || []);
            setShowHistory(true);
        } catch {
            onToast("Failed to load history", "error");
        }
    };

    useEffect(() => {
        const t = setTimeout(fetchConfig, 0);
        return () => clearTimeout(t);
    }, [fetchConfig]);

    const handleSave = async () => {
        if (!editConfig) return;
        setEditLoading(true);
        try {
            await api.put(
                `/admin/credit/config/score-range/${editConfig.config_key}`,
                {value: editValue, reason: editReason},
            );
            onToast("Config updated", "success");
            setEditConfig(null);
            fetchConfig();
        } catch (e) {
            onToast(e.response?.data?.message || "Update failed", "error");
        }
        setEditLoading(false);
    };

    return (
        <>
            {/* Current range summary */}
            {config && (
                <div className='bg-surface border border-white/5 rounded-xl p-4 mb-4'>
                    <h4 className='text-xs text-primary/40 uppercase mb-2'>
                        Current Score Range
                    </h4>
                    <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm'>
                        {Object.entries(config).map(([k, v]) => (
                            <div
                                key={k}
                                className='bg-white/5 rounded-lg px-3 py-2'
                            >
                                <div className='text-[10px] text-primary/40'>
                                    {k.replace(/_/g, " ")}
                                </div>
                                <div className='font-medium'>
                                    {typeof v === "object"
                                        ? JSON.stringify(v)
                                        : String(v)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className='flex items-center justify-between mb-3'>
                <h4 className='text-sm font-semibold text-primary/60'>
                    All Settings
                </h4>
                <button
                    onClick={fetchHistory}
                    className='text-xs text-blue-400 hover:text-blue-300'
                >
                    View History
                </button>
            </div>

            {loading ? (
                <div className='text-center py-12 text-primary/30'>
                    Loading config...
                </div>
            ) : (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>Key</th>
                                <th className='pb-3 pr-4'>Value</th>
                                <th className='pb-3 pr-4'>Type</th>
                                <th className='pb-3 pr-4'>Editable</th>
                                <th className='pb-3 text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {allSettings.map((s) => (
                                <tr
                                    key={s.config_key}
                                    className='hover:bg-white/5 transition-colors'
                                >
                                    <td className='py-3 pr-4 font-mono text-xs'>
                                        {s.config_key}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/70'>
                                        {s.config_value}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/50 text-xs'>
                                        {s.value_type}
                                    </td>
                                    <td className='py-3 pr-4 text-xs'>
                                        {s.is_editable ? (
                                            <span className='text-green-400'>
                                                Yes
                                            </span>
                                        ) : (
                                            <span className='text-red-400'>
                                                No
                                            </span>
                                        )}
                                    </td>
                                    <td className='py-3 text-right'>
                                        {s.is_editable && (
                                            <button
                                                onClick={() => {
                                                    setEditConfig(s);
                                                    setEditValue(
                                                        s.config_value,
                                                    );
                                                    setEditReason("");
                                                }}
                                                className='text-xs text-yellow-400 hover:text-yellow-300'
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {allSettings.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className='text-center py-12 text-primary/30'
                                    >
                                        No settings found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Config Modal */}
            <Modal
                open={!!editConfig}
                onClose={() => setEditConfig(null)}
                title={`Edit — ${editConfig?.config_key || ""}`}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Value
                        </label>
                        <input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-xs text-primary/40 mb-1'>
                            Reason for change
                        </label>
                        <textarea
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    {editConfig?.requires_recalculation && (
                        <p className='text-xs text-yellow-400'>
                            This setting may trigger score recalculations.
                        </p>
                    )}
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            onClick={() => setEditConfig(null)}
                            className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={editLoading || !editValue}
                            className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                        >
                            {editLoading ? "Saving..." : "Update"}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* History Modal */}
            <Modal
                open={showHistory}
                onClose={() => setShowHistory(false)}
                title='Config Change History'
                wide
            >
                <div className='overflow-x-auto max-h-96'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>Key</th>
                                <th className='pb-3 pr-4'>Old Value</th>
                                <th className='pb-3 pr-4'>New Value</th>
                                <th className='pb-3 pr-4'>Changed By</th>
                                <th className='pb-3 pr-4'>Date</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {history.map((h, i) => (
                                <tr key={i} className='hover:bg-white/5'>
                                    <td className='py-2 pr-4 font-mono text-xs'>
                                        {h.config_key}
                                    </td>
                                    <td className='py-2 pr-4 text-primary/50'>
                                        {h.old_value}
                                    </td>
                                    <td className='py-2 pr-4 text-primary/70'>
                                        {h.new_value}
                                    </td>
                                    <td className='py-2 pr-4 text-primary/50 text-xs'>
                                        {h.changed_by || "—"}
                                    </td>
                                    <td className='py-2 pr-4 text-primary/50 text-xs'>
                                        {formatDateTime(h.created_at)}
                                    </td>
                                </tr>
                            ))}
                            {history.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className='text-center py-8 text-primary/30'
                                    >
                                        No history
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Modal>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Audit Log Panel
// ═══════════════════════════════════════════════════════════
function AuditLogPanel({onToast}) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/credit/audit-log", {
                params: {page, limit: 30},
            });
            setLogs(res.data?.data?.data || []);
        } catch {
            onToast("Failed to load audit log", "error");
        }
        setLoading(false);
    }, [page, onToast]);

    useEffect(() => {
        const t = setTimeout(fetchLogs, 0);
        return () => clearTimeout(t);
    }, [fetchLogs]);

    return (
        <>
            {loading ? (
                <div className='text-center py-12 text-primary/30'>
                    Loading audit log...
                </div>
            ) : (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>User</th>
                                <th className='pb-3 pr-4'>Trigger</th>
                                <th className='pb-3 pr-4'>Previous</th>
                                <th className='pb-3 pr-4'>New</th>
                                <th className='pb-3 pr-4'>Change</th>
                                <th className='pb-3 pr-4'>Date</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {logs.map((l, i) => {
                                const change =
                                    (l.new_score || 0) -
                                    (l.previous_score || 0);
                                return (
                                    <tr
                                        key={i}
                                        className='hover:bg-white/5 transition-colors'
                                    >
                                        <td className='py-2 pr-4 text-xs'>
                                            {l.username || l.user_id || "—"}
                                        </td>
                                        <td className='py-2 pr-4'>
                                            <Badge
                                                value={l.trigger_type}
                                                colors={TRIGGER_COLORS}
                                            />
                                        </td>
                                        <td className='py-2 pr-4 text-primary/50'>
                                            {l.previous_score ?? "—"}
                                        </td>
                                        <td className='py-2 pr-4 font-medium'>
                                            {l.new_score ?? "—"}
                                        </td>
                                        <td className='py-2 pr-4'>
                                            <span
                                                className={
                                                    change > 0
                                                        ? "text-green-400"
                                                        : change < 0
                                                          ? "text-red-400"
                                                          : "text-primary/50"
                                                }
                                            >
                                                {change > 0 ? "+" : ""}
                                                {change}
                                            </span>
                                        </td>
                                        <td className='py-2 pr-4 text-primary/50 text-xs'>
                                            {formatDateTime(l.created_at)}
                                        </td>
                                    </tr>
                                );
                            })}
                            {logs.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className='text-center py-12 text-primary/30'
                                    >
                                        No audit entries
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className='flex gap-2 pt-3'>
                <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Prev
                </button>
                <span className='px-3 py-1.5 text-xs text-primary/50'>
                    Page {page}
                </span>
                <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={logs.length < 30}
                    className='px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition-colors'
                >
                    Next
                </button>
            </div>
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export function AdminCreditScoreTab() {
    const [subTab, setSubTab] = useState("users");
    const [toast, setToast] = useState(null);
    const onToast = useCallback(
        (message, type) => setToast({message, type}),
        [],
    );

    const SUB_TABS = [
        {id: "users", label: "Users"},
        {id: "disputes", label: "Disputes"},
        {id: "factors", label: "Factors"},
        {id: "config", label: "Score Config"},
        {id: "audit", label: "Audit Log"},
    ];

    return (
        <div className='space-y-6'>
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Sub-tab nav */}
            <div className='flex gap-1 bg-surface border border-white/5 rounded-xl p-1 w-fit'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setSubTab(t.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${subTab === t.id ? "bg-red-500/20 text-red-400" : "text-primary/50 hover:text-primary/80"}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {subTab === "users" && <UsersPanel onToast={onToast} />}
            {subTab === "disputes" && <DisputesPanel onToast={onToast} />}
            {subTab === "factors" && <FactorsPanel onToast={onToast} />}
            {subTab === "config" && <ScoreConfigPanel onToast={onToast} />}
            {subTab === "audit" && <AuditLogPanel onToast={onToast} />}
        </div>
    );
}
