"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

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

const SUB_TABS = [
    "logs",
    "login-attempts",
    "security-alerts",
    "blacklist",
    "sessions",
    "db-health",
];

// ═══════════════════════════════════════════════════════════════
export function AdminAuditTab() {
    const [subTab, setSubTab] = useState("logs");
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
            <div className='flex flex-wrap gap-2'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t}
                        onClick={() => setSubTab(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${subTab === t ? "bg-red-500 text-white" : "bg-surface border border-white/10 hover:bg-white/10"}`}
                    >
                        {t === "logs"
                            ? "Audit Logs"
                            : t === "login-attempts"
                              ? "Login Attempts"
                              : t === "security-alerts"
                                ? "Security Alerts"
                                : t === "blacklist"
                                  ? "Blacklist"
                                  : t === "sessions"
                                    ? "Sessions"
                                    : "DB Health"}
                    </button>
                ))}
            </div>

            {subTab === "logs" && <AuditLogsView setToast={setToast} />}
            {subTab === "login-attempts" && (
                <LoginAttemptsView setToast={setToast} />
            )}
            {subTab === "security-alerts" && (
                <SecurityAlertsView setToast={setToast} />
            )}
            {subTab === "blacklist" && <BlacklistView setToast={setToast} />}
            {subTab === "sessions" && <SessionsView setToast={setToast} />}
            {subTab === "db-health" && <DbHealthView setToast={setToast} />}
        </div>
    );
}

// ── Audit Logs ──────────────────────────────────────────────
function AuditLogsView({setToast}) {
    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [actionType, setActionType] = useState("");
    const [selectedLog, setSelectedLog] = useState(null);

    const fetchLogs = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({page, limit: 20});
                if (search) params.set("search", search);
                if (actionType) params.set("actionType", actionType);
                const res = await api.get(`/admin/audit/logs?${params}`);
                setLogs(res.data.logs || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({message: "Failed to load audit logs", type: "error"});
            } finally {
                setLoading(false);
            }
        },
        [search, actionType, setToast],
    );

    useEffect(() => {
        fetchLogs(1);
    }, [fetchLogs]);
    useEffect(() => {
        const t = setTimeout(() => fetchLogs(1), 400);
        return () => clearTimeout(t);
    }, [search]); // eslint-disable-line

    const viewDetail = async (logId) => {
        try {
            const res = await api.get(`/admin/audit/logs/${logId}`);
            setSelectedLog(res.data);
        } catch {
            setToast({message: "Failed to load details", type: "error"});
        }
    };

    const {page, totalPages, total} = pagination;
    return (
        <div className='space-y-4'>
            <div className='flex flex-col sm:flex-row gap-3'>
                <div className='relative flex-1'>
                    <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary w-4 h-4' />
                    <input
                        type='text'
                        placeholder='Search logs...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className='w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                    />
                </div>
                <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value=''>All Actions</option>
                    {[
                        "LOGIN",
                        "LOGOUT",
                        "CREATE",
                        "UPDATE",
                        "DELETE",
                        "APPROVE",
                        "REJECT",
                        "SUSPEND",
                        "RESOLVE",
                        "EXPORT",
                    ].map((a) => (
                        <option key={a} value={a}>
                            {a}
                        </option>
                    ))}
                </select>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Action</th>
                                <th className='p-4 font-medium'>Admin</th>
                                <th className='p-4 font-medium'>Entity</th>
                                <th className='p-4 font-medium'>IP</th>
                                <th className='p-4 font-medium'>Time</th>
                                <th className='p-4 font-medium text-right'>
                                    View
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
                                        {[...Array(6)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No logs found
                                    </td>
                                </tr>
                            ) : (
                                logs.map((l) => (
                                    <tr
                                        key={l.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <span className='px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium'>
                                                {l.actionType || l.action_type}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {l.adminName || l.admin_name || "—"}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {l.entityType ||
                                                l.entity_type ||
                                                "—"}
                                        </td>
                                        <td className='p-4 text-sm font-mono text-text-secondary'>
                                            {l.ipAddress || l.ip_address || "—"}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDateTime(
                                                l.createdAt || l.created_at,
                                            )}
                                        </td>
                                        <td className='p-4 text-right'>
                                            <button
                                                onClick={() => viewDetail(l.id)}
                                                className='text-red-400 hover:underline text-sm'
                                            >
                                                Details
                                            </button>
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
                                onClick={() => fetchLogs(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => fetchLogs(page + 1)}
                                disabled={page >= totalPages}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
            <Modal
                open={!!selectedLog}
                onClose={() => setSelectedLog(null)}
                title='Audit Log Detail'
                wide
            >
                {selectedLog && (
                    <div className='space-y-4'>
                        <div className='grid grid-cols-2 gap-4'>
                            {[
                                {
                                    label: "Action",
                                    value:
                                        selectedLog.actionType ||
                                        selectedLog.action_type,
                                },
                                {
                                    label: "Admin",
                                    value:
                                        selectedLog.adminName ||
                                        selectedLog.admin_name,
                                },
                                {
                                    label: "Entity Type",
                                    value:
                                        selectedLog.entityType ||
                                        selectedLog.entity_type,
                                },
                                {
                                    label: "Entity ID",
                                    value:
                                        selectedLog.entityId ||
                                        selectedLog.entity_id,
                                },
                                {
                                    label: "IP Address",
                                    value:
                                        selectedLog.ipAddress ||
                                        selectedLog.ip_address,
                                },
                                {
                                    label: "Time",
                                    value: formatDateTime(
                                        selectedLog.createdAt ||
                                            selectedLog.created_at,
                                    ),
                                },
                            ].map((f) => (
                                <div
                                    key={f.label}
                                    className='bg-background rounded-xl p-3'
                                >
                                    <p className='text-text-secondary text-xs'>
                                        {f.label}
                                    </p>
                                    <p className='font-medium text-sm mt-0.5'>
                                        {f.value || "—"}
                                    </p>
                                </div>
                            ))}
                        </div>
                        {selectedLog.details && (
                            <div className='bg-background rounded-xl p-4'>
                                <p className='text-text-secondary text-xs mb-1'>
                                    Details
                                </p>
                                <pre className='text-sm whitespace-pre-wrap break-all'>
                                    {typeof selectedLog.details === "string"
                                        ? selectedLog.details
                                        : JSON.stringify(
                                              selectedLog.details,
                                              null,
                                              2,
                                          )}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}

// ── Login Attempts ──────────────────────────────────────────
function LoginAttemptsView({setToast}) {
    const [attempts, setAttempts] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");

    const fetchAttempts = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({page, limit: 20});
                if (statusFilter) params.set("status", statusFilter);
                const res = await api.get(
                    `/admin/audit/login-attempts?${params}`,
                );
                setAttempts(res.data.attempts || res.data.loginAttempts || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load login attempts",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [statusFilter, setToast],
    );

    useEffect(() => {
        fetchAttempts(1);
    }, [fetchAttempts]);

    const {page, totalPages, total} = pagination;
    return (
        <div className='space-y-4'>
            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
            >
                <option value=''>All</option>
                <option value='SUCCESS'>Success</option>
                <option value='FAILED'>Failed</option>
            </select>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Entity</th>
                                <th className='p-4 font-medium'>Email/Phone</th>
                                <th className='p-4 font-medium'>Status</th>
                                <th className='p-4 font-medium'>IP</th>
                                <th className='p-4 font-medium'>User Agent</th>
                                <th className='p-4 font-medium'>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr
                                        key={i}
                                        className='border-t border-white/5'
                                    >
                                        {[...Array(6)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : attempts.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No login attempts found
                                    </td>
                                </tr>
                            ) : (
                                attempts.map((a, i) => (
                                    <tr
                                        key={a.id || i}
                                        className='border-t border-white/5 hover:bg-white/5'
                                    >
                                        <td className='p-4 text-sm'>
                                            {a.entityType ||
                                                a.entity_type ||
                                                "—"}
                                        </td>
                                        <td className='p-4 text-sm'>
                                            {a.email ||
                                                a.phone ||
                                                a.identifier ||
                                                "—"}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${a.status === "SUCCESS" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                                            >
                                                {a.status}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm font-mono text-text-secondary'>
                                            {a.ipAddress || a.ip_address || "—"}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary max-w-40 truncate'>
                                            {a.userAgent || a.user_agent || "—"}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDateTime(
                                                a.createdAt || a.created_at,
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
                                onClick={() => fetchAttempts(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => fetchAttempts(page + 1)}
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

// ── Security Alerts ─────────────────────────────────────────
function SecurityAlertsView({setToast}) {
    const [alerts, setAlerts] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });
    const [loading, setLoading] = useState(true);

    const fetchAlerts = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const res = await api.get(
                    `/admin/audit/security-alerts?page=${page}&limit=20`,
                );
                setAlerts(res.data.alerts || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({message: "Failed to load alerts", type: "error"});
            } finally {
                setLoading(false);
            }
        },
        [setToast],
    );

    useEffect(() => {
        fetchAlerts(1);
    }, [fetchAlerts]);

    const resolveAlert = async (alertId) => {
        try {
            await api.post(`/admin/audit/security-alerts/${alertId}/resolve`, {
                resolution: "Acknowledged",
            });
            setToast({message: "Alert resolved", type: "success"});
            fetchAlerts(pagination.page);
        } catch {
            setToast({message: "Failed to resolve", type: "error"});
        }
    };

    const {page, totalPages, total} = pagination;
    return (
        <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full'>
                    <thead>
                        <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                            <th className='p-4 font-medium'>Alert Type</th>
                            <th className='p-4 font-medium'>Severity</th>
                            <th className='p-4 font-medium'>Description</th>
                            <th className='p-4 font-medium'>Status</th>
                            <th className='p-4 font-medium'>Time</th>
                            <th className='p-4 font-medium text-right'>
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className='border-t border-white/5'>
                                    {[...Array(6)].map((_, j) => (
                                        <td key={j} className='p-4'>
                                            <div className='h-4 bg-white/5 rounded animate-pulse' />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : alerts.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className='p-12 text-center text-text-secondary'
                                >
                                    No security alerts
                                </td>
                            </tr>
                        ) : (
                            alerts.map((a) => (
                                <tr
                                    key={a.id}
                                    className='border-t border-white/5 hover:bg-white/5'
                                >
                                    <td className='p-4 text-sm font-medium'>
                                        {a.alertType || a.alert_type || "—"}
                                    </td>
                                    <td className='p-4'>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${a.severity === "CRITICAL" ? "bg-red-500/20 text-red-400" : a.severity === "HIGH" ? "bg-orange-500/20 text-orange-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                        >
                                            {a.severity}
                                        </span>
                                    </td>
                                    <td className='p-4 text-sm max-w-64 truncate'>
                                        {a.description || "—"}
                                    </td>
                                    <td className='p-4'>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${a.status === "RESOLVED" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                                        >
                                            {a.status}
                                        </span>
                                    </td>
                                    <td className='p-4 text-sm text-text-secondary'>
                                        {formatDateTime(
                                            a.createdAt || a.created_at,
                                        )}
                                    </td>
                                    <td className='p-4 text-right'>
                                        {a.status !== "RESOLVED" && (
                                            <button
                                                onClick={() =>
                                                    resolveAlert(a.id)
                                                }
                                                className='text-green-400 hover:underline text-sm'
                                            >
                                                Resolve
                                            </button>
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
                            onClick={() => fetchAlerts(page - 1)}
                            disabled={page <= 1}
                            className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => fetchAlerts(page + 1)}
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

// ── Blacklist ───────────────────────────────────────────────
function BlacklistView({setToast}) {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [addType, setAddType] = useState("IP");
    const [addValue, setAddValue] = useState("");
    const [addReason, setAddReason] = useState("");
    const [addLoading, setAddLoading] = useState(false);

    const fetchBlacklist = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/audit/blacklist");
            setEntries(res.data.entries || res.data.blacklist || []);
        } catch {
            setToast({message: "Failed to load blacklist", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchBlacklist();
    }, [fetchBlacklist]);

    const addEntry = async () => {
        if (!addValue.trim()) return;
        setAddLoading(true);
        try {
            await api.post("/admin/audit/blacklist", {
                type: addType,
                value: addValue,
                reason: addReason,
            });
            setToast({message: "Entry added", type: "success"});
            setShowAdd(false);
            setAddValue("");
            setAddReason("");
            fetchBlacklist();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setAddLoading(false);
        }
    };

    const removeEntry = async (id) => {
        try {
            await api.request(`/admin/audit/blacklist/${id}`, {
                method: "DELETE",
            });
            setToast({message: "Entry removed", type: "success"});
            fetchBlacklist();
        } catch {
            setToast({message: "Failed to remove", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => setShowAdd(true)}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + Add to Blacklist
                </button>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='overflow-x-auto'>
                    <table className='w-full'>
                        <thead>
                            <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                <th className='p-4 font-medium'>Type</th>
                                <th className='p-4 font-medium'>Value</th>
                                <th className='p-4 font-medium'>Reason</th>
                                <th className='p-4 font-medium'>Added</th>
                                <th className='p-4 font-medium text-right'>
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(3)].map((_, i) => (
                                    <tr
                                        key={i}
                                        className='border-t border-white/5'
                                    >
                                        {[...Array(5)].map((_, j) => (
                                            <td key={j} className='p-4'>
                                                <div className='h-4 bg-white/5 rounded animate-pulse' />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : entries.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className='p-12 text-center text-text-secondary'
                                    >
                                        No blacklist entries
                                    </td>
                                </tr>
                            ) : (
                                entries.map((e) => (
                                    <tr
                                        key={e.id}
                                        className='border-t border-white/5 hover:bg-white/5'
                                    >
                                        <td className='p-4'>
                                            <span className='px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full text-xs'>
                                                {e.type}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm font-mono'>
                                            {e.value}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {e.reason || "—"}
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {formatDateTime(
                                                e.createdAt || e.created_at,
                                            )}
                                        </td>
                                        <td className='p-4 text-right'>
                                            <button
                                                onClick={() =>
                                                    removeEntry(e.id)
                                                }
                                                className='text-red-400 hover:underline text-sm'
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <Modal
                open={showAdd}
                onClose={() => setShowAdd(false)}
                title='Add to Blacklist'
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Type
                        </label>
                        <select
                            value={addType}
                            onChange={(e) => setAddType(e.target.value)}
                            className={inputClass}
                        >
                            <option value='IP'>IP Address</option>
                            <option value='EMAIL'>Email</option>
                            <option value='PHONE'>Phone</option>
                        </select>
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Value
                        </label>
                        <input
                            value={addValue}
                            onChange={(e) => setAddValue(e.target.value)}
                            placeholder='e.g. 192.168.1.1'
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Reason
                        </label>
                        <textarea
                            value={addReason}
                            onChange={(e) => setAddReason(e.target.value)}
                            placeholder='Reason for blacklisting'
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowAdd(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={addEntry}
                            disabled={!addValue.trim() || addLoading}
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {addLoading ? "Adding..." : "Add"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── Sessions ────────────────────────────────────────────────
function SessionsView({setToast}) {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSessions = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/audit/sessions");
            setSessions(res.data.sessions || []);
        } catch {
            setToast({message: "Failed to load sessions", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchSessions();
    }, [fetchSessions]);

    const killSession = async (sessionId) => {
        try {
            await api.request(`/admin/audit/sessions/${sessionId}`, {
                method: "DELETE",
            });
            setToast({message: "Session terminated", type: "success"});
            fetchSessions();
        } catch {
            setToast({message: "Failed to kill session", type: "error"});
        }
    };

    return (
        <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full'>
                    <thead>
                        <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                            <th className='p-4 font-medium'>Entity</th>
                            <th className='p-4 font-medium'>Type</th>
                            <th className='p-4 font-medium'>IP</th>
                            <th className='p-4 font-medium'>Last Active</th>
                            <th className='p-4 font-medium'>Expires</th>
                            <th className='p-4 font-medium text-right'>
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className='border-t border-white/5'>
                                    {[...Array(6)].map((_, j) => (
                                        <td key={j} className='p-4'>
                                            <div className='h-4 bg-white/5 rounded animate-pulse' />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : sessions.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className='p-12 text-center text-text-secondary'
                                >
                                    No active sessions
                                </td>
                            </tr>
                        ) : (
                            sessions.map((s) => (
                                <tr
                                    key={s.id}
                                    className='border-t border-white/5 hover:bg-white/5'
                                >
                                    <td className='p-4 text-sm font-medium'>
                                        {s.entityName ||
                                            s.entity_name ||
                                            s.email ||
                                            "—"}
                                    </td>
                                    <td className='p-4'>
                                        <span className='px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs'>
                                            {s.entityType || s.entity_type}
                                        </span>
                                    </td>
                                    <td className='p-4 text-sm font-mono text-text-secondary'>
                                        {s.ipAddress || s.ip_address || "—"}
                                    </td>
                                    <td className='p-4 text-sm text-text-secondary'>
                                        {formatDateTime(
                                            s.lastActivity || s.last_activity,
                                        )}
                                    </td>
                                    <td className='p-4 text-sm text-text-secondary'>
                                        {formatDateTime(
                                            s.expiresAt || s.expires_at,
                                        )}
                                    </td>
                                    <td className='p-4 text-right'>
                                        <button
                                            onClick={() => killSession(s.id)}
                                            className='text-red-400 hover:underline text-sm'
                                        >
                                            Kill
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ── Database Health ─────────────────────────────────────────
function DbHealthView({setToast}) {
    const [health, setHealth] = useState(null);
    const [backup, setBackup] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const [healthRes, backupRes] = await Promise.all([
                    api.get("/admin/audit/database-health"),
                    api.get("/admin/audit/backup-status").catch(() => null),
                ]);
                setHealth(healthRes.data);
                if (backupRes) setBackup(backupRes.data);
            } catch {
                setToast({
                    message: "Failed to load health data",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        })();
    }, [setToast]);

    if (loading)
        return (
            <div className='grid grid-cols-2 gap-4'>
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className='h-28 bg-surface border border-white/10 rounded-2xl animate-pulse'
                    />
                ))}
            </div>
        );

    return (
        <div className='space-y-6'>
            {health && (
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[
                        {
                            label: "DB Size",
                            value:
                                health.databaseSize ||
                                health.database_size ||
                                "—",
                        },
                        {
                            label: "Active Connections",
                            value:
                                health.activeConnections ||
                                health.active_connections ||
                                0,
                        },
                        {label: "Uptime", value: health.uptime || "—"},
                        {
                            label: "Status",
                            value: health.status || "OK",
                            color:
                                health.status === "HEALTHY" || !health.status
                                    ? "text-green-400"
                                    : "text-red-400",
                        },
                    ].map((s) => (
                        <div
                            key={s.label}
                            className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'
                        >
                            <p className='text-text-secondary text-sm'>
                                {s.label}
                            </p>
                            <p
                                className={`text-xl font-bold mt-1 ${s.color || ""}`}
                            >
                                {s.value}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {health?.tables && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Table Sizes</h3>
                    <div className='space-y-2'>
                        {(Array.isArray(health.tables)
                            ? health.tables
                            : []
                        ).map((t, i) => (
                            <div
                                key={i}
                                className='flex items-center justify-between p-2 bg-background rounded-xl text-sm'
                            >
                                <span className='font-mono'>
                                    {t.tableName || t.table_name}
                                </span>
                                <div className='flex items-center gap-4 text-text-secondary'>
                                    <span>
                                        {t.rowCount || t.row_count || 0} rows
                                    </span>
                                    <span>{t.size || "—"}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {backup && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold mb-4'>Backup Status</h3>
                    <div className='grid grid-cols-2 gap-4'>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>
                                Last Backup
                            </p>
                            <p className='font-medium text-sm mt-0.5'>
                                {formatDateTime(
                                    backup.lastBackup || backup.last_backup,
                                )}
                            </p>
                        </div>
                        <div className='bg-background rounded-xl p-3'>
                            <p className='text-text-secondary text-xs'>
                                Status
                            </p>
                            <p className='font-medium text-sm mt-0.5'>
                                {backup.status || "—"}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
