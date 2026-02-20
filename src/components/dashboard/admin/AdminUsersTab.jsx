"use client";

import {useState, useEffect, useCallback} from "react";
import api, {BASE_URL} from "@/services/api";
import {SearchIcon, PlusIcon, XIcon} from "@/components/dashboard/shared";

// Server root URL for static assets (uploads)
const SERVER_URL = BASE_URL.replace(/\/api\/v1$/, "");

// ─── Status helpers ──────────────────────────────────────
const STATUS_COLORS = {
    ACTIVE: "text-green-400 bg-green-500/20",
    PENDING_VERIFICATION: "text-blue-400 bg-blue-500/20",
    SUSPENDED: "text-yellow-400 bg-yellow-500/20",
    BANNED: "text-red-400 bg-red-500/20",
    DEACTIVATED: "text-gray-400 bg-gray-500/20",
};

const TIER_COLORS = {
    EXCELLENT: "text-green-400",
    VERY_GOOD: "text-emerald-400",
    GOOD: "text-blue-400",
    FAIR: "text-yellow-400",
    POOR: "text-orange-400",
    VERY_POOR: "text-red-400",
};

const getStatusColor = (s) =>
    STATUS_COLORS[s] || "text-gray-400 bg-gray-500/20";
const getTierColor = (t) => TIER_COLORS[t] || "text-gray-400";

// ─── Reusable Modal Wrapper ──────────────────────────────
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

