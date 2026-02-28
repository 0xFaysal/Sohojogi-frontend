"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

const STATUS_COLORS = {
    OPEN: "text-yellow-400 bg-yellow-500/20",
    UNDER_REVIEW: "text-blue-400 bg-blue-500/20",
    PENDING_RESPONSE: "text-purple-400 bg-purple-500/20",
    ESCALATED: "text-orange-400 bg-orange-500/20",
    RESOLVED: "text-green-400 bg-green-500/20",
    CLOSED: "text-gray-400 bg-gray-500/20",
};
const PRIORITY_COLORS = {
    URGENT: "text-red-400 bg-red-500/20",
    HIGH: "text-orange-400 bg-orange-500/20",
    MEDIUM: "text-yellow-400 bg-yellow-500/20",
    LOW: "text-green-400 bg-green-500/20",
};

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
function timeAgo(d) {
    if (!d) return "—";
    const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

// ═══════════════════════════════════════════════════════════════
export function AdminDisputesTab() {
    // List state
    const [disputes, setDisputes] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        totalPages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    // Stats
    const [stats, setStats] = useState(null);

    // Detail
    const [viewDispute, setViewDispute] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    // Actions
    const [assignModal, setAssignModal] = useState(null);
    const [resolveModal, setResolveModal] = useState(null);
    const [escalateModal, setEscalateModal] = useState(null);
    const [noteModal, setNoteModal] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState("");
    const [admins, setAdmins] = useState([]);

    const [toast, setToast] = useState(null);

    // ── Fetch disputes ──────────────────────────────────────
    const fetchDisputes = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page,
                    limit: 20,
                    sortBy: "created_at",
                    sortOrder: "DESC",
                });
                if (search) params.set("search", search);
                if (statusFilter) params.set("status", statusFilter);
                if (priorityFilter) params.set("priority", priorityFilter);
                const res = await api.get(`/admin/disputes?${params}`);
                setDisputes(res.data.disputes || []);
                setPagination(
                    res.data.pagination || {page, total: 0, totalPages: 1},
                );
            } catch {
                setToast({message: "Failed to load disputes", type: "error"});
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter, priorityFilter],
    );

    const fetchStats = useCallback(async () => {
        try {
            const res = await api.get("/admin/disputes/stats");
            setStats(res.data);
        } catch {
            /* */
        }
    }, []);

    const fetchAdmins = useCallback(async () => {
        try {
            const res = await api.get("/admin/disputes/admins");
            const list = res.data?.data || res.data;
            setAdmins(Array.isArray(list) ? list : []);
        } catch {
            /* */
        }
    }, []);

    useEffect(() => {
        fetchDisputes(1);
        fetchStats();
        fetchAdmins();
    }, [fetchDisputes, fetchStats, fetchAdmins]);
    useEffect(() => {
        const t = setTimeout(() => fetchDisputes(1), 400);
        return () => clearTimeout(t);
    }, [search]); // eslint-disable-line

    // ── Open detail ─────────────────────────────────────────
    const openDetail = async (d) => {
        setViewDispute(d);
        setViewLoading(true);
        try {
            const res = await api.get(`/admin/disputes/${d.id}`);
            setViewDispute(res.data);
        } catch {
            setToast({
                message: "Failed to load dispute details",
                type: "error",
            });
        } finally {
            setViewLoading(false);
        }
    };

    // ── Assign ──────────────────────────────────────────────
    const handleAssign = async (adminId) => {
        if (!assignModal) return;
        setActionLoading(true);
        setActionError("");
        try {
            await api.post(`/admin/disputes/${assignModal.id}/assign`, {
                assignToAdminId: adminId,
            });
            setToast({message: "Dispute assigned", type: "success"});
            setAssignModal(null);
            fetchDisputes(pagination.page);
            fetchStats();
        } catch (e) {
            setActionError(e.response?.data?.message || "Failed");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Priority ────────────────────────────────────────────
    const handlePriority = async (disputeId, priority) => {
        try {
            await api.request(`/admin/disputes/${disputeId}/priority`, {
                method: "PATCH",
                data: {priority},
            });
            setToast({message: "Priority updated", type: "success"});
            fetchDisputes(pagination.page);
            fetchStats();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        }
    };

    // ── Resolve ─────────────────────────────────────────────
    const handleResolve = async (resolution, notes) => {
        if (!resolveModal) return;
        setActionLoading(true);
        setActionError("");
        try {
            await api.post(`/admin/disputes/${resolveModal.id}/resolve`, {
                resolution,
                notes,
            });
            setToast({message: "Dispute resolved", type: "success"});
            setResolveModal(null);
            fetchDisputes(pagination.page);
            fetchStats();
        } catch (e) {
            setActionError(e.response?.data?.message || "Failed");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Escalate ────────────────────────────────────────────
    const handleEscalate = async (reason) => {
        if (!escalateModal) return;
        setActionLoading(true);
        setActionError("");
        try {
            await api.post(`/admin/disputes/${escalateModal.id}/escalate`, {
                reason,
            });
            setToast({message: "Dispute escalated", type: "success"});
            setEscalateModal(null);
            fetchDisputes(pagination.page);
            fetchStats();
        } catch (e) {
            setActionError(e.response?.data?.message || "Failed");
        } finally {
            setActionLoading(false);
        }
    };

    // ── Internal Note ───────────────────────────────────────
    const handleNote = async (message) => {
        if (!noteModal) return;
        setActionLoading(true);
        setActionError("");
        try {
            await api.post(`/admin/disputes/${noteModal.id}/notes`, {message});
            setToast({message: "Note added", type: "success"});
            setNoteModal(null);
        } catch (e) {
            setActionError(e.response?.data?.message || "Failed");
        } finally {
            setActionLoading(false);
        }
    };

    const {page, totalPages, total} = pagination;
    const goPage = (p) => {
        if (p >= 1 && p <= totalPages) fetchDisputes(p);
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

            {/* Stats */}
            {stats && (
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[
                        {
                            label: "Open",
                            value: stats.overview?.open || 0,
                            color: "bg-yellow-500/20 text-yellow-400",
                        },
                        {
                            label: "In Progress",
                            value: stats.overview?.inProgress || 0,
                            color: "bg-blue-500/20 text-blue-400",
                        },
                        {
                            label: "Escalated",
                            value: stats.overview?.escalated || 0,
                            color: "bg-orange-500/20 text-orange-400",
                        },
                        {
                            label: "Unassigned",
                            value: stats.overview?.unassigned || 0,
                            color: "bg-red-500/20 text-red-400",
                        },
                    ].map((s) => (
                        <div
                            key={s.label}
                            className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'
                        >
                            <p className='text-text-secondary text-sm'>
                                {s.label}
                            </p>
                            <p className='text-2xl font-bold mt-1'>{s.value}</p>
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
                        placeholder='Search disputes...'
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
                        "OPEN",
                        "UNDER_REVIEW",
                        "PENDING_RESPONSE",
                        "ESCALATED",
                        "RESOLVED",
                        "CLOSED",
                    ].map((s) => (
                        <option key={s} value={s}>
                            {s.replace(/_/g, " ")}
                        </option>
                    ))}
                </select>
                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Priorities</option>
                    {["URGENT", "HIGH", "MEDIUM", "LOW"].map((p) => (
                        <option key={p} value={p}>
                            {p}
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
                                <th className='p-4 font-medium'>Code</th>
                                <th className='p-4 font-medium'>Type</th>
                                <th className='p-4 font-medium'>Filed By</th>
                                <th className='p-4 font-medium'>Against</th>
                                <th className='p-4 font-medium'>Amount</th>
                                <th className='p-4 font-medium'>Priority</th>
                                <th className='p-4 font-medium'>Status</th>
                                <th className='p-4 font-medium'>Assigned</th>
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
                            ) : disputes.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No disputes found
                                    </td>
                                </tr>
                            ) : (
                                disputes.map((d) => (
                                    <tr
                                        key={d.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <button
                                                onClick={() => openDetail(d)}
                                                className='font-mono text-sm text-red-400 hover:underline'
                                            >
                                                {d.code}
                                            </button>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {d.type?.replace(/_/g, " ")}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {d.filedBy?.name || "—"}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {d.against?.name || "—"}
                                        </td>
                                        <td className='p-4 text-sm font-medium'>
                                            {formatAmount(d.amount)}
                                        </td>
                                        <td className='p-4'>
                                            <select
                                                value={d.priority}
                                                onChange={(e) =>
                                                    handlePriority(
                                                        d.id,
                                                        e.target.value,
                                                    )
                                                }
                                                className={`px-2 py-0.5 rounded-full text-xs font-medium border-0 cursor-pointer ${PRIORITY_COLORS[d.priority] || ""}`}
                                            >
                                                {[
                                                    "LOW",
                                                    "MEDIUM",
                                                    "HIGH",
                                                    "URGENT",
                                                ].map((p) => (
                                                    <option key={p} value={p}>
                                                        {p}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[d.status] || ""}`}
                                            >
                                                {d.status?.replace(/_/g, " ")}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {d.assignedTo?.name || (
                                                <span className='text-red-400'>
                                                    None
                                                </span>
                                            )}
                                        </td>
                                        <td className='p-4'>
                                            <div className='flex items-center justify-end gap-1'>
                                                <button
                                                    onClick={() =>
                                                        openDetail(d)
                                                    }
                                                    className='p-1.5 rounded-lg hover:bg-white/10 text-text-secondary hover:text-text transition-colors'
                                                    title='View'
                                                >
                                                    👁
                                                </button>
                                                {![
                                                    "RESOLVED",
                                                    "CLOSED",
                                                ].includes(d.status) && (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setActionError(
                                                                    "",
                                                                );
                                                                setAssignModal(
                                                                    d,
                                                                );
                                                            }}
                                                            className='p-1.5 rounded-lg hover:bg-blue-500/20 text-text-secondary hover:text-blue-400 transition-colors'
                                                            title='Assign'
                                                        >
                                                            👤
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setActionError(
                                                                    "",
                                                                );
                                                                setResolveModal(
                                                                    d,
                                                                );
                                                            }}
                                                            className='p-1.5 rounded-lg hover:bg-green-500/20 text-text-secondary hover:text-green-400 transition-colors'
                                                            title='Resolve'
                                                        >
                                                            ✓
                                                        </button>
                                                        {!d.isEscalated && (
                                                            <button
                                                                onClick={() => {
                                                                    setActionError(
                                                                        "",
                                                                    );
                                                                    setEscalateModal(
                                                                        d,
                                                                    );
                                                                }}
                                                                className='p-1.5 rounded-lg hover:bg-orange-500/20 text-text-secondary hover:text-orange-400 transition-colors'
                                                                title='Escalate'
                                                            >
                                                                ⬆
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        setActionError("");
                                                        setNoteModal(d);
                                                    }}
                                                    className='p-1.5 rounded-lg hover:bg-yellow-500/20 text-text-secondary hover:text-yellow-400 transition-colors'
                                                    title='Add Note'
                                                >
                                                    📝
                                                </button>
                                            </div>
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
                            Showing {(page - 1) * 20 + 1}–
                            {Math.min(page * 20, total)} of {total}
                        </p>
                        <div className='flex items-center gap-2'>
                            <button
                                onClick={() => goPage(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => goPage(page + 1)}
                                disabled={page >= totalPages}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            <Modal
                open={!!viewDispute}
                onClose={() => setViewDispute(null)}
                title={`Dispute ${viewDispute?.code || ""}`}
                wide
            >
                {viewLoading ? (
                    <div className='text-center py-12 text-text-secondary'>
                        Loading...
                    </div>
                ) : (
                    viewDispute && (
                        <div className='space-y-6'>
                            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Status
                                    </p>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[viewDispute.status] || ""}`}
                                    >
                                        {viewDispute.status?.replace(/_/g, " ")}
                                    </span>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Priority
                                    </p>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[viewDispute.priority] || ""}`}
                                    >
                                        {viewDispute.priority}
                                    </span>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Amount
                                    </p>
                                    <p className='font-bold'>
                                        {formatAmount(viewDispute.amount)}
                                    </p>
                                </div>
                                <div className='bg-background rounded-xl p-3'>
                                    <p className='text-text-secondary text-xs mb-1'>
                                        Created
                                    </p>
                                    <p className='text-sm'>
                                        {formatDateTime(viewDispute.createdAt)}
                                    </p>
                                </div>
                            </div>

                            {viewDispute.description && (
                                <div className='bg-background rounded-xl p-4'>
                                    <h4 className='text-sm font-semibold text-text-secondary mb-1'>
                                        Description
                                    </h4>
                                    <p className='text-sm'>
                                        {viewDispute.description}
                                    </p>
                                </div>
                            )}

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                {viewDispute.filedBy && (
                                    <div className='bg-background rounded-xl p-4'>
                                        <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                            Filed By
                                        </h4>
                                        <p className='font-medium'>
                                            {viewDispute.filedBy.name}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {viewDispute.filedBy.phone ||
                                                viewDispute.filedBy.email}
                                        </p>
                                    </div>
                                )}
                                {viewDispute.against && (
                                    <div className='bg-background rounded-xl p-4'>
                                        <h4 className='text-sm font-semibold text-text-secondary mb-2'>
                                            Against
                                        </h4>
                                        <p className='font-medium'>
                                            {viewDispute.against.name}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {viewDispute.against.phone ||
                                                viewDispute.against.email}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {viewDispute.resolution && (
                                <div className='bg-green-500/10 border border-green-500/20 rounded-xl p-4'>
                                    <h4 className='text-sm font-semibold text-green-400 mb-1'>
                                        Resolution: {viewDispute.resolution}
                                    </h4>
                                    {viewDispute.resolutionNotes && (
                                        <p className='text-sm'>
                                            {viewDispute.resolutionNotes}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Messages */}
                            {viewDispute.messages?.length > 0 && (
                                <div>
                                    <h4 className='font-semibold mb-3'>
                                        Messages ({viewDispute.messages.length})
                                    </h4>
                                    <div className='space-y-2 max-h-64 overflow-y-auto'>
                                        {viewDispute.messages.map((m) => (
                                            <div
                                                key={m.id}
                                                className={`p-3 rounded-xl text-sm ${m.isInternal ? "bg-yellow-500/10 border border-yellow-500/20" : "bg-background"}`}
                                            >
                                                <div className='flex items-center justify-between mb-1'>
                                                    <span className='font-medium text-xs'>
                                                        {m.senderName} (
                                                        {m.senderType})
                                                        {m.isInternal && (
                                                            <span className='ml-1 text-yellow-400'>
                                                                [Internal]
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className='text-text-secondary text-xs'>
                                                        {timeAgo(m.createdAt)}
                                                    </span>
                                                </div>
                                                <p>{m.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Timeline */}
                            {viewDispute.timeline?.length > 0 && (
                                <div>
                                    <h4 className='font-semibold mb-3'>
                                        Timeline
                                    </h4>
                                    <div className='space-y-2'>
                                        {viewDispute.timeline.map((ev, i) => (
                                            <div
                                                key={i}
                                                className='flex items-start gap-3 p-2'
                                            >
                                                <div className='w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0' />
                                                <div>
                                                    <p className='text-sm'>
                                                        {ev.action}
                                                    </p>
                                                    <p className='text-text-secondary text-xs'>
                                                        {ev.performedBy} —{" "}
                                                        {formatDateTime(
                                                            ev.timestamp,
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

            {/* Assign Modal */}
            <Modal
                open={!!assignModal}
                onClose={() => setAssignModal(null)}
                title='Assign Dispute'
            >
                <div className='space-y-3'>
                    <p className='text-text-secondary text-sm'>
                        Assign <strong>{assignModal?.code}</strong> to:
                    </p>
                    {admins.map((a) => (
                        <button
                            key={a.id}
                            onClick={() => handleAssign(a.id)}
                            disabled={actionLoading}
                            className='w-full flex items-center justify-between p-3 bg-surface-light rounded-xl hover:bg-white/10 transition-colors disabled:opacity-50'
                        >
                            <div>
                                <p className='font-medium text-sm'>{a.name}</p>
                                <p className='text-text-secondary text-xs'>
                                    {a.role} — {a.activeDisputes} active
                                </p>
                            </div>
                            <span className='text-xs text-text-secondary'>
                                →
                            </span>
                        </button>
                    ))}
                    {actionError && (
                        <p className='text-red-400 text-sm'>{actionError}</p>
                    )}
                </div>
            </Modal>

            {/* Resolve Modal */}
            <ResolveModal
                key={resolveModal?.id || "resolve"}
                open={!!resolveModal}
                dispute={resolveModal}
                loading={actionLoading}
                error={actionError}
                onClose={() => setResolveModal(null)}
                onConfirm={handleResolve}
            />

            {/* Escalate Modal */}
            <SimpleActionModal
                key={escalateModal?.id || "escalate"}
                open={!!escalateModal}
                title='Escalate Dispute'
                prompt={`Escalate ${escalateModal?.code}?`}
                placeholder='Reason for escalation (required)'
                loading={actionLoading}
                error={actionError}
                onClose={() => setEscalateModal(null)}
                onConfirm={handleEscalate}
                btnLabel='Escalate'
                btnClass='bg-orange-500 hover:bg-orange-600'
            />

            {/* Note Modal */}
            <SimpleActionModal
                key={noteModal?.id || "note"}
                open={!!noteModal}
                title='Add Internal Note'
                prompt={`Internal note for ${noteModal?.code}:`}
                placeholder='Note (visible only to admins)'
                loading={actionLoading}
                error={actionError}
                onClose={() => setNoteModal(null)}
                onConfirm={handleNote}
                btnLabel='Add Note'
                btnClass='bg-yellow-500 hover:bg-yellow-600 text-black'
            />
        </div>
    );
}

// ── Resolve sub-modal ───────────────────────────────────────
function ResolveModal({open, dispute, loading, error, onClose, onConfirm}) {
    const [resolution, setResolution] = useState("FAVOR_USER");
    const [notes, setNotes] = useState("");
    if (!open) return null;
    return (
        <Modal open onClose={onClose} title='Resolve Dispute'>
            <div className='space-y-4'>
                <p className='text-text-secondary text-sm'>
                    Resolve <strong>{dispute?.code}</strong>
                </p>
                <div>
                    <label className='block text-sm text-text-secondary mb-1'>
                        Resolution
                    </label>
                    <select
                        value={resolution}
                        onChange={(e) => setResolution(e.target.value)}
                        className={inputClass}
                    >
                        <option value='FAVOR_USER'>Favor User</option>
                        <option value='FAVOR_SHOP'>Favor Shop</option>
                        <option value='PARTIAL'>Partial Resolution</option>
                        <option value='NO_ACTION'>No Action</option>
                        <option value='REFUND'>Refund</option>
                    </select>
                </div>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder='Resolution notes (required)'
                    rows={3}
                    className={inputClass}
                />
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(resolution, notes)}
                        disabled={!notes.trim() || loading}
                        className='px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-medium disabled:opacity-50'
                    >
                        {loading ? "Processing..." : "Resolve"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// ── Generic single-textarea action modal ────────────────────
function SimpleActionModal({
    open,
    title,
    prompt,
    placeholder,
    loading,
    error,
    onClose,
    onConfirm,
    btnLabel,
    btnClass,
}) {
    const [text, setText] = useState("");
    if (!open) return null;
    return (
        <Modal open onClose={onClose} title={title}>
            <div className='space-y-4'>
                <p className='text-text-secondary text-sm'>{prompt}</p>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={placeholder}
                    rows={3}
                    className={inputClass}
                />
                {error && <p className='text-red-400 text-sm'>{error}</p>}
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(text)}
                        disabled={!text.trim() || loading}
                        className={`px-4 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-50 ${btnClass}`}
                    >
                        {loading ? "Processing..." : btnLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
