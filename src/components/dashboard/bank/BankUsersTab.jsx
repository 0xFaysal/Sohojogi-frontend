"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

// ── Helpers ─────────────────────────────────────────────────
const getCreditScoreColor = (score) => {
    if (!score) return "text-gray-400";
    if (score >= 700) return "text-green-400";
    if (score >= 600) return "text-blue-400";
    if (score >= 500) return "text-yellow-400";
    return "text-red-400";
};

const getTierColor = (tier) => {
    if (!tier) return "text-gray-400";
    const t = tier.toUpperCase();
    if (t === "EXCELLENT") return "text-green-400";
    if (t === "VERY_GOOD") return "text-emerald-400";
    if (t === "GOOD") return "text-blue-400";
    if (t === "FAIR") return "text-yellow-400";
    if (t === "POOR") return "text-red-400";
    return "text-gray-400";
};

// ── Profile Modal ───────────────────────────────────────────
function UserProfileModal({user, onClose}) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        (async () => {
            setLoading(true);
            const res = await api.get(`/bank/users/${user.id}/profile`);
            const d = res.data?.data || res.data;
            setProfile(d);
            setLoading(false);
        })();
    }, [user]);

    if (!user) return null;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto'>
                <div className='sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface rounded-t-2xl'>
                    <h2 className='text-xl font-bold'>User Profile</h2>
                    <button
                        onClick={onClose}
                        className='p-1 rounded-lg hover:bg-white/10 transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>
                <div className='p-6'>
                    {loading ? (
                        <div className='flex justify-center py-10'>
                            <div className='w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin' />
                        </div>
                    ) : !profile ? (
                        <p className='text-center text-text-secondary py-10'>
                            Could not load profile
                        </p>
                    ) : (
                        <div className='space-y-4'>
                            <div className='flex items-center gap-4'>
                                <div className='w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl'>
                                    {(profile.first_name || "?").charAt(0)}
                                    {(profile.last_name || "").charAt(0)}
                                </div>
                                <div>
                                    <p className='text-lg font-bold'>
                                        {profile.name ||
                                            `${profile.first_name} ${profile.last_name}`}
                                    </p>
                                    <p className='text-text-secondary text-sm'>
                                        {profile.phone}
                                    </p>
                                    {profile.email && (
                                        <p className='text-text-secondary text-sm'>
                                            {profile.email}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {profile.credit_score && (
                                <div className='bg-background rounded-xl p-4 space-y-2'>
                                    <h3 className='font-semibold mb-2'>
                                        Credit Score
                                    </h3>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Score
                                        </span>
                                        <span
                                            className={`font-bold text-lg ${getCreditScoreColor(profile.credit_score.score)}`}
                                        >
                                            {profile.credit_score.score ||
                                                "N/A"}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Credit Limit
                                        </span>
                                        <span className='font-medium'>
                                            ৳
                                            {(
                                                profile.credit_score
                                                    .max_credit_limit || 0
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Available
                                        </span>
                                        <span className='font-medium text-green-400'>
                                            ৳
                                            {(
                                                profile.credit_score
                                                    .available_credit || 0
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Total Transactions
                                        </span>
                                        <span>
                                            {profile.credit_score
                                                .total_transactions || 0}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            On-Time Payments
                                        </span>
                                        <span className='text-green-400'>
                                            {profile.credit_score
                                                .on_time_payments || 0}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Defaults
                                        </span>
                                        <span className='text-red-400'>
                                            {profile.credit_score.defaults || 0}
                                        </span>
                                    </div>
                                    {profile.credit_score.tier && (
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Tier
                                            </span>
                                            <span
                                                className={`font-bold ${getTierColor(profile.credit_score.tier.name)}`}
                                            >
                                                {profile.credit_score.tier.name}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {profile.verification && (
                                <div className='bg-background rounded-xl p-4 space-y-2'>
                                    <h3 className='font-semibold mb-2'>
                                        Verification
                                    </h3>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Account Verified
                                        </span>
                                        <span
                                            className={
                                                profile.verification.is_verified
                                                    ? "text-green-400"
                                                    : "text-red-400"
                                            }
                                        >
                                            {profile.verification.is_verified
                                                ? "Yes"
                                                : "No"}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            NID Verified
                                        </span>
                                        <span
                                            className={
                                                profile.verification
                                                    .nid_verified
                                                    ? "text-green-400"
                                                    : "text-red-400"
                                            }
                                        >
                                            {profile.verification.nid_verified
                                                ? "Yes"
                                                : "No"}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Main Component ──────────────────────────────────────────
export function BankUsersTab({setSelectedUserForOffer, setShowLoanOfferModal}) {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        total_pages: 1,
    });
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({page, limit: 20});
                if (searchQuery.trim()) params.set("query", searchQuery.trim());
                const res = await api.get(`/bank/users?${params}`);
                if (res.error) throw new Error(res.error);
                const d = res.data?.data || res.data;
                setUsers(d?.users || []);
                setPagination(
                    d?.pagination || {
                        page,
                        limit: 20,
                        total: 0,
                        total_pages: 1,
                    },
                );
            } catch (err) {
                console.error("Fetch bank users error:", err);
            } finally {
                setLoading(false);
            }
        },
        [searchQuery],
    );

    useEffect(() => {
        const t = setTimeout(() => fetchUsers(1), 400);
        return () => clearTimeout(t);
    }, [searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        fetchUsers(1);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className='space-y-6'>
            {/* Search */}
            <div className='relative'>
                <input
                    type='text'
                    placeholder='Search by name, email, phone, or NID...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                />
                <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                    <SearchIcon />
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className='flex justify-center py-10'>
                    <div className='w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin' />
                </div>
            )}

            {/* Empty state */}
            {!loading && users.length === 0 && (
                <div className='text-center py-16 text-text-secondary'>
                    <p className='text-lg font-medium mb-1'>No users found</p>
                    <p className='text-sm'>
                        Try searching by name, phone, email, or NID number
                    </p>
                </div>
            )}

            {/* Users Grid */}
            {!loading && users.length > 0 && (
                <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {users.map((user) => (
                        <div
                            key={user.id}
                            className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                        >
                            <div className='flex items-start justify-between mb-4'>
                                <div className='flex items-center gap-3'>
                                    <div className='w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold'>
                                        {(user.first_name || "?").charAt(0)}
                                        {(user.last_name || "").charAt(0)}
                                    </div>
                                    <div>
                                        <p className='font-semibold'>
                                            {user.first_name} {user.last_name}
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            {user.phone}
                                        </p>
                                    </div>
                                </div>
                                {user.is_verified && (
                                    <span className='text-green-400'>✓</span>
                                )}
                            </div>

                            <div className='space-y-3'>
                                <div className='flex justify-between text-sm'>
                                    <span className='text-text-secondary'>
                                        Credit Score
                                    </span>
                                    <span
                                        className={`font-bold text-lg ${getCreditScoreColor(user.credit_score)}`}
                                    >
                                        {user.credit_score || "N/A"}
                                    </span>
                                </div>
                                {user.credit_tier && (
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Credit Tier
                                        </span>
                                        <span
                                            className={`font-bold ${getTierColor(user.credit_tier)}`}
                                        >
                                            {user.credit_tier}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className='flex gap-2 mt-4 pt-4 border-t border-white/10'>
                                <button
                                    onClick={() => setSelectedUser(user)}
                                    className='flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors'
                                >
                                    View Profile
                                </button>
                                <button
                                    onClick={() => {
                                        if (setSelectedUserForOffer)
                                            setSelectedUserForOffer(user);
                                        if (setShowLoanOfferModal)
                                            setShowLoanOfferModal(true);
                                    }}
                                    className='flex-1 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors'
                                >
                                    Send Offer
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination.total_pages > 1 && (
                <div className='flex justify-center gap-2 pt-4'>
                    <button
                        onClick={() => fetchUsers(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-40 hover:bg-white/10 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-sm text-text-secondary'>
                        Page {pagination.page} of {pagination.total_pages}
                    </span>
                    <button
                        onClick={() => fetchUsers(pagination.page + 1)}
                        disabled={pagination.page >= pagination.total_pages}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-40 hover:bg-white/10 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Profile Modal */}
            <UserProfileModal
                user={selectedUser}
                onClose={() => setSelectedUser(null)}
            />
        </div>
    );
}