// ─── Form Input ──────────────────────────────────────────
function FormField({label, children, required}) {
    return (
        <div>
            <label className='block text-sm font-medium text-text-secondary mb-1'>
                {label} {required && <span className='text-red-400'>*</span>}
            </label>
            {children}
        </div>
    );
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

// ─── Main Component ──────────────────────────────────────
export function AdminUsersTab() {
    // List state
    const [users, setUsers] = useState([]);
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
    const [sortOrder, setSortOrder] = useState("DESC");

    // Modal state
    const [viewUser, setViewUser] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [suspendUser, setSuspendUser] = useState(null);
    const [deleteUser, setDeleteUser] = useState(null);

    // Action loading
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState("");
    const [actionSuccess, setActionSuccess] = useState("");

    // ─── Fetch Users ─────────────────────────────────────
    const fetchUsers = useCallback(
        async (page = 1) => {
            setLoading(true);
            const params = new URLSearchParams({
                page: page.toString(),
                limit: "20",
                sortBy,
                sortOrder,
            });
            if (searchQuery) params.set("search", searchQuery);
            if (statusFilter) params.set("status", statusFilter);

            const {data, error} = await api.get(
                `/admin/users?${params.toString()}`,
            );
            if (!error && data?.data) {
                setUsers(data.data.users || []);
                setPagination(
                    data.data.pagination || {
                        page: 1,
                        limit: 20,
                        total: 0,
                        totalPages: 1,
                    },
                );
            } else if (error) {
                setActionError(error);
            }
            setLoading(false);
        },
        [searchQuery, statusFilter, sortBy, sortOrder],
    );

    useEffect(() => {
        const timer = setTimeout(() => fetchUsers(1), 300);
        return () => clearTimeout(timer);
    }, [fetchUsers]);

    // ─── View User Details ───────────────────────────────
    const handleView = async (userId) => {
        setViewLoading(true);
        setViewUser({id: userId});
        const {data, error} = await api.get(`/admin/users/${userId}`);
        if (!error && data?.data) {
            setViewUser(data.data);
        } else {
            setViewUser(null);
            setActionError(error || "Failed to load user details");
        }
        setViewLoading(false);
    };

    // ─── Create User ────────────────────────────────────
    const handleCreate = async (formData) => {
        setActionLoading(true);
        setActionError("");
        const {data, error} = await api.post("/admin/users", formData);
        setActionLoading(false);
        if (error) {
            setActionError(error);
            return false;
        }
        setActionSuccess("User created successfully");
        setShowCreate(false);
        fetchUsers(pagination.page);
        setTimeout(() => setActionSuccess(""), 3000);
        return true;
    };

    // ─── Update User ────────────────────────────────────
    const handleUpdate = async (userId, formData) => {
        setActionLoading(true);
        setActionError("");
        const {data, error} = await api.put(`/admin/users/${userId}`, formData);
        setActionLoading(false);
        if (error) {
            setActionError(error);
            return false;
        }
        setActionSuccess("User updated successfully");
        setEditUser(null);
        fetchUsers(pagination.page);
        setTimeout(() => setActionSuccess(""), 3000);
        return true;
    };

    // ─── Suspend User ───────────────────────────────────
    const handleSuspend = async (userId, reason, durationDays) => {
        setActionLoading(true);
        setActionError("");
        const {data, error} = await api.post(`/admin/users/${userId}/suspend`, {
            reason,
            durationDays,
        });
        setActionLoading(false);
        if (error) {
            setActionError(error);
            return false;
        }
        setActionSuccess("User suspended successfully");
        setSuspendUser(null);
        fetchUsers(pagination.page);
        setTimeout(() => setActionSuccess(""), 3000);
        return true;
    };

    // ─── Unsuspend User ─────────────────────────────────
    const handleUnsuspend = async (userId) => {
        setActionLoading(true);
        setActionError("");
        const {data, error} = await api.post(
            `/admin/users/${userId}/unsuspend`,
            {},
        );
        setActionLoading(false);
        if (error) {
            setActionError(error);
            return false;
        }
        setActionSuccess("User unsuspended successfully");
        fetchUsers(pagination.page);
        setTimeout(() => setActionSuccess(""), 3000);
        return true;
    };

    // ─── Delete User ────────────────────────────────────
    const handleDelete = async (userId, reason) => {
        setActionLoading(true);
        setActionError("");
        const {data, error} = await api.request(`/admin/users/${userId}`, {
            method: "DELETE",
            body: {reason},
        });
        setActionLoading(false);
        if (error) {
            setActionError(error);
            return false;
        }
        setActionSuccess("User deleted successfully");
        setDeleteUser(null);
        fetchUsers(pagination.page);
        setTimeout(() => setActionSuccess(""), 3000);
        return true;
    };

    return (
        <div className='space-y-6'>
            {/* Success / Error Toast */}
            {actionSuccess && (
                <div className='p-4 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-medium'>
                    {actionSuccess}
                </div>
            )}
            {actionError &&
                !viewUser &&
                !editUser &&
                !showCreate &&
                !suspendUser &&
                !deleteUser && (
                    <div className='p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium'>
                        {actionError}
                        <button
                            onClick={() => setActionError("")}
                            className='ml-2 underline'
                        >
                            Dismiss
                        </button>
                    </div>
                )}

            {/* Top Bar: Search + Filters + Add */}
            <div className='flex flex-col sm:flex-row gap-4'>
                <div className='flex-1 relative'>
                    <input
                        type='text'
                        placeholder='Search by name, email, phone, username...'
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none'
                    />
                    <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                        <SearchIcon />
                    </div>
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                >
                    <option value=''>All Statuses</option>
                    <option value='ACTIVE'>Active</option>
                    <option value='PENDING_VERIFICATION'>
                        Pending Verification
                    </option>
                    <option value='SUSPENDED'>Suspended</option>
                    <option value='BANNED'>Banned</option>
                    <option value='DEACTIVATED'>Deactivated</option>
                </select>
                <button
                    onClick={() => setShowCreate(true)}
                    className='flex items-center gap-2 px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition-colors text-sm whitespace-nowrap'
                >
                    <PlusIcon /> Add User
                </button>
            </div>

            {/* Stats Bar */}
            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-xl border border-white/10 p-4'>
                    <p className='text-text-secondary text-xs'>Total</p>
                    <p className='text-2xl font-bold mt-1'>
                        {pagination.total}
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-xl border border-white/10 p-4'>
                    <p className='text-text-secondary text-xs'>Page</p>
                    <p className='text-2xl font-bold mt-1'>
                        {pagination.page} / {pagination.totalPages || 1}
                    </p>
                </div>
                <div className='dashboard-card bg-surface rounded-xl border border-white/10 p-4'>
                    <p className='text-text-secondary text-xs'>Showing</p>
                    <p className='text-2xl font-bold mt-1'>{users.length}</p>
                </div>
                <div className='dashboard-card bg-surface rounded-xl border border-white/10 p-4'>
                    <p className='text-text-secondary text-xs'>Sort</p>
                    <select
                        value={`${sortBy}-${sortOrder}`}
                        onChange={(e) => {
                            const [s, o] = e.target.value.split("-");
                            setSortBy(s);
                            setSortOrder(o);
                        }}
                        className='mt-1 bg-transparent text-sm font-medium focus:outline-none cursor-pointer'
                    >
                        <option value='created_at-DESC'>Newest First</option>
                        <option value='created_at-ASC'>Oldest First</option>
                        <option value='first_name-ASC'>Name A-Z</option>
                        <option value='first_name-DESC'>Name Z-A</option>
                        <option value='credit_score-DESC'>
                            Score High→Low
                        </option>
                        <option value='credit_score-ASC'>Score Low→High</option>
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                {loading ? (
                    <div className='flex items-center justify-center py-20'>
                        <div className='w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                ) : users.length === 0 ? (
                    <div className='text-center py-20 text-text-secondary'>
                        <p className='text-lg font-medium'>No users found</p>
                        <p className='text-sm mt-1'>
                            Try adjusting your search or filters
                        </p>
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                    <th className='p-4 font-medium'>User</th>
                                    <th className='p-4 font-medium'>Contact</th>
                                    <th className='p-4 font-medium'>Credit</th>
                                    <th className='p-4 font-medium'>Dues</th>
                                    <th className='p-4 font-medium'>Status</th>
                                    <th className='p-4 font-medium'>Joined</th>
                                    <th className='p-4 font-medium text-right'>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4'>
                                            <div className='flex items-center gap-3'>
                                                <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shrink-0'>
                                                    {(user.first_name || "?")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                                <div className='min-w-0'>
                                                    <p className='font-medium truncate'>
                                                        {user.first_name}{" "}
                                                        {user.last_name}
                                                    </p>
                                                    {user.username && (
                                                        <p className='text-xs text-text-secondary'>
                                                            @{user.username}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className='p-4'>
                                            <p className='text-sm truncate'>
                                                {user.email}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {user.phone}
                                            </p>
                                        </td>
                                        <td className='p-4'>
                                            <span className='font-bold'>
                                                {user.credit_score ?? "—"}
                                            </span>
                                            {user.credit_tier && (
                                                <span
                                                    className={`ml-2 text-xs font-medium ${getTierColor(user.credit_tier)}`}
                                                >
                                                    {user.credit_tier}
                                                </span>
                                            )}
                                        </td>
                                        <td className='p-4'>
                                            <p className='text-sm'>
                                                {user.active_dues || 0} active
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                ৳
                                                {Number(
                                                    user.pending_amount || 0,
                                                ).toLocaleString()}
                                            </p>
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}
                                            >
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className='p-4 text-sm text-text-secondary'>
                                            {user.created_at
                                                ? new Date(
                                                      user.created_at,
                                                  ).toLocaleDateString()
                                                : "—"}
                                        </td>
                                        <td className='p-4'>
                                            <div className='flex gap-2 justify-end'>
                                                <button
                                                    onClick={() =>
                                                        handleView(user.id)
                                                    }
                                                    className='px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30 transition-colors'
                                                    title='View Details'
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setEditUser(user)
                                                    }
                                                    className='px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium hover:bg-purple-500/30 transition-colors'
                                                    title='Edit User'
                                                >
                                                    Edit
                                                </button>
                                                {user.status === "SUSPENDED" ? (
                                                    <button
                                                        onClick={() =>
                                                            handleUnsuspend(
                                                                user.id,
                                                            )
                                                        }
                                                        className='px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors'
                                                    >
                                                        Unsuspend
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() =>
                                                            setSuspendUser(user)
                                                        }
                                                        className='px-3 py-1.5 bg-yellow-500/20 text-yellow-400 rounded-lg text-xs font-medium hover:bg-yellow-500/30 transition-colors'
                                                    >
                                                        Suspend
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() =>
                                                        setDeleteUser(user)
                                                    }
                                                    className='px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30 transition-colors'
                                                    title='Delete User'
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/10'>
                        <p className='text-sm text-text-secondary'>
                            Showing{" "}
                            {(pagination.page - 1) * pagination.limit + 1}–
                            {Math.min(
                                pagination.page * pagination.limit,
                                pagination.total,
                            )}{" "}
                            of {pagination.total}
                        </p>
                        <div className='flex gap-2'>
                            <button
                                disabled={!pagination.hasPrev}
                                onClick={() => fetchUsers(pagination.page - 1)}
                                className='px-4 py-2 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm'
                            >
                                Prev
                            </button>
                            {Array.from(
                                {length: Math.min(5, pagination.totalPages)},
                                (_, i) => {
                                    let pageNum;
                                    if (pagination.totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (pagination.page <= 3) {
                                        pageNum = i + 1;
                                    } else if (
                                        pagination.page >=
                                        pagination.totalPages - 2
                                    ) {
                                        pageNum = pagination.totalPages - 4 + i;
                                    } else {
                                        pageNum = pagination.page - 2 + i;
                                    }
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => fetchUsers(pageNum)}
                                            className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                                                pageNum === pagination.page
                                                    ? "bg-red-500 text-white"
                                                    : "bg-surface-light hover:bg-white/10"
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                },
                            )}
                            <button
                                disabled={!pagination.hasNext}
                                onClick={() => fetchUsers(pagination.page + 1)}
                                className='px-4 py-2 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ─── VIEW USER DETAIL MODAL ─────────────────── */}
            <Modal
                open={!!viewUser}
                onClose={() => setViewUser(null)}
                title='User Details'
                wide
            >
                {viewLoading ? (
                    <div className='flex items-center justify-center py-16'>
                        <div className='w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                ) : viewUser?.user ? (
                    <ViewUserContent data={viewUser} />
                ) : (
                    <p className='text-center text-text-secondary py-8'>
                        Loading user details...
                    </p>
                )}
            </Modal>

            {/* ─── CREATE USER MODAL ──────────────────────── */}
            <Modal
                open={showCreate}
                onClose={() => {
                    setShowCreate(false);
                    setActionError("");
                }}
                title='Create New User'
            >
                <CreateUserForm
                    onSubmit={handleCreate}
                    loading={actionLoading}
                    error={actionError}
                    onClearError={() => setActionError("")}
                />
            </Modal>

            {/* ─── EDIT USER MODAL ────────────────────────── */}
            <Modal
                open={!!editUser}
                onClose={() => {
                    setEditUser(null);
                    setActionError("");
                }}
                title='Edit User'
            >
                {editUser && (
                    <EditUserForm
                        user={editUser}
                        onSubmit={(formData) =>
                            handleUpdate(editUser.id, formData)
                        }
                        loading={actionLoading}
                        error={actionError}
                        onClearError={() => setActionError("")}
                    />
                )}
            </Modal>

            {/* ─── SUSPEND USER MODAL ─────────────────────── */}
            <Modal
                open={!!suspendUser}
                onClose={() => {
                    setSuspendUser(null);
                    setActionError("");
                }}
                title='Suspend User'
            >
                {suspendUser && (
                    <SuspendUserForm
                        user={suspendUser}
                        onSubmit={(reason, duration) =>
                            handleSuspend(suspendUser.id, reason, duration)
                        }
                        loading={actionLoading}
                        error={actionError}
                    />
                )}
            </Modal>

            {/* ─── DELETE USER MODAL ──────────────────────── */}
            <Modal
                open={!!deleteUser}
                onClose={() => {
                    setDeleteUser(null);
                    setActionError("");
                }}
                title='Delete User'
            >
                {deleteUser && (
                    <DeleteUserForm
                        user={deleteUser}
                        onSubmit={(reason) =>
                            handleDelete(deleteUser.id, reason)
                        }
                        loading={actionLoading}
                        error={actionError}
                    />
                )}
            </Modal>
        </div>
    );
}

// ─── View User Content ───────────────────────────────────
function ViewUserContent({data}) {
    const [activeTab, setActiveTab] = useState("overview");
    const {
        user,
        stats,
        dues,
        loans,
        loanApplications,
        payments,
        ownedShops,
        documents,
        bankAccounts,
        sessions,
        devices,
        creditHistory,
        loginAttempts,
        notifications,
        savedShops,
        disputes,
    } = data;

    const tabs = [
        {id: "overview", label: "Overview"},
        {
            id: "financial",
            label: "Financial",
            count: (stats?.total_dues || 0) + (stats?.total_loans || 0),
        },
        {
            id: "shops",
            label: "Shops",
            count: (stats?.owned_shops || 0) + (savedShops?.length || 0),
        },
        {
            id: "documents",
            label: "Documents",
            count: stats?.total_documents || 0,
        },
        {id: "security", label: "Security", count: sessions?.length || 0},
        {id: "activity", label: "Activity"},
    ];

    return (
        <div className='space-y-4'>
            {/* ── Profile Header ── */}
            <div className='flex items-start gap-4'>
                <div className='w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl shrink-0 overflow-hidden'>
                    {user.profile_photo ? (
                        <img
                            src={
                                user.profile_photo.startsWith("http")
                                    ? user.profile_photo
                                    : `${SERVER_URL}${user.profile_photo.startsWith("/") ? "" : "/uploads/"}${user.profile_photo}`
                            }
                            alt=''
                            className='w-full h-full object-cover'
                        />
                    ) : (
                        (user.first_name || "?").charAt(0).toUpperCase()
                    )}
                </div>
                <div className='flex-1 min-w-0'>
                    <h3 className='text-xl font-bold'>
                        {user.first_name} {user.last_name}
                    </h3>
                    {user.username && (
                        <p className='text-text-secondary'>@{user.username}</p>
                    )}
                    <div className='flex flex-wrap gap-2 mt-2'>
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}
                        >
                            {user.status}
                        </span>
                        {user.email_verified && (
                            <span className='px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400'>
                                Email ✓
                            </span>
                        )}
                        {user.phone_verified && (
                            <span className='px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400'>
                                Phone ✓
                            </span>
                        )}
                        {user.nid_verified && (
                            <span className='px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400'>
                                NID ✓
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Tabs ── */}
            <div className='flex gap-1 overflow-x-auto border-b border-white/10 pb-px'>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-2 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors ${activeTab === tab.id ? "bg-white/10 text-white border-b-2 border-red-500" : "text-text-secondary hover:text-white hover:bg-white/5"}`}
                    >
                        {tab.label}
                        {tab.count > 0 && (
                            <span className='ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full bg-white/10'>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ── Tab Content ── */}
            {activeTab === "overview" && (
                <div className='space-y-5'>
                    {/* Personal Info */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <InfoCard label='Email' value={user.email} />
                        <InfoCard label='Phone' value={user.phone} />
                        <InfoCard label='Gender' value={user.gender || "—"} />
                        <InfoCard
                            label='Date of Birth'
                            value={
                                user.date_of_birth
                                    ? new Date(
                                          user.date_of_birth,
                                      ).toLocaleDateString()
                                    : "—"
                            }
                        />
                        <InfoCard
                            label='NID Number'
                            value={user.nid_number || "—"}
                        />
                        <InfoCard
                            label='Referral Code'
                            value={user.referral_code || "—"}
                        />
                        <InfoCard
                            label='Last Login'
                            value={
                                user.last_login
                                    ? new Date(user.last_login).toLocaleString()
                                    : "Never"
                            }
                        />
                        <InfoCard
                            label='Last Login IP'
                            value={user.last_login_ip || "—"}
                        />
                        <InfoCard
                            label='Joined'
                            value={new Date(user.created_at).toLocaleString()}
                        />
                        <InfoCard
                            label='Updated'
                            value={
                                user.updated_at
                                    ? new Date(user.updated_at).toLocaleString()
                                    : "—"
                            }
                        />
                    </div>

                    {/* Addresses */}
                    <SectionTitle title='Addresses' />
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <AddressCard
                            title='Present Address'
                            detail={user.present_address_detail}
                            thana={user.present_address_thana}
                            postOffice={user.present_address_post_office}
                            district={user.present_district}
                            division={user.present_division}
                            verified={user.present_address_verified}
                        />
                        <AddressCard
                            title='Permanent Address'
                            detail={user.permanent_address_detail}
                            thana={user.permanent_address_thana}
                            postOffice={user.permanent_address_post_office}
                            district={user.permanent_district}
                            division={user.permanent_division}
                            verified={user.permanent_address_verified}
                        />
                    </div>

                    {/* Credit Score */}
                    <SectionTitle title='Credit Score' />
                    {user.credit_score != null ? (
                        <div className='bg-background rounded-xl p-4 border border-white/5 space-y-3'>
                            <div className='flex items-center gap-4 flex-wrap'>
                                <div className='text-center'>
                                    <p
                                        className={`text-3xl font-bold ${getTierColor(user.credit_tier)}`}
                                    >
                                        {user.credit_score}
                                    </p>
                                    <p
                                        className={`text-xs font-medium mt-0.5 ${getTierColor(user.credit_tier)}`}
                                    >
                                        {user.credit_tier}
                                    </p>
                                </div>
                                {user.previous_score != null && (
                                    <div className='text-sm text-text-secondary'>
                                        Previous:{" "}
                                        <span className='text-white'>
                                            {user.previous_score}
                                        </span>
                                        {user.credit_score >
                                        user.previous_score ? (
                                            <span className='text-green-400 ml-1'>
                                                ▲{" "}
                                                {user.credit_score -
                                                    user.previous_score}
                                            </span>
                                        ) : user.credit_score <
                                          user.previous_score ? (
                                            <span className='text-red-400 ml-1'>
                                                ▼{" "}
                                                {user.previous_score -
                                                    user.credit_score}
                                            </span>
                                        ) : (
                                            <span className='text-gray-400 ml-1'>
                                                → 0
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className='grid grid-cols-2 md:grid-cols-4 gap-2 text-sm'>
                                <MiniStat
                                    label='Credit Limit'
                                    value={`৳${Number(user.credit_limit || 0).toLocaleString()}`}
                                />
                                <MiniStat
                                    label='Used Credit'
                                    value={`৳${Number(user.used_credit || 0).toLocaleString()}`}
                                />
                                <MiniStat
                                    label='Available'
                                    value={`৳${Number(user.available_credit || 0).toLocaleString()}`}
                                />
                                <MiniStat
                                    label='On-time Payments'
                                    value={user.on_time_payments || 0}
                                />
                                <MiniStat
                                    label='Late Payments'
                                    value={user.late_payments || 0}
                                />
                                <MiniStat
                                    label='Defaults'
                                    value={user.credit_defaults || 0}
                                />
                                <MiniStat
                                    label='Total Transactions'
                                    value={user.total_transactions || 0}
                                />
                                <MiniStat
                                    label='Last Calculated'
                                    value={
                                        user.score_last_calculated
                                            ? new Date(
                                                  user.score_last_calculated,
                                              ).toLocaleDateString()
                                            : "—"
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <p className='text-sm text-text-secondary bg-background rounded-xl p-4 border border-white/5'>
                            No credit score data yet
                        </p>
                    )}

                    {/* Credit History */}
                    {creditHistory && creditHistory.length > 0 && (
                        <>
                            <SectionTitle title='Score History' />
                            <div className='space-y-1.5'>
                                {creditHistory.map((h) => (
                                    <div
                                        key={h.id}
                                        className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                    >
                                        <div className='flex items-center gap-2'>
                                            <span
                                                className={
                                                    h.score_change > 0
                                                        ? "text-green-400"
                                                        : h.score_change < 0
                                                          ? "text-red-400"
                                                          : "text-gray-400"
                                                }
                                            >
                                                {h.score_change > 0
                                                    ? `▲ +${h.score_change}`
                                                    : h.score_change < 0
                                                      ? `▼ ${h.score_change}`
                                                      : "→ 0"}
                                            </span>
                                            <span className='text-text-secondary'>
                                                {h.old_score} → {h.new_score}
                                            </span>
                                        </div>
                                        <div className='text-right'>
                                            <p className='text-xs text-text-secondary truncate max-w-[180px]'>
                                                {h.change_reason}
                                            </p>
                                            <p className='text-[10px] text-text-secondary'>
                                                {new Date(
                                                    h.created_at,
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Stats Summary */}
                    {stats && (
                        <>
                            <SectionTitle title='Summary Stats' />
                            <div className='grid grid-cols-2 md:grid-cols-4 gap-2'>
                                <StatCard
                                    label='Total Dues'
                                    value={stats.total_dues}
                                />
                                <StatCard
                                    label='Active Dues'
                                    value={stats.active_dues}
                                />
                                <StatCard
                                    label='Overdue'
                                    value={stats.overdue_dues}
                                    color={
                                        stats.overdue_dues > 0
                                            ? "text-red-400"
                                            : ""
                                    }
                                />
                                <StatCard
                                    label='Outstanding'
                                    value={`৳${Number(stats.outstanding_amount || 0).toLocaleString()}`}
                                />
                                <StatCard
                                    label='Total Paid'
                                    value={`৳${Number(stats.total_paid_amount || 0).toLocaleString()}`}
                                />
                                <StatCard
                                    label='Active Loans'
                                    value={stats.active_loans}
                                />
                                <StatCard
                                    label='Loan Outstanding'
                                    value={`৳${Number(stats.loan_outstanding || 0).toLocaleString()}`}
                                />
                                <StatCard
                                    label='Shops Used'
                                    value={stats.shops_used}
                                />
                            </div>
                        </>
                    )}
                </div>
            )}

            {activeTab === "financial" && (
                <div className='space-y-5'>
                    {/* Dues */}
                    <SectionTitle title={`Dues (${stats?.total_dues || 0})`} />
                    {dues && dues.length > 0 ? (
                        <div className='space-y-2'>
                            {dues.map((d) => (
                                <div
                                    key={d.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <span className='font-medium text-sm'>
                                                {d.shop_name}
                                            </span>
                                            <span className='text-[10px] text-text-secondary ml-2'>
                                                {d.due_code}
                                            </span>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(d.status)}`}
                                        >
                                            {d.status}
                                        </span>
                                    </div>
                                    <div className='flex items-center justify-between mt-1.5 text-sm'>
                                        <div className='flex gap-3 text-text-secondary'>
                                            <span>
                                                Amount:{" "}
                                                <span className='text-white'>
                                                    ৳
                                                    {Number(
                                                        d.original_amount,
                                                    ).toLocaleString()}
                                                </span>
                                            </span>
                                            <span>
                                                Balance:{" "}
                                                <span className='text-white'>
                                                    ৳
                                                    {Number(
                                                        d.current_balance,
                                                    ).toLocaleString()}
                                                </span>
                                            </span>
                                            {d.late_fee > 0 && (
                                                <span className='text-red-400'>
                                                    Late fee: ৳
                                                    {Number(
                                                        d.late_fee,
                                                    ).toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                        <span className='text-xs text-text-secondary'>
                                            Due:{" "}
                                            {new Date(
                                                d.due_date,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {d.is_overdue && (
                                        <p className='text-xs text-red-400 mt-1'>
                                            Overdue by {d.overdue_days} days
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No dues found' />
                    )}

                    {/* Loans */}
                    <SectionTitle
                        title={`Loans (${stats?.total_loans || 0})`}
                    />
                    {loans && loans.length > 0 ? (
                        <div className='space-y-2'>
                            {loans.map((l) => (
                                <div
                                    key={l.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <span className='font-medium text-sm'>
                                                {l.bank_name}
                                            </span>
                                            <span className='text-[10px] text-text-secondary ml-2'>
                                                {l.loan_code}
                                            </span>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(l.status)}`}
                                        >
                                            {l.status}
                                        </span>
                                    </div>
                                    <div className='grid grid-cols-2 md:grid-cols-4 gap-2 mt-2 text-xs text-text-secondary'>
                                        <span>
                                            Principal:{" "}
                                            <span className='text-white'>
                                                ৳
                                                {Number(
                                                    l.principal_amount,
                                                ).toLocaleString()}
                                            </span>
                                        </span>
                                        <span>
                                            Outstanding:{" "}
                                            <span className='text-white'>
                                                ৳
                                                {Number(
                                                    l.outstanding_amount,
                                                ).toLocaleString()}
                                            </span>
                                        </span>
                                        <span>
                                            EMI:{" "}
                                            <span className='text-white'>
                                                ৳
                                                {Number(
                                                    l.emi_amount,
                                                ).toLocaleString()}
                                            </span>
                                        </span>
                                        <span>
                                            Rate:{" "}
                                            <span className='text-white'>
                                                {l.interest_rate}%
                                            </span>
                                        </span>
                                        <span>
                                            Tenure:{" "}
                                            <span className='text-white'>
                                                {l.tenure_months}m
                                            </span>
                                        </span>
                                        <span>
                                            EMIs:{" "}
                                            <span className='text-white'>
                                                {l.paid_emis}/{l.total_emis}
                                            </span>
                                        </span>
                                        <span>
                                            Shop:{" "}
                                            <span className='text-white'>
                                                {l.shop_name}
                                            </span>
                                        </span>
                                        <span>
                                            Next EMI:{" "}
                                            <span className='text-white'>
                                                {new Date(
                                                    l.next_emi_date,
                                                ).toLocaleDateString()}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No loans found' />
                    )}

                    {/* Loan Applications */}
                    {loanApplications && loanApplications.length > 0 && (
                        <>
                            <SectionTitle
                                title={`Loan Applications (${loanApplications.length})`}
                            />
                            <div className='space-y-2'>
                                {loanApplications.map((la) => (
                                    <div
                                        key={la.id}
                                        className='bg-background rounded-lg p-3 border border-white/5'
                                    >
                                        <div className='flex items-center justify-between'>
                                            <div>
                                                <span className='font-medium text-sm'>
                                                    {la.bank_name}
                                                </span>
                                                <span className='text-[10px] text-text-secondary ml-2'>
                                                    {la.application_code}
                                                </span>
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 rounded text-xs ${getStatusColor(la.status)}`}
                                            >
                                                {la.status}
                                            </span>
                                        </div>
                                        <div className='flex flex-wrap gap-3 mt-1.5 text-xs text-text-secondary'>
                                            <span>
                                                Requested:{" "}
                                                <span className='text-white'>
                                                    ৳
                                                    {Number(
                                                        la.requested_amount,
                                                    ).toLocaleString()}
                                                </span>
                                            </span>
                                            {la.approved_amount && (
                                                <span>
                                                    Approved:{" "}
                                                    <span className='text-green-400'>
                                                        ৳
                                                        {Number(
                                                            la.approved_amount,
                                                        ).toLocaleString()}
                                                    </span>
                                                </span>
                                            )}
                                            <span>
                                                Score at Apply:{" "}
                                                <span className='text-white'>
                                                    {
                                                        la.credit_score_at_application
                                                    }
                                                </span>
                                            </span>
                                            <span>
                                                Shop:{" "}
                                                <span className='text-white'>
                                                    {la.shop_name}
                                                </span>
                                            </span>
                                            <span>
                                                {new Date(
                                                    la.created_at,
                                                ).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {la.rejection_reason && (
                                            <p className='text-xs text-red-400 mt-1'>
                                                Rejected: {la.rejection_reason}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Payments */}
                    <SectionTitle
                        title={`Payments (${stats?.total_payments || 0})`}
                    />
                    {payments && payments.length > 0 ? (
                        <div className='space-y-2'>
                            {payments.map((p) => (
                                <div
                                    key={p.id}
                                    className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                >
                                    <div>
                                        <span className='font-medium'>
                                            {p.shop_name}
                                        </span>
                                        <span className='text-[10px] text-text-secondary ml-2'>
                                            {p.payment_code}
                                        </span>
                                        <div className='flex gap-2 mt-0.5 text-xs text-text-secondary'>
                                            <span>{p.payment_method}</span>
                                            <span>•</span>
                                            <span>{p.payment_type}</span>
                                            {p.due_code && (
                                                <>
                                                    <span>•</span>
                                                    <span>
                                                        Due: {p.due_code}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className='text-right'>
                                        <p className='font-medium'>
                                            ৳{Number(p.amount).toLocaleString()}
                                        </p>
                                        <span
                                            className={`text-xs ${getStatusColor(p.status)}`}
                                        >
                                            {p.status}
                                        </span>
                                        <p className='text-[10px] text-text-secondary'>
                                            {new Date(
                                                p.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No payments found' />
                    )}

                    {/* Bank Accounts */}
                    <SectionTitle
                        title={`Bank Accounts (${bankAccounts?.length || 0})`}
                    />
                    {bankAccounts && bankAccounts.length > 0 ? (
                        <div className='space-y-2'>
                            {bankAccounts.map((ba) => (
                                <div
                                    key={ba.id}
                                    className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                >
                                    <div>
                                        <span className='font-medium'>
                                            {ba.bank_name || "—"}
                                        </span>
                                        {ba.is_primary && (
                                            <span className='ml-2 px-1.5 py-0.5 text-[10px] rounded bg-blue-500/20 text-blue-400'>
                                                Primary
                                            </span>
                                        )}
                                        <p className='text-xs text-text-secondary mt-0.5'>
                                            {ba.account_type} •{" "}
                                            {ba.account_number} •{" "}
                                            {ba.account_holder_name}
                                        </p>
                                        {ba.branch_name && (
                                            <p className='text-xs text-text-secondary'>
                                                {ba.branch_name}
                                            </p>
                                        )}
                                    </div>
                                    <div className='flex gap-2'>
                                        {ba.is_verified && (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-green-500/20 text-green-400'>
                                                Verified
                                            </span>
                                        )}
                                        {ba.is_active ? (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-green-500/20 text-green-400'>
                                                Active
                                            </span>
                                        ) : (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-gray-500/20 text-gray-400'>
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No bank accounts linked' />
                    )}
                </div>
            )}

            {activeTab === "shops" && (
                <div className='space-y-5'>
                    {/* Owned Shops */}
                    <SectionTitle
                        title={`Owned Shops (${ownedShops?.length || 0})`}
                    />
                    {ownedShops && ownedShops.length > 0 ? (
                        <div className='space-y-2'>
                            {ownedShops.map((sh) => (
                                <div
                                    key={sh.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <span className='font-medium'>
                                                {sh.shop_name}
                                            </span>
                                            <span className='text-[10px] text-text-secondary ml-2'>
                                                {sh.shop_code}
                                            </span>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(sh.status)}`}
                                        >
                                            {sh.status}
                                        </span>
                                    </div>
                                    <div className='flex flex-wrap gap-3 mt-1.5 text-xs text-text-secondary'>
                                        <span>{sh.shop_email}</span>
                                        <span>{sh.shop_phone}</span>
                                        {sh.shop_type && (
                                            <span className='px-1.5 py-0.5 rounded bg-white/5'>
                                                {sh.shop_type}
                                            </span>
                                        )}
                                    </div>
                                    {(sh.detailed_address || sh.district) && (
                                        <p className='text-xs text-text-secondary mt-1'>
                                            {[
                                                sh.detailed_address,
                                                sh.thana,
                                                sh.district,
                                                sh.division,
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </p>
                                    )}
                                    <p className='text-[10px] text-text-secondary mt-1'>
                                        Registered:{" "}
                                        {new Date(
                                            sh.created_at,
                                        ).toLocaleDateString()}
                                        {sh.last_login &&
                                            ` • Last login: ${new Date(sh.last_login).toLocaleString()}`}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No owned shops' />
                    )}

                    {/* Saved Shops */}
                    <SectionTitle
                        title={`Saved/Favorite Shops (${savedShops?.length || 0})`}
                    />
                    {savedShops && savedShops.length > 0 ? (
                        <div className='space-y-1.5'>
                            {savedShops.map((ss) => (
                                <div
                                    key={ss.id}
                                    className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                >
                                    <div>
                                        <span className='font-medium'>
                                            {ss.shop_name}
                                        </span>
                                        {ss.nickname && (
                                            <span className='text-text-secondary ml-2'>
                                                ({ss.nickname})
                                            </span>
                                        )}
                                        {ss.is_favorite && (
                                            <span className='ml-1 text-yellow-400'>
                                                ★
                                            </span>
                                        )}
                                    </div>
                                    <div className='flex items-center gap-2'>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(ss.shop_status)}`}
                                        >
                                            {ss.shop_status}
                                        </span>
                                        <span className='text-xs text-text-secondary'>
                                            {new Date(
                                                ss.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No saved shops' />
                    )}
                </div>
            )}

            {activeTab === "documents" && (
                <div className='space-y-5'>
                    <SectionTitle
                        title={`Documents (${documents?.length || 0})`}
                    />
                    {documents && documents.length > 0 ? (
                        <div className='space-y-2'>
                            {documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div className='flex items-center gap-3'>
                                            <div className='w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-lg'>
                                                {doc.document_type ===
                                                "NID_FRONT"
                                                    ? "🪪"
                                                    : doc.document_type ===
                                                        "NID_BACK"
                                                      ? "🪪"
                                                      : doc.document_type ===
                                                          "PROFILE_PHOTO"
                                                        ? "📷"
                                                        : "📄"}
                                            </div>
                                            <div>
                                                <p className='font-medium text-sm'>
                                                    {doc.document_type.replace(
                                                        /_/g,
                                                        " ",
                                                    )}
                                                </p>
                                                <p className='text-xs text-text-secondary'>
                                                    {doc.mime_type} •{" "}
                                                    {(
                                                        doc.file_size / 1024
                                                    ).toFixed(1)}{" "}
                                                    KB
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${doc.verification_status === "VERIFIED" ? "bg-green-500/20 text-green-400" : doc.verification_status === "REJECTED" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                        >
                                            {doc.verification_status}
                                        </span>
                                    </div>
                                    <div className='flex items-center justify-between mt-2 text-xs text-text-secondary'>
                                        <span>
                                            Uploaded:{" "}
                                            {new Date(
                                                doc.created_at,
                                            ).toLocaleString()}
                                        </span>
                                        {doc.verified_at && (
                                            <span>
                                                Verified:{" "}
                                                {new Date(
                                                    doc.verified_at,
                                                ).toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    {doc.rejection_reason && (
                                        <p className='text-xs text-red-400 mt-1 p-2 bg-red-500/10 rounded'>
                                            Reason: {doc.rejection_reason}
                                        </p>
                                    )}
                                    {(doc.file_url || doc.file_path) &&
                                        (() => {
                                            const rawUrl =
                                                doc.file_url ||
                                                `/uploads/${doc.file_path}`;
                                            const url = rawUrl.startsWith(
                                                "http",
                                            )
                                                ? rawUrl
                                                : `${SERVER_URL}${rawUrl}`;
                                            return (
                                                <div className='mt-3'>
                                                    <img
                                                        src={url}
                                                        alt={doc.document_type}
                                                        className='max-h-48 max-w-full object-contain rounded-lg border border-white/10 bg-black/20'
                                                        onError={(e) => {
                                                            e.target.style.display =
                                                                "none";
                                                            e.target
                                                                .nextElementSibling &&
                                                                (e.target.nextElementSibling.style.display =
                                                                    "flex");
                                                        }}
                                                    />
                                                    <div className='hidden items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400'>
                                                        <span>
                                                            ⚠️ File not found on
                                                            server
                                                        </span>
                                                    </div>
                                                    <a
                                                        href={url}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className='inline-block mt-2 text-xs text-blue-400 hover:underline'
                                                    >
                                                        View Full Size →
                                                    </a>
                                                </div>
                                            );
                                        })()}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No documents uploaded' />
                    )}
                </div>
            )}

            {activeTab === "security" && (
                <div className='space-y-5'>
                    {/* Active Sessions */}
                    <SectionTitle
                        title={`Sessions (${sessions?.length || 0})`}
                    />
                    {sessions && sessions.length > 0 ? (
                        <div className='space-y-1.5'>
                            {sessions.map((s) => (
                                <div
                                    key={s.id}
                                    className='bg-background rounded-lg p-3 border border-white/5 text-sm'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div className='min-w-0 flex-1'>
                                            <p className='truncate text-xs'>
                                                {s.user_agent ||
                                                    "Unknown device"}
                                            </p>
                                            <div className='flex gap-2 mt-1 text-xs text-text-secondary'>
                                                <span>{s.ip_address}</span>
                                                {s.remember_me && (
                                                    <span className='text-blue-400'>
                                                        Remember me
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className='text-right ml-3'>
                                            {s.is_active ? (
                                                <span className='px-1.5 py-0.5 text-[10px] rounded bg-green-500/20 text-green-400'>
                                                    Active
                                                </span>
                                            ) : (
                                                <span className='px-1.5 py-0.5 text-[10px] rounded bg-gray-500/20 text-gray-400'>
                                                    Expired
                                                </span>
                                            )}
                                            <p className='text-[10px] text-text-secondary mt-1'>
                                                Last:{" "}
                                                {s.last_activity
                                                    ? new Date(
                                                          s.last_activity,
                                                      ).toLocaleString()
                                                    : "—"}
                                            </p>
                                            <p className='text-[10px] text-text-secondary'>
                                                Expires:{" "}
                                                {new Date(
                                                    s.expires_at,
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No sessions found' />
                    )}

                    {/* Devices */}
                    <SectionTitle title={`Devices (${devices?.length || 0})`} />
                    {devices && devices.length > 0 ? (
                        <div className='space-y-1.5'>
                            {devices.map((d) => (
                                <div
                                    key={d.id}
                                    className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                >
                                    <div>
                                        <span className='font-medium'>
                                            {d.device_name}
                                        </span>
                                        <p className='text-xs text-text-secondary mt-0.5'>
                                            {[
                                                d.device_type,
                                                d.device_os,
                                                d.browser,
                                            ]
                                                .filter(Boolean)
                                                .join(" • ")}
                                        </p>
                                        {d.ip_address && (
                                            <p className='text-xs text-text-secondary'>
                                                {d.ip_address}
                                            </p>
                                        )}
                                    </div>
                                    <div className='flex gap-2'>
                                        {d.is_trusted && (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-blue-500/20 text-blue-400'>
                                                Trusted
                                            </span>
                                        )}
                                        {d.is_active ? (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-green-500/20 text-green-400'>
                                                Active
                                            </span>
                                        ) : (
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-gray-500/20 text-gray-400'>
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No devices registered' />
                    )}

                    {/* Login Attempts */}
                    <SectionTitle title='Recent Login Attempts' />
                    {loginAttempts && loginAttempts.length > 0 ? (
                        <div className='space-y-1.5'>
                            {loginAttempts.map((la) => (
                                <div
                                    key={la.id}
                                    className='flex items-center justify-between py-2 px-3 bg-background rounded-lg border border-white/5 text-sm'
                                >
                                    <div className='flex items-center gap-2'>
                                        <span
                                            className={`w-2 h-2 rounded-full ${la.success ? "bg-green-400" : "bg-red-400"}`}
                                        />
                                        <span className='text-xs'>
                                            {la.ip_address}
                                        </span>
                                        {la.failure_reason && (
                                            <span className='text-xs text-red-400'>
                                                ({la.failure_reason})
                                            </span>
                                        )}
                                    </div>
                                    <span className='text-xs text-text-secondary'>
                                        {new Date(
                                            la.created_at,
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No login attempts recorded' />
                    )}
                </div>
            )}

            {activeTab === "activity" && (
                <div className='space-y-5'>
                    {/* Notifications */}
                    <SectionTitle
                        title={`Notifications (${notifications?.length || 0})`}
                    />
                    {notifications && notifications.length > 0 ? (
                        <div className='space-y-1.5'>
                            {notifications.map((n) => (
                                <div
                                    key={n.id}
                                    className={`py-2 px-3 bg-background rounded-lg border text-sm ${n.is_read ? "border-white/5" : "border-blue-500/20"}`}
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <span className='font-medium text-sm'>
                                                {n.title}
                                            </span>
                                            {!n.is_read && (
                                                <span className='ml-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 inline-block' />
                                            )}
                                        </div>
                                        <div className='flex gap-2'>
                                            <span className='px-1.5 py-0.5 text-[10px] rounded bg-white/5'>
                                                {n.channel}
                                            </span>
                                            <span
                                                className={`px-1.5 py-0.5 text-[10px] rounded ${n.delivery_status === "DELIVERED" ? "bg-green-500/20 text-green-400" : n.delivery_status === "FAILED" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                            >
                                                {n.delivery_status}
                                            </span>
                                        </div>
                                    </div>
                                    <p className='text-xs text-text-secondary mt-1 line-clamp-2'>
                                        {n.message}
                                    </p>
                                    <p className='text-[10px] text-text-secondary mt-1'>
                                        {new Date(
                                            n.created_at,
                                        ).toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No notifications' />
                    )}

                    {/* Disputes */}
                    <SectionTitle
                        title={`Disputes (${disputes?.length || 0})`}
                    />
                    {disputes && disputes.length > 0 ? (
                        <div className='space-y-2'>
                            {disputes.map((d) => (
                                <div
                                    key={d.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <span className='font-medium text-sm'>
                                                {d.dispute_type.replace(
                                                    /_/g,
                                                    " ",
                                                )}
                                            </span>
                                            <span className='text-[10px] text-text-secondary ml-2'>
                                                {d.dispute_code}
                                            </span>
                                        </div>
                                        <div className='flex gap-2'>
                                            {d.priority && (
                                                <span
                                                    className={`px-1.5 py-0.5 text-[10px] rounded ${d.priority === "HIGH" || d.priority === "URGENT" ? "bg-red-500/20 text-red-400" : "bg-white/5 text-text-secondary"}`}
                                                >
                                                    {d.priority}
                                                </span>
                                            )}
                                            <span
                                                className={`px-2 py-0.5 rounded text-xs ${getStatusColor(d.status)}`}
                                            >
                                                {d.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className='flex gap-3 mt-1.5 text-xs text-text-secondary'>
                                        {d.amount_disputed && (
                                            <span>
                                                Amount: ৳
                                                {Number(
                                                    d.amount_disputed,
                                                ).toLocaleString()}
                                            </span>
                                        )}
                                        <span>
                                            Filed:{" "}
                                            {new Date(
                                                d.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                        {d.resolved_at && (
                                            <span>
                                                Resolved:{" "}
                                                {new Date(
                                                    d.resolved_at,
                                                ).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                    {d.resolution && (
                                        <p className='text-xs text-green-400 mt-1'>
                                            {d.resolution}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No disputes' />
                    )}
                </div>
            )}
        </div>
    );
}

function SectionTitle({title}) {
    return (
        <h4 className='text-sm font-semibold text-text-secondary border-b border-white/5 pb-1'>
            {title}
        </h4>
    );
}

function AddressCard({
    title,
    detail,
    thana,
    postOffice,
    district,
    division,
    verified,
}) {
    const hasAddress = detail || district;
    return (
        <div className='bg-background rounded-xl p-3 border border-white/5'>
            <div className='flex items-center justify-between mb-1'>
                <p className='text-xs font-semibold text-text-secondary'>
                    {title}
                </p>
                {verified && (
                    <span className='px-1.5 py-0.5 text-[10px] rounded bg-green-500/20 text-green-400'>
                        Verified
                    </span>
                )}
            </div>
            {hasAddress ? (
                <div className='text-sm space-y-0.5'>
                    {detail && <p>{detail}</p>}
                    <p className='text-xs text-text-secondary'>
                        {[thana, postOffice, district, division]
                            .filter(Boolean)
                            .join(", ")}
                    </p>
                </div>
            ) : (
                <p className='text-sm text-text-secondary'>Not provided</p>
            )}
        </div>
    );
}

function MiniStat({label, value}) {
    return (
        <div className='bg-white/5 rounded-lg p-2 text-center'>
            <p className='font-semibold'>{value}</p>
            <p className='text-[10px] text-text-secondary'>{label}</p>
        </div>
    );
}

function EmptyState({text}) {
    return (
        <p className='text-sm text-text-secondary bg-background rounded-xl p-4 border border-white/5 text-center'>
            {text}
        </p>
    );
}

function InfoCard({label, value}) {
    return (
        <div className='bg-background rounded-xl p-3 border border-white/5'>
            <p className='text-xs text-text-secondary'>{label}</p>
            <p className='font-medium mt-0.5 truncate'>{value}</p>
        </div>
    );
}

function StatCard({label, value, color}) {
    return (
        <div className='bg-background rounded-lg p-3 border border-white/5 text-center'>
            <p className={`text-lg font-bold ${color || ""}`}>{value}</p>
            <p className='text-xs text-text-secondary'>{label}</p>
        </div>
    );
}

// ─── Create User Form ────────────────────────────────────
function CreateUserForm({onSubmit, loading, error, onClearError}) {
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
        phone: "",
        nid_number: "",
        gender: "",
        date_of_birth: "",
        send_welcome_email: true,
    });

    const handleChange = (e) => {
        onClearError();
        const {name, value, type, checked} = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {...form};
        if (!payload.username) delete payload.username;
        if (!payload.nid_number) delete payload.nid_number;
        if (!payload.gender) delete payload.gender;
        if (!payload.date_of_birth) delete payload.date_of_birth;
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-4'>
            {error && (
                <p className='text-red-400 text-sm p-3 bg-red-500/10 rounded-lg'>
                    {error}
                </p>
            )}
            <div className='grid grid-cols-2 gap-4'>
                <FormField label='First Name' required>
                    <input
                        name='first_name'
                        value={form.first_name}
                        onChange={handleChange}
                        required
                        className={inputClass}
                    />
                </FormField>
                <FormField label='Last Name' required>
                    <input
                        name='last_name'
                        value={form.last_name}
                        onChange={handleChange}
                        required
                        className={inputClass}
                    />
                </FormField>
            </div>
            <FormField label='Username'>
                <input
                    name='username'
                    value={form.username}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder='Optional'
                />
            </FormField>
            <FormField label='Email' required>
                <input
                    name='email'
                    type='email'
                    value={form.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                />
            </FormField>
            <FormField label='Phone' required>
                <input
                    name='phone'
                    value={form.phone}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder='01XXXXXXXXX'
                />
            </FormField>
            <div className='grid grid-cols-2 gap-4'>
                <FormField label='Gender'>
                    <select
                        name='gender'
                        value={form.gender}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value=''>Select</option>
                        <option value='MALE'>Male</option>
                        <option value='FEMALE'>Female</option>
                        <option value='OTHER'>Other</option>
                    </select>
                </FormField>
                <FormField label='Date of Birth'>
                    <input
                        name='date_of_birth'
                        type='date'
                        value={form.date_of_birth}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </FormField>
            </div>
            <FormField label='NID Number'>
                <input
                    name='nid_number'
                    value={form.nid_number}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder='10, 13, or 17 digits'
                />
            </FormField>
            <label className='flex items-center gap-2 cursor-pointer'>
                <input
                    type='checkbox'
                    name='send_welcome_email'
                    checked={form.send_welcome_email}
                    onChange={handleChange}
                    className='rounded'
                />
                <span className='text-sm'>
                    Send welcome email with temporary password
                </span>
            </label>
            <button
                type='submit'
                disabled={loading}
                className='w-full py-3 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white rounded-xl font-medium transition-colors'
            >
                {loading ? "Creating..." : "Create User"}
            </button>
        </form>
    );
}

// ─── Edit User Form ──────────────────────────────────────
function EditUserForm({user, onSubmit, loading, error, onClearError}) {
    const [form, setForm] = useState({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        username: user.username || "",
        gender: user.gender || "",
        date_of_birth: user.date_of_birth
            ? user.date_of_birth.split("T")[0]
            : "",
        nid_number: user.nid_number || "",
        email_verified: user.email_verified || false,
        phone_verified: user.phone_verified || false,
        nid_verified: user.nid_verified || false,
    });

    const handleChange = (e) => {
        onClearError();
        const {name, value, type, checked} = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {};
        if (form.first_name !== (user.first_name || ""))
            payload.first_name = form.first_name;
        if (form.last_name !== (user.last_name || ""))
            payload.last_name = form.last_name;
        if (form.username !== (user.username || ""))
            payload.username = form.username;
        if (form.gender !== (user.gender || "")) payload.gender = form.gender;
        if (
            form.date_of_birth !==
            (user.date_of_birth ? user.date_of_birth.split("T")[0] : "")
        )
            payload.date_of_birth = form.date_of_birth || null;
        if (form.nid_number !== (user.nid_number || ""))
            payload.nid_number = form.nid_number;
        if (form.email_verified !== (user.email_verified || false))
            payload.email_verified = form.email_verified;
        if (form.phone_verified !== (user.phone_verified || false))
            payload.phone_verified = form.phone_verified;
        if (form.nid_verified !== (user.nid_verified || false))
            payload.nid_verified = form.nid_verified;

        if (Object.keys(payload).length === 0) return;
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-4'>
            {error && (
                <p className='text-red-400 text-sm p-3 bg-red-500/10 rounded-lg'>
                    {error}
                </p>
            )}
            <div className='grid grid-cols-2 gap-4'>
                <FormField label='First Name'>
                    <input
                        name='first_name'
                        value={form.first_name}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </FormField>
                <FormField label='Last Name'>
                    <input
                        name='last_name'
                        value={form.last_name}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </FormField>
            </div>
            <FormField label='Username'>
                <input
                    name='username'
                    value={form.username}
                    onChange={handleChange}
                    className={inputClass}
                />
            </FormField>
            <div className='grid grid-cols-2 gap-4'>
                <FormField label='Gender'>
                    <select
                        name='gender'
                        value={form.gender}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value=''>Select</option>
                        <option value='MALE'>Male</option>
                        <option value='FEMALE'>Female</option>
                        <option value='OTHER'>Other</option>
                    </select>
                </FormField>
                <FormField label='Date of Birth'>
                    <input
                        name='date_of_birth'
                        type='date'
                        value={form.date_of_birth}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </FormField>
            </div>
            <FormField label='NID Number'>
                <input
                    name='nid_number'
                    value={form.nid_number}
                    onChange={handleChange}
                    className={inputClass}
                />
            </FormField>
            <div className='space-y-2 pt-2'>
                <p className='text-sm font-medium text-text-secondary'>
                    Verification Status
                </p>
                <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                        type='checkbox'
                        name='email_verified'
                        checked={form.email_verified}
                        onChange={handleChange}
                        className='rounded'
                    />
                    <span className='text-sm'>Email Verified</span>
                </label>
                <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                        type='checkbox'
                        name='phone_verified'
                        checked={form.phone_verified}
                        onChange={handleChange}
                        className='rounded'
                    />
                    <span className='text-sm'>Phone Verified</span>
                </label>
                <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                        type='checkbox'
                        name='nid_verified'
                        checked={form.nid_verified}
                        onChange={handleChange}
                        className='rounded'
                    />
                    <span className='text-sm'>NID Verified</span>
                </label>
            </div>
            <button
                type='submit'
                disabled={loading}
                className='w-full py-3 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 text-white rounded-xl font-medium transition-colors'
            >
                {loading ? "Saving..." : "Save Changes"}
            </button>
        </form>
    );
}

// ─── Suspend User Form ───────────────────────────────────
function SuspendUserForm({user, onSubmit, loading, error}) {
    const [reason, setReason] = useState("");
    const [duration, setDuration] = useState(0);

    return (
        <div className='space-y-4'>
            {error && (
                <p className='text-red-400 text-sm p-3 bg-red-500/10 rounded-lg'>
                    {error}
                </p>
            )}
            <div className='flex items-center gap-3 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20'>
                <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shrink-0'>
                    {(user.first_name || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                    <p className='font-medium'>
                        {user.first_name} {user.last_name}
                    </p>
                    <p className='text-xs text-text-secondary'>{user.email}</p>
                </div>
            </div>
            <FormField label='Reason' required>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder='Minimum 10 characters...'
                    rows={3}
                    className={inputClass}
                    minLength={10}
                />
            </FormField>
            <FormField label='Duration (days, 0 = permanent)'>
                <input
                    type='number'
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                    min={0}
                    max={365}
                    className={inputClass}
                />
            </FormField>
            <button
                onClick={() => onSubmit(reason, duration)}
                disabled={loading || reason.length < 10}
                className='w-full py-3 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-black font-medium rounded-xl transition-colors'
            >
                {loading ? "Suspending..." : "Suspend User"}
            </button>
        </div>
    );
}

// ─── Delete User Form ────────────────────────────────────
function DeleteUserForm({user, onSubmit, loading, error}) {
    const [reason, setReason] = useState("");
    const [confirm, setConfirm] = useState("");

    return (
        <div className='space-y-4'>
            {error && (
                <p className='text-red-400 text-sm p-3 bg-red-500/10 rounded-lg'>
                    {error}
                </p>
            )}
            <div className='flex items-center gap-3 p-3 bg-red-500/10 rounded-xl border border-red-500/20'>
                <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shrink-0'>
                    {(user.first_name || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                    <p className='font-medium'>
                        {user.first_name} {user.last_name}
                    </p>
                    <p className='text-xs text-text-secondary'>{user.email}</p>
                </div>
            </div>
            <div className='p-3 bg-red-500/10 rounded-xl border border-red-500/20'>
                <p className='text-sm text-red-400 font-medium'>
                    ⚠ Warning: This action is permanent and cannot be undone.
                </p>
                <p className='text-xs text-text-secondary mt-1'>
                    Users with active dues or loans cannot be deleted.
                </p>
            </div>
            <FormField label='Reason for deletion' required>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder='Minimum 10 characters...'
                    rows={3}
                    className={inputClass}
                    minLength={10}
                />
            </FormField>
            <FormField label='Type "DELETE" to confirm' required>
                <input
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder='DELETE'
                    className={inputClass}
                />
            </FormField>
            <button
                onClick={() => onSubmit(reason)}
                disabled={loading || reason.length < 10 || confirm !== "DELETE"}
                className='w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-medium rounded-xl transition-colors'
            >
                {loading ? "Deleting..." : "Delete User Permanently"}
            </button>
        </div>
    );
}
