"use client";

import {useState, useEffect, useCallback} from "react";
import api, {BASE_URL} from "@/services/api";
import {CheckIcon, XIcon, EyeIcon} from "@/components/dashboard/shared";

const SERVER_URL = BASE_URL.replace(/\/api\/v1$/, "");

export function AdminVerificationTab() {
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null); // shopId being acted on
    const [rejectId, setRejectId] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [expandedId, setExpandedId] = useState(null);
    const [toast, setToast] = useState(null);

    const showToast = useCallback((msg, type = "success") => {
        setToast({msg, type});
        setTimeout(() => setToast(null), 3000);
    }, []);

    const fetchPending = useCallback(async () => {
        const res = await api.get("/admin/shops/pending");
        if (res.error) {
            showToast("Failed to load pending shops", "error");
        } else {
            const d = res.data?.data || res.data;
            setShops(Array.isArray(d) ? d : d.shops || []);
        }
        setLoading(false);
    }, [showToast]);

    useEffect(() => {
        (async () => {
            await fetchPending();
        })();
    }, [fetchPending]);

    const handleApprove = async (shopId) => {
        setActionLoading(shopId);
        const res = await api.post(`/admin/shops/${shopId}/approve`, {
            action: "APPROVE",
        });
        if (res.error) {
            showToast(res.error || "Approval failed", "error");
        } else {
            showToast("Shop approved successfully!");
            setShops((prev) => prev.filter((s) => s.id !== shopId));
        }
        setActionLoading(null);
    };

    const handleReject = async () => {
        if (!rejectId || rejectReason.trim().length < 10) return;
        setActionLoading(rejectId);
        const res = await api.post(`/admin/shops/${rejectId}/approve`, {
            action: "REJECT",
            rejection_reason: rejectReason,
        });
        if (res.error) {
            showToast(res.error || "Rejection failed", "error");
        } else {
            showToast("Shop rejected.");
            setShops((prev) => prev.filter((s) => s.id !== rejectId));
            setRejectId(null);
            setRejectReason("");
        }
        setActionLoading(null);
    };

    return (
        <div className='space-y-6'>
            {/* Toast */}
            {toast && (
                <div
                    className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${toast.type === "error" ? "bg-red-500/90 text-white" : "bg-green-500/90 text-white"}`}
                >
                    {toast.msg}
                </div>
            )}

            {/* Summary */}
            <div className='flex gap-4 flex-wrap items-center'>
                <div className='px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-medium'>
                    Pending Shops ({shops.length})
                </div>
                <button
                    onClick={() => {
                        setLoading(true);
                        fetchPending();
                    }}
                    disabled={loading}
                    className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5 transition-colors disabled:opacity-50'
                >
                    {loading ? "Refreshing..." : "🔄 Refresh"}
                </button>
            </div>

            {/* Loading */}
            {loading ? (
                <div className='flex justify-center py-16'>
                    <div className='animate-spin w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full' />
                </div>
            ) : shops.length === 0 ? (
                <div className='text-center py-16 text-text-secondary'>
                    <p className='text-4xl mb-3'>✅</p>
                    <p className='text-lg font-medium'>All caught up!</p>
                    <p className='text-sm mt-1'>
                        No shops pending verification.
                    </p>
                </div>
            ) : (
                <div className='space-y-4'>
                    {shops.map((shop) => (
                        <div
                            key={shop.id}
                            className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'
                        >
                            <div className='p-6'>
                                <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
                                    <div className='flex items-center gap-4'>
                                        <div className='w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center text-2xl shrink-0 overflow-hidden'>
                                            {shop.logo || shop.shop_logo ? (
                                                <img
                                                    src={(() => {
                                                        const l =
                                                            shop.logo ||
                                                            shop.shop_logo;
                                                        return l.startsWith(
                                                            "http",
                                                        )
                                                            ? l
                                                            : `${SERVER_URL}${l}`;
                                                    })()}
                                                    alt=''
                                                    className='w-full h-full object-cover'
                                                />
                                            ) : (
                                                "🏪"
                                            )}
                                        </div>
                                        <div className='min-w-0'>
                                            <h3 className='font-semibold text-lg truncate'>
                                                {shop.shop_name ||
                                                    shop.shopName}
                                            </h3>
                                            <p className='text-text-secondary text-sm'>
                                                {shop.shop_email || shop.email}{" "}
                                                •{" "}
                                                {shop.shop_phone || shop.phone}
                                            </p>
                                            <p className='text-text-secondary text-sm'>
                                                Owner:{" "}
                                                {shop.owner_name ||
                                                    shop.owner?.name ||
                                                    "—"}{" "}
                                                • Code:{" "}
                                                {shop.shop_code ||
                                                    shop.shopCode ||
                                                    "—"}
                                            </p>
                                            <p className='text-text-secondary text-xs mt-0.5'>
                                                Registered:{" "}
                                                {shop.created_at ||
                                                shop.createdAt
                                                    ? new Date(
                                                          shop.created_at ||
                                                              shop.createdAt,
                                                      ).toLocaleString()
                                                    : "—"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className='flex flex-col lg:items-end gap-3'>
                                        <div className='flex flex-wrap gap-2'>
                                            {shop.trade_license_no && (
                                                <span className='px-3 py-1 bg-surface-light rounded-lg text-xs'>
                                                    📜 Trade License
                                                </span>
                                            )}
                                            {shop.tin_number && (
                                                <span className='px-3 py-1 bg-surface-light rounded-lg text-xs'>
                                                    🔢 TIN
                                                </span>
                                            )}
                                            {shop.shop_type && (
                                                <span className='px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-lg text-xs text-purple-400'>
                                                    {shop.shop_type}
                                                </span>
                                            )}
                                        </div>
                                        <div className='flex gap-2'>
                                            <button
                                                onClick={() =>
                                                    setExpandedId(
                                                        expandedId === shop.id
                                                            ? null
                                                            : shop.id,
                                                    )
                                                }
                                                className='flex items-center gap-1 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors'
                                            >
                                                <EyeIcon /> Details
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleApprove(shop.id)
                                                }
                                                disabled={
                                                    actionLoading === shop.id
                                                }
                                                className='flex items-center gap-1 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors disabled:opacity-50'
                                            >
                                                <CheckIcon />{" "}
                                                {actionLoading === shop.id
                                                    ? "..."
                                                    : "Approve"}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setRejectId(shop.id);
                                                    setRejectReason("");
                                                }}
                                                disabled={
                                                    actionLoading === shop.id
                                                }
                                                className='flex items-center gap-1 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors disabled:opacity-50'
                                            >
                                                <XIcon /> Reject
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Details */}
                            {expandedId === shop.id && (
                                <div className='border-t border-white/10 p-6 bg-background/50'>
                                    <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3'>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Shop Code
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {shop.shop_code ||
                                                    shop.shopCode ||
                                                    "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Trade License
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {shop.trade_license_no || "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                TIN Number
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {shop.tin_number || "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Status
                                            </p>
                                            <p className='font-medium text-sm text-blue-400'>
                                                {shop.status ||
                                                    "EMAIL_VERIFIED"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Location
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {[
                                                    shop.thana,
                                                    shop.district,
                                                    shop.division,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ") || "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Owner Phone
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {shop.owner_phone || "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Owner Email
                                            </p>
                                            <p className='font-medium text-sm truncate'>
                                                {shop.owner_email || "—"}
                                            </p>
                                        </div>
                                        <div className='bg-surface rounded-lg p-3 border border-white/5'>
                                            <p className='text-xs text-text-secondary'>
                                                Email Verified
                                            </p>
                                            <p className='font-medium text-sm'>
                                                {shop.email_verified
                                                    ? "✅ Yes"
                                                    : "❌ No"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Reject Modal */}
            {rejectId && (
                <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
                    <div
                        className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                        onClick={() => setRejectId(null)}
                    />
                    <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg'>
                        <div className='flex items-center justify-between p-6 border-b border-white/10'>
                            <h2 className='text-xl font-bold'>Reject Shop</h2>
                            <button
                                onClick={() => setRejectId(null)}
                                className='p-2 hover:bg-white/10 rounded-lg transition-colors'
                            >
                                <XIcon />
                            </button>
                        </div>
                        <div className='p-6 space-y-4'>
                            <div className='bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400'>
                                The shop owner will be notified of this
                                rejection with the reason provided below.
                            </div>
                            <div>
                                <label className='block text-sm font-medium text-text-secondary mb-1'>
                                    Rejection Reason * (min 10 characters)
                                </label>
                                <textarea
                                    value={rejectReason}
                                    onChange={(e) =>
                                        setRejectReason(e.target.value)
                                    }
                                    rows={3}
                                    placeholder='Explain why this shop registration is being rejected...'
                                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                                />
                            </div>
                            <button
                                disabled={
                                    rejectReason.trim().length < 10 ||
                                    actionLoading === rejectId
                                }
                                onClick={handleReject}
                                className='w-full py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50'
                            >
                                {actionLoading === rejectId
                                    ? "Rejecting..."
                                    : "Confirm Rejection"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
