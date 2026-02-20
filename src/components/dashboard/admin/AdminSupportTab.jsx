"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

// ── Status / Priority Colors ─────────────────────────────
const STATUS_COLORS = {
    OPEN: "text-yellow-400 bg-yellow-500/20",
    IN_PROGRESS: "text-blue-400 bg-blue-500/20",
    WAITING_RESPONSE: "text-purple-400 bg-purple-500/20",
    RESOLVED: "text-green-400 bg-green-500/20",
    CLOSED: "text-gray-400 bg-gray-500/20",
    REOPENED: "text-orange-400 bg-orange-500/20",
};
const PRIORITY_COLORS = {
    URGENT: "text-red-400 bg-red-500/20",
    HIGH: "text-orange-400 bg-orange-500/20",
    MEDIUM: "text-yellow-400 bg-yellow-500/20",
    LOW: "text-green-400 bg-green-500/20",
};
const TYPE_COLORS = {
    USER: "text-blue-400 bg-blue-500/20",
    SHOP: "text-purple-400 bg-purple-500/20",
    BANK: "text-emerald-400 bg-emerald-500/20",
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
const timeAgo = (d) => {
    if (!d) return "—";
    const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
};
const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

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
// StatsBar
// ═══════════════════════════════════════════════════════════
function StatsBar({stats}) {
    if (!stats) return null;
    const s = stats.stats || {};
    const items = [
        {label: "Open", value: s.open_tickets, color: "text-yellow-400"},
        {label: "In Progress", value: s.in_progress, color: "text-blue-400"},
        {label: "Urgent", value: s.urgent, color: "text-red-400"},
        {label: "Unassigned", value: s.unassigned, color: "text-orange-400"},
        {
            label: "Avg Response",
            value: `${Number(s.avg_first_response_hours || 0).toFixed(1)}h`,
            color: "text-purple-400",
        },
        {
            label: "Avg Resolution",
            value: `${Number(s.avg_resolution_hours || 0).toFixed(1)}h`,
            color: "text-green-400",
        },
        {
            label: "Satisfaction",
            value: `${Number(s.avg_satisfaction || 0).toFixed(1)}/5`,
            color: "text-emerald-400",
        },
    ];
    return (
        <div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-6'>
            {items.map((it) => (
                <div
                    key={it.label}
                    className='bg-surface border border-white/5 rounded-xl p-3 text-center'
                >
                    <div className={`text-lg font-bold ${it.color}`}>
                        {it.value ?? 0}
                    </div>
                    <div className='text-xs text-primary/50 mt-0.5'>
                        {it.label}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Ticket Reply Thread
// ═══════════════════════════════════════════════════════════
function ReplyThread({replies}) {
    if (!replies?.length)
        return (
            <p className='text-primary/40 text-sm text-center py-4'>
                No replies yet
            </p>
        );
    return (
        <div className='space-y-3 max-h-80 overflow-y-auto pr-1'>
            {replies.map((r) => (
                <div
                    key={r.id}
                    className={`p-3 rounded-xl border ${r.is_internal ? "bg-yellow-500/5 border-yellow-500/10" : r.replied_by_type === "ADMIN" ? "bg-blue-500/5 border-blue-500/10" : "bg-white/5 border-white/5"}`}
                >
                    <div className='flex items-center justify-between gap-2 mb-1'>
                        <span className='text-xs font-medium text-primary/70'>
                            {r.author_name || r.replied_by_type}
                        </span>
                        <div className='flex items-center gap-2'>
                            {r.is_internal && (
                                <span className='text-[10px] px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 rounded'>
                                    Internal
                                </span>
                            )}
                            <span className='text-[10px] text-primary/40'>
                                {timeAgo(r.created_at)}
                            </span>
                        </div>
                    </div>
                    <p className='text-sm text-primary/80 whitespace-pre-wrap'>
                        {r.message}
                    </p>
                </div>
            ))}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Ticket Detail View
// ═══════════════════════════════════════════════════════════
function TicketDetailView({data, onReply, replyLoading}) {
    const [replyText, setReplyText] = useState("");
    const [isInternal, setIsInternal] = useState(false);
    const t = data?.ticket;
    if (!t) return null;

    const handleSendReply = () => {
        if (!replyText.trim()) return;
        onReply({message: replyText.trim(), isInternal});
        setReplyText("");
        setIsInternal(false);
    };

    return (
        <div className='space-y-6'>
            {/* Header */}
            <div className='flex flex-wrap items-center gap-2'>
                <span className='text-sm font-mono text-primary/50'>
                    {t.ticket_code}
                </span>
                <Badge value={t.status} colors={STATUS_COLORS} />
                <Badge value={t.priority} colors={PRIORITY_COLORS} />
                <Badge value={t.submitted_by_type} colors={TYPE_COLORS} />
            </div>

            {/* Info Grid */}
            <div className='grid grid-cols-2 gap-3'>
                {[
                    ["Subject", t.subject],
                    ["Submitter", t.submitter_name],
                    ["Category", t.category_name || "—"],
                    ["Assigned To", t.assigned_name || "Unassigned"],
                    ["Created", formatDateTime(t.created_at)],
                    ["First Response", formatDateTime(t.first_response_at)],
                    ["Resolved", formatDateTime(t.resolved_at)],
                    ["SLA Hours", t.sla_hours ?? "—"],
                    [
                        "Satisfaction",
                        t.satisfaction_rating
                            ? `${t.satisfaction_rating}/5`
                            : "—",
                    ],
                ].map(([k, v]) => (
                    <div key={k} className='bg-white/5 rounded-lg px-3 py-2'>
                        <div className='text-[10px] text-primary/40 uppercase'>
                            {k}
                        </div>
                        <div className='text-sm text-primary/80'>{v}</div>
                    </div>
                ))}
            </div>

            {/* Description */}
            <div className='bg-white/5 rounded-xl p-4'>
                <h4 className='text-xs text-primary/40 uppercase mb-2'>
                    Description
                </h4>
                <p className='text-sm text-primary/80 whitespace-pre-wrap'>
                    {t.description}
                </p>
            </div>

            {/* Replies */}
            <div>
                <h4 className='text-xs text-primary/40 uppercase mb-3'>
                    Conversation ({data.replies?.length || 0})
                </h4>
                <ReplyThread replies={data.replies} />
            </div>

            {/* Reply Form */}
            <div className='border-t border-white/10 pt-4 space-y-3'>
                <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder='Write a reply...'
                    rows={3}
                    className={inputClass}
                />
                <div className='flex items-center justify-between'>
                    <label className='flex items-center gap-2 text-xs text-primary/50 cursor-pointer'>
                        <input
                            type='checkbox'
                            checked={isInternal}
                            onChange={(e) => setIsInternal(e.target.checked)}
                            className='rounded'
                        />
                        Internal note (not visible to submitter)
                    </label>
                    <button
                        onClick={handleSendReply}
                        disabled={replyLoading || !replyText.trim()}
                        className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                    >
                        {replyLoading ? "Sending..." : "Send Reply"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// Category Management
// ═══════════════════════════════════════════════════════════
function CategoriesPanel() {
    const [cats, setCats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editCat, setEditCat] = useState(null); // null = list, {} = add, {id} = edit
    const [toast, setToast] = useState(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/support/categories", {
                params: {page: 1, limit: 100},
            });
            setCats(res.data?.data?.categories || []);
        } catch {
            setToast({message: "Failed to load categories", type: "error"});
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        const t = setTimeout(fetchCategories, 0);
        return () => clearTimeout(t);
    }, [fetchCategories]);

    const handleSave = async (form) => {
        try {
            if (form.id) {
                await api.put(`/admin/support/categories/${form.id}`, form);
                setToast({message: "Category updated", type: "success"});
            } else {
                await api.post("/admin/support/categories", form);
                setToast({message: "Category created", type: "success"});
            }
            setEditCat(null);
            fetchCategories();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Save failed",
                type: "error",
            });
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this category?")) return;
        try {
            await api.delete(`/admin/support/categories/${id}`);
            setToast({message: "Category deleted", type: "success"});
            fetchCategories();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Delete failed",
                type: "error",
            });
        }
    };

    if (editCat !== null) {
        return (
            <>
                {toast && <Toast {...toast} onClose={() => setToast(null)} />}
                <CategoryForm
                    initial={editCat}
                    onSave={handleSave}
                    onCancel={() => setEditCat(null)}
                />
            </>
        );
    }

    return (
        <>
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}
            <div className='flex items-center justify-between mb-4'>
                <h3 className='text-sm font-semibold text-primary/60'>
                    Support Categories
                </h3>
                <button
                    onClick={() => setEditCat({})}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 rounded-xl text-xs font-medium transition-colors'
                >
                    + Add Category
                </button>
            </div>
            {loading ? (
                <div className='text-center py-8 text-primary/30'>
                    Loading...
                </div>
            ) : (
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                <th className='pb-3 pr-4'>Name</th>
                                <th className='pb-3 pr-4'>Applicable To</th>
                                <th className='pb-3 pr-4'>Priority</th>
                                <th className='pb-3 pr-4'>SLA</th>
                                <th className='pb-3 pr-4'>Tickets</th>
                                <th className='pb-3 pr-4'>Active</th>
                                <th className='pb-3 text-right'>Actions</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-white/5'>
                            {cats.map((c) => (
                                <tr
                                    key={c.id}
                                    className='hover:bg-white/5 transition-colors'
                                >
                                    <td className='py-3 pr-4 font-medium'>
                                        {c.category_name}
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        {c.applicable_to}
                                    </td>
                                    <td className='py-3 pr-4'>
                                        <Badge
                                            value={c.priority_default}
                                            colors={PRIORITY_COLORS}
                                        />
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        {c.sla_hours}h
                                    </td>
                                    <td className='py-3 pr-4 text-primary/60'>
                                        {c.ticket_count || 0}
                                    </td>
                                    <td className='py-3 pr-4'>
                                        <span
                                            className={`text-xs font-medium ${c.is_active ? "text-green-400" : "text-red-400"}`}
                                        >
                                            {c.is_active ? "Yes" : "No"}
                                        </span>
                                    </td>
                                    <td className='py-3 text-right'>
                                        <button
                                            onClick={() => setEditCat(c)}
                                            className='text-xs text-blue-400 hover:text-blue-300 mr-3'
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(c.id)}
                                            className='text-xs text-red-400 hover:text-red-300'
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {cats.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className='text-center py-8 text-primary/30'
                                    >
                                        No categories found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}

// ── Category Form ────────────────────────────────────────
function CategoryForm({initial, onSave, onCancel}) {
    const [form, setForm] = useState({
        categoryName: initial?.category_name || "",
        description: initial?.description || "",
        applicableTo: initial?.applicable_to || "USER",
        priorityDefault: initial?.priority_default || "MEDIUM",
        slaHours: initial?.sla_hours ?? 24,
        isActive: initial?.is_active ?? true,
    });
    const set = (k, v) => setForm((p) => ({...p, [k]: v}));

    return (
        <div className='max-w-lg mx-auto space-y-4'>
            <button
                onClick={onCancel}
                className='text-xs text-primary/50 hover:text-primary/80 mb-2'
            >
                ← Back to list
            </button>
            <h3 className='text-sm font-semibold text-primary/60'>
                {initial?.id ? "Edit Category" : "New Category"}
            </h3>
            <div>
                <label className='block text-xs text-primary/40 mb-1'>
                    Name
                </label>
                <input
                    value={form.categoryName}
                    onChange={(e) => set("categoryName", e.target.value)}
                    className={inputClass}
                />
            </div>
            <div>
                <label className='block text-xs text-primary/40 mb-1'>
                    Description
                </label>
                <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    rows={2}
                    className={inputClass}
                />
            </div>
            <div className='grid grid-cols-2 gap-3'>
                <div>
                    <label className='block text-xs text-primary/40 mb-1'>
                        Applicable To
                    </label>
                    <select
                        value={form.applicableTo}
                        onChange={(e) => set("applicableTo", e.target.value)}
                        className={inputClass}
                    >
                        {["USER", "SHOP", "BANK", "ALL"].map((v) => (
                            <option key={v} value={v}>
                                {v}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className='block text-xs text-primary/40 mb-1'>
                        Default Priority
                    </label>
                    <select
                        value={form.priorityDefault}
                        onChange={(e) => set("priorityDefault", e.target.value)}
                        className={inputClass}
                    >
                        {["LOW", "MEDIUM", "HIGH"].map((v) => (
                            <option key={v} value={v}>
                                {v}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            <div className='grid grid-cols-2 gap-3'>
                <div>
                    <label className='block text-xs text-primary/40 mb-1'>
                        SLA Hours
                    </label>
                    <input
                        type='number'
                        value={form.slaHours}
                        onChange={(e) =>
                            set("slaHours", parseInt(e.target.value) || 24)
                        }
                        className={inputClass}
                    />
                </div>
                <div className='flex items-end pb-1'>
                    <label className='flex items-center gap-2 text-sm text-primary/60 cursor-pointer'>
                        <input
                            type='checkbox'
                            checked={form.isActive}
                            onChange={(e) => set("isActive", e.target.checked)}
                            className='rounded'
                        />
                        Active
                    </label>
                </div>
            </div>
            <div className='flex justify-end gap-3 pt-2'>
                <button
                    onClick={onCancel}
                    className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                >
                    Cancel
                </button>
                <button
                    onClick={() =>
                        onSave({
                            ...(initial?.id ? {id: initial.id} : {}),
                            ...form,
                        })
                    }
                    disabled={!form.categoryName.trim()}
                    className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                >
                    {initial?.id ? "Update" : "Create"}
                </button>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export function AdminSupportTab() {
    const [subTab, setSubTab] = useState("tickets");
    const SUB_TABS = [
        {id: "tickets", label: "Tickets"},
        {id: "categories", label: "Categories"},
    ];

    // ── Tickets state ────
    const [tickets, setTickets] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        totalPages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");
    const [stats, setStats] = useState(null);
    const [toast, setToast] = useState(null);

    // Detail
    const [viewTicket, setViewTicket] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [replyLoading, setReplyLoading] = useState(false);

    // Update modal
    const [updateModal, setUpdateModal] = useState(null);
    const [updateForm, setUpdateForm] = useState({});
    const [updateLoading, setUpdateLoading] = useState(false);

    // ── Fetch tickets ────
    const fetchTickets = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = {page, limit: 15};
                if (search) params.search = search;
                if (statusFilter) params.status = statusFilter;
                if (priorityFilter) params.priority = priorityFilter;
                const res = await api.get("/admin/support/tickets", {params});
                setTickets(res.data?.data?.tickets || []);
                setPagination(
                    res.data?.data?.pagination || {
                        page: 1,
                        total: 0,
                        totalPages: 1,
                    },
                );
            } catch {
                setToast({message: "Failed to load tickets", type: "error"});
            }
            setLoading(false);
        },
        [search, statusFilter, priorityFilter],
    );

    // ── Fetch stats ────
    const fetchStats = useCallback(async () => {
        try {
            const res = await api.get("/admin/support/tickets/stats");
            setStats(res.data?.data);
        } catch {
            /* silent */
        }
    }, []);

    useEffect(() => {
        const t = setTimeout(() => {
            fetchTickets();
            fetchStats();
        }, 0);
        return () => clearTimeout(t);
    }, [fetchTickets, fetchStats]);

    // ── View ticket detail ────
    const openTicketDetail = async (id) => {
        setViewLoading(true);
        try {
            const res = await api.get(`/admin/support/tickets/${id}`);
            setViewTicket(res.data?.data);
        } catch {
            setToast({message: "Failed to load ticket", type: "error"});
        }
        setViewLoading(false);
    };

    // ── Reply ────
    const handleReply = async (body) => {
        if (!viewTicket?.ticket?.id) return;
        setReplyLoading(true);
        try {
            await api.post(
                `/admin/support/tickets/${viewTicket.ticket.id}/reply`,
                body,
            );
            setToast({message: "Reply sent", type: "success"});
            // Refresh detail
            const res = await api.get(
                `/admin/support/tickets/${viewTicket.ticket.id}`,
            );
            setViewTicket(res.data?.data);
            fetchTickets(pagination.page);
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Reply failed",
                type: "error",
            });
        }
        setReplyLoading(false);
    };

    // ── Update ticket ────
    const handleUpdate = async () => {
        if (!updateModal) return;
        setUpdateLoading(true);
        try {
            await api.patch(
                `/admin/support/tickets/${updateModal}`,
                updateForm,
            );
            setToast({message: "Ticket updated", type: "success"});
            setUpdateModal(null);
            fetchTickets(pagination.page);
            fetchStats();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Update failed",
                type: "error",
            });
        }
        setUpdateLoading(false);
    };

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

            {subTab === "categories" ? (
                <CategoriesPanel />
            ) : (
                <>
                    {/* Stats */}
                    <StatsBar stats={stats} />

                    {/* Search & Filters */}
                    <div className='flex flex-wrap gap-3 items-center'>
                        <div className='relative flex-1 min-w-[200px]'>
                            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30' />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder='Search tickets...'
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={`${inputClass} w-auto min-w-[140px]`}
                        >
                            <option value=''>All Status</option>
                            {Object.keys(STATUS_COLORS).map((s) => (
                                <option key={s} value={s}>
                                    {s.replace(/_/g, " ")}
                                </option>
                            ))}
                        </select>
                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className={`${inputClass} w-auto min-w-[130px]`}
                        >
                            <option value=''>All Priority</option>
                            {Object.keys(PRIORITY_COLORS).map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Tickets Table */}
                    {loading ? (
                        <div className='text-center py-12 text-primary/30'>
                            Loading tickets...
                        </div>
                    ) : (
                        <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                                <thead>
                                    <tr className='border-b border-white/10 text-left text-xs text-primary/40 uppercase'>
                                        <th className='pb-3 pr-4'>Code</th>
                                        <th className='pb-3 pr-4'>Subject</th>
                                        <th className='pb-3 pr-4'>Type</th>
                                        <th className='pb-3 pr-4'>Status</th>
                                        <th className='pb-3 pr-4'>Priority</th>
                                        <th className='pb-3 pr-4'>Assigned</th>
                                        <th className='pb-3 pr-4'>Replies</th>
                                        <th className='pb-3 pr-4'>Created</th>
                                        <th className='pb-3 text-right'>
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className='divide-y divide-white/5'>
                                    {tickets.map((t) => (
                                        <tr
                                            key={t.id}
                                            className='hover:bg-white/5 transition-colors'
                                        >
                                            <td className='py-3 pr-4 font-mono text-xs text-primary/50'>
                                                {t.ticket_code}
                                            </td>
                                            <td className='py-3 pr-4 max-w-[200px] truncate'>
                                                {t.subject}
                                            </td>
                                            <td className='py-3 pr-4'>
                                                <Badge
                                                    value={t.submitted_by_type}
                                                    colors={TYPE_COLORS}
                                                />
                                            </td>
                                            <td className='py-3 pr-4'>
                                                <Badge
                                                    value={t.status}
                                                    colors={STATUS_COLORS}
                                                />
                                            </td>
                                            <td className='py-3 pr-4'>
                                                <Badge
                                                    value={t.priority}
                                                    colors={PRIORITY_COLORS}
                                                />
                                            </td>
                                            <td className='py-3 pr-4 text-primary/60 text-xs'>
                                                {t.assigned_name || "—"}
                                            </td>
                                            <td className='py-3 pr-4 text-primary/60'>
                                                {t.reply_count || 0}
                                            </td>
                                            <td className='py-3 pr-4 text-primary/50 text-xs'>
                                                {timeAgo(t.created_at)}
                                            </td>
                                            <td className='py-3 text-right space-x-2'>
                                                <button
                                                    onClick={() =>
                                                        openTicketDetail(t.id)
                                                    }
                                                    className='text-xs text-blue-400 hover:text-blue-300'
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setUpdateModal(t.id);
                                                        setUpdateForm({
                                                            status: t.status,
                                                            priority:
                                                                t.priority,
                                                        });
                                                    }}
                                                    className='text-xs text-yellow-400 hover:text-yellow-300'
                                                >
                                                    Update
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {tickets.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={9}
                                                className='text-center py-12 text-primary/30'
                                            >
                                                No tickets found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className='flex items-center justify-between pt-2'>
                            <span className='text-xs text-primary/40'>
                                Showing page {pagination.page} of{" "}
                                {pagination.totalPages} ({pagination.total}{" "}
                                total)
                            </span>
                            <div className='flex gap-1'>
                                {Array.from(
                                    {
                                        length: Math.min(
                                            pagination.totalPages,
                                            7,
                                        ),
                                    },
                                    (_, i) => i + 1,
                                ).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => fetchTickets(p)}
                                        className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === pagination.page ? "bg-red-500 text-white" : "bg-white/5 text-primary/50 hover:bg-white/10"}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Detail Modal */}
                    <Modal
                        open={!!viewTicket}
                        onClose={() => setViewTicket(null)}
                        title={`Ticket ${viewTicket?.ticket?.ticket_code || ""}`}
                        wide
                    >
                        {viewLoading ? (
                            <div className='text-center py-8 text-primary/30'>
                                Loading...
                            </div>
                        ) : (
                            <TicketDetailView
                                data={viewTicket}
                                onReply={handleReply}
                                replyLoading={replyLoading}
                            />
                        )}
                    </Modal>

                    {/* Update Modal */}
                    <Modal
                        open={!!updateModal}
                        onClose={() => setUpdateModal(null)}
                        title='Update Ticket'
                    >
                        <div className='space-y-4'>
                            <div>
                                <label className='block text-xs text-primary/40 mb-1'>
                                    Status
                                </label>
                                <select
                                    value={updateForm.status || ""}
                                    onChange={(e) =>
                                        setUpdateForm((p) => ({
                                            ...p,
                                            status: e.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                >
                                    {Object.keys(STATUS_COLORS).map((s) => (
                                        <option key={s} value={s}>
                                            {s.replace(/_/g, " ")}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className='block text-xs text-primary/40 mb-1'>
                                    Priority
                                </label>
                                <select
                                    value={updateForm.priority || ""}
                                    onChange={(e) =>
                                        setUpdateForm((p) => ({
                                            ...p,
                                            priority: e.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                >
                                    {Object.keys(PRIORITY_COLORS).map((p) => (
                                        <option key={p} value={p}>
                                            {p}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='flex justify-end gap-3 pt-2'>
                                <button
                                    onClick={() => setUpdateModal(null)}
                                    className='px-4 py-2 border border-white/10 rounded-xl text-sm hover:bg-white/5 transition-colors'
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdate}
                                    disabled={updateLoading}
                                    className='px-5 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors'
                                >
                                    {updateLoading
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </Modal>
                </>
            )}
        </div>
    );
}
