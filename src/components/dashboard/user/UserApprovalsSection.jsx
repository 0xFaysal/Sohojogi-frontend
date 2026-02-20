"use client";

import {useState, useEffect, useCallback} from "react";
import {toast} from "react-toastify";
import {useUserStore} from "@/store/userStore";

// ─── Icons ───────────────────────────────────────────────
const AlertIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z'
        />
    </svg>
);

const CheckCircleIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const XCircleIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const FlagIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z'
        />
    </svg>
);

const ClockIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const ShopIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z'
        />
    </svg>
);

const ChevronDownIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M19 9l-7 7-7-7'
        />
    </svg>
);

const ChevronUpIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M5 15l7-7 7 7'
        />
    </svg>
);

// ─── Helpers ─────────────────────────────────────────────
function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

function formatCurrency(n) {
    return `৳${(n || 0).toLocaleString("en-BD")}`;
}

function formatDate(dateStr) {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// ─── Skeletons ───────────────────────────────────────────
function ApprovalCardSkeleton() {
    return (
        <div className='p-5 bg-surface rounded-2xl border border-border animate-pulse'>
            <div className='flex items-start gap-4'>
                <div className='w-12 h-12 rounded-xl bg-surface-alt' />
                <div className='flex-1 space-y-2'>
                    <div className='h-4 bg-surface-alt rounded w-1/3' />
                    <div className='h-3 bg-surface-alt rounded w-1/2' />
                    <div className='h-3 bg-surface-alt rounded w-1/4' />
                </div>
                <div className='h-8 bg-surface-alt rounded-xl w-20' />
            </div>
        </div>
    );
}

// ─── Dispute Types ───────────────────────────────────────
const DISPUTE_TYPES = [
    {
        value: "WRONG_AMOUNT",
        label: "Wrong Amount",
        description: "The recorded amount is incorrect",
    },
    {
        value: "FAKE_TRANSACTION",
        label: "Fake Transaction",
        description: "I never made this purchase",
    },
    {
        value: "PAYMENT_NOT_RECORDED",
        label: "Already Paid",
        description: "I already paid but it still shows as due",
    },
    {
        value: "QUALITY_ISSUE",
        label: "Quality Issue",
        description: "Products/services were not as promised",
    },
    {
        value: "ACCOUNT_COMPROMISE",
        label: "Account Compromised",
        description: "Someone used my account without permission",
    },
    {value: "OTHER", label: "Other", description: "Any other issue"},
];

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════
export function UserApprovalsSection() {
    const {
        pendingApprovals,
        pendingApprovalsTotal,
        pendingApprovalsLoading,
        fetchPendingApprovals,
        approveTransaction,
        rejectTransaction,
        createDispute,
        fetchTransactionDetail,
    } = useUserStore();

    // UI state
    const [collapsed, setCollapsed] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [expandedCard, setExpandedCard] = useState(null);
    const [cardDetails, setCardDetails] = useState({});

    // Modals
    const [confirmModal, setConfirmModal] = useState(null); // { dueId, shopName, amount }
    const [rejectModal, setRejectModal] = useState(null); // { dueId, shopName, amount }
    const [disputeModal, setDisputeModal] = useState(null); // { dueId, shopName, amount }
    const [rejectReason, setRejectReason] = useState("");
    const [disputeForm, setDisputeForm] = useState({
        type: "",
        amount: "",
        description: "",
    });

    useEffect(() => {
        fetchPendingApprovals();
    }, [fetchPendingApprovals]);

    // Expand a card to show items
    const toggleExpand = useCallback(
        async (dueId) => {
            if (expandedCard === dueId) {
                setExpandedCard(null);
                return;
            }
            setExpandedCard(dueId);
            if (!cardDetails[dueId]) {
                const detail = await fetchTransactionDetail(dueId);
                if (detail) {
                    setCardDetails((prev) => ({...prev, [dueId]: detail}));
                }
            }
        },
        [expandedCard, cardDetails, fetchTransactionDetail],
    );

    // ── Actions ──────────────────────────────────────────
    const handleApprove = async () => {
        if (!confirmModal) return;
        const {dueId} = confirmModal;
        setActionLoading(dueId);
        const result = await approveTransaction(dueId);
        setActionLoading(null);
        setConfirmModal(null);
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Transaction approved successfully!");
        }
    };

    const handleReject = async () => {
        if (!rejectModal) return;
        const {dueId} = rejectModal;
        if (rejectReason.trim().length < 10) {
            toast.error("Reason must be at least 10 characters");
            return;
        }
        setActionLoading(dueId);
        const result = await rejectTransaction(dueId, rejectReason.trim());
        setActionLoading(null);
        setRejectModal(null);
        setRejectReason("");
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Transaction rejected successfully");
        }
    };

    const handleDispute = async () => {
        if (!disputeModal) return;
        const {dueId} = disputeModal;
        if (!disputeForm.type) {
            toast.error("Please select a dispute type");
            return;
        }
        if (disputeForm.description.trim().length < 20) {
            toast.error("Description must be at least 20 characters");
            return;
        }
        setActionLoading(dueId);
        const payload = {
            dispute_type: disputeForm.type,
            description: disputeForm.description.trim(),
            ...(disputeForm.amount && {
                amount_disputed: parseFloat(disputeForm.amount),
            }),
        };
        const result = await createDispute(dueId, payload);
        setActionLoading(null);
        setDisputeModal(null);
        setDisputeForm({type: "", amount: "", description: ""});
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success(
                "Dispute filed successfully. We'll review it shortly.",
            );
        }
    };

    // ── Don't render if no pending ───────────────────────
    if (!pendingApprovalsLoading && pendingApprovals.length === 0) {
        return null;
    }

    return (
        <>
            {/* ═══ Pending Approvals Banner ═══ */}
            <div className='mb-6'>
                {/* Header bar */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className='w-full flex items-center justify-between p-4 bg-amber-500/10 border border-amber-500/30 rounded-t-2xl hover:bg-amber-500/15 transition-colors'
                >
                    <div className='flex items-center gap-3'>
                        <div className='p-2 bg-amber-500/20 rounded-xl text-amber-400 animate-pulse'>
                            <AlertIcon />
                        </div>
                        <div className='text-left'>
                            <h3 className='font-semibold text-amber-300'>
                                Pending Transaction Approvals
                            </h3>
                            <p className='text-sm text-amber-400/80'>
                                {pendingApprovalsLoading
                                    ? "Loading..."
                                    : `${pendingApprovalsTotal} transaction${pendingApprovalsTotal !== 1 ? "s" : ""} awaiting your approval`}
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center gap-2'>
                        {pendingApprovalsTotal > 0 && (
                            <span className='px-3 py-1 bg-amber-500 text-black font-bold text-sm rounded-full'>
                                {pendingApprovalsTotal}
                            </span>
                        )}
                        <span className='text-amber-400'>
                            {collapsed ? (
                                <ChevronDownIcon />
                            ) : (
                                <ChevronUpIcon />
                            )}
                        </span>
                    </div>
                </button>

                {/* Cards list */}
                {!collapsed && (
                    <div className='border border-t-0 border-amber-500/20 rounded-b-2xl bg-surface/50 p-4 space-y-4'>
                        {pendingApprovalsLoading ? (
                            <div className='space-y-3'>
                                <ApprovalCardSkeleton />
                                <ApprovalCardSkeleton />
                            </div>
                        ) : (
                            pendingApprovals.map((due) => {
                                const id = due.id || due.due_id;
                                const shopName =
                                    due.shop_name ||
                                    due.shopName ||
                                    "Unknown Shop";
                                const amount =
                                    due.total_amount ||
                                    due.original_amount ||
                                    due.amount ||
                                    0;
                                const description = due.description || "";
                                const createdAt = due.created_at || "";
                                const dueDate = due.due_date || "";
                                const itemCount = due.item_count || 0;
                                const shopLogo = due.shop_logo;
                                const shopType = due.shop_type || "";
                                const isExpanded = expandedCard === id;
                                const detail =
                                    cardDetails[id]?.transaction ||
                                    cardDetails[id];
                                const items = detail?.items || [];
                                const isLoading = actionLoading === id;

                                return (
                                    <div
                                        key={id}
                                        className='bg-surface rounded-2xl border border-amber-500/20 overflow-hidden hover:border-amber-500/40 transition-all'
                                    >
                                        {/* Card header */}
                                        <div className='p-5'>
                                            <div className='flex items-start gap-4'>
                                                {/* Shop avatar */}
                                                <div className='shrink-0 w-12 h-12 rounded-xl bg-linear-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-lg'>
                                                    {shopLogo ? (
                                                        <img
                                                            src={shopLogo}
                                                            alt=''
                                                            className='w-full h-full rounded-xl object-cover'
                                                        />
                                                    ) : (
                                                        shopName
                                                            .charAt(0)
                                                            .toUpperCase()
                                                    )}
                                                </div>

                                                {/* Info */}
                                                <div className='flex-1 min-w-0'>
                                                    <div className='flex items-center gap-2 mb-1'>
                                                        <h4 className='font-semibold truncate'>
                                                            {shopName}
                                                        </h4>
                                                        {shopType && (
                                                            <span className='px-2 py-0.5 bg-surface-alt text-text-secondary text-xs rounded-full capitalize shrink-0'>
                                                                {shopType}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className='text-sm text-text-secondary line-clamp-1'>
                                                        {description ||
                                                            `Added a credit transaction of ${formatCurrency(amount)}`}
                                                    </p>
                                                    <div className='flex flex-wrap items-center gap-3 mt-2 text-xs text-text-secondary'>
                                                        <span className='flex items-center gap-1'>
                                                            <ClockIcon />
                                                            {timeAgo(createdAt)}
                                                        </span>
                                                        {dueDate && (
                                                            <span>
                                                                Due:{" "}
                                                                {
                                                                    formatDate(
                                                                        dueDate,
                                                                    ).split(
                                                                        ",",
                                                                    )[0]
                                                                }
                                                            </span>
                                                        )}
                                                        {itemCount > 0 && (
                                                            <span>
                                                                {itemCount} item
                                                                {itemCount > 1
                                                                    ? "s"
                                                                    : ""}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Amount */}
                                                <div className='text-right shrink-0'>
                                                    <p className='text-xl font-bold text-amber-400'>
                                                        {formatCurrency(amount)}
                                                    </p>
                                                    <span className='inline-block px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full mt-1'>
                                                        Awaiting Approval
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Expand toggle */}
                                            {itemCount > 0 && (
                                                <button
                                                    onClick={() =>
                                                        toggleExpand(id)
                                                    }
                                                    className='mt-3 flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors'
                                                >
                                                    {isExpanded ? (
                                                        <ChevronUpIcon />
                                                    ) : (
                                                        <ChevronDownIcon />
                                                    )}
                                                    {isExpanded
                                                        ? "Hide"
                                                        : "View"}{" "}
                                                    item details
                                                </button>
                                            )}

                                            {/* Expanded items */}
                                            {isExpanded && (
                                                <div className='mt-3 p-3 bg-surface-alt rounded-xl space-y-2 max-h-48 overflow-y-auto'>
                                                    {items.length > 0 ? (
                                                        <>
                                                            {items.map(
                                                                (item, idx) => (
                                                                    <div
                                                                        key={
                                                                            item.item_id ||
                                                                            idx
                                                                        }
                                                                        className='flex justify-between text-sm py-1 border-b border-border last:border-0'
                                                                    >
                                                                        <div>
                                                                            <span>
                                                                                {item.item_name ||
                                                                                    item.product_name ||
                                                                                    `Item ${idx + 1}`}
                                                                            </span>
                                                                            {item.quantity >
                                                                                1 && (
                                                                                <span className='text-text-secondary ml-1'>
                                                                                    ×
                                                                                    {
                                                                                        item.quantity
                                                                                    }
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <span className='font-medium'>
                                                                            {formatCurrency(
                                                                                item.total_price ||
                                                                                    item.unit_price,
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                ),
                                                            )}
                                                            {/* Show items total and due breakdown */}
                                                            <div className='pt-2 border-t border-border space-y-1'>
                                                                {(() => {
                                                                    const itemsTotal =
                                                                        items.reduce(
                                                                            (
                                                                                s,
                                                                                i,
                                                                            ) =>
                                                                                s +
                                                                                parseFloat(
                                                                                    i.total_price ||
                                                                                        i.unit_price ||
                                                                                        0,
                                                                                ),
                                                                            0,
                                                                        );
                                                                    return (
                                                                        <div className='flex justify-between text-sm font-semibold'>
                                                                            <span>
                                                                                Due
                                                                                Amount
                                                                            </span>
                                                                            <span className='text-amber-400'>
                                                                                {formatCurrency(
                                                                                    amount,
                                                                                )}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className='flex items-center justify-center py-3'>
                                                            <div className='w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mr-2' />
                                                            <span className='text-sm text-text-secondary'>
                                                                Loading items...
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Action bar */}
                                        <div className='flex border-t border-border'>
                                            <button
                                                onClick={() =>
                                                    setConfirmModal({
                                                        dueId: id,
                                                        shopName,
                                                        amount,
                                                    })
                                                }
                                                disabled={isLoading}
                                                className='flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-green-400 hover:bg-green-500/10 disabled:opacity-50 transition-all border-r border-border'
                                            >
                                                <CheckCircleIcon />
                                                <span className='hidden sm:inline'>
                                                    Approve
                                                </span>
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setRejectModal({
                                                        dueId: id,
                                                        shopName,
                                                        amount,
                                                    })
                                                }
                                                disabled={isLoading}
                                                className='flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition-all border-r border-border'
                                            >
                                                <XCircleIcon />
                                                <span className='hidden sm:inline'>
                                                    Reject
                                                </span>
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setDisputeForm({
                                                        type: "",
                                                        amount: String(amount),
                                                        description: "",
                                                    });
                                                    setDisputeModal({
                                                        dueId: id,
                                                        shopName,
                                                        amount,
                                                    });
                                                }}
                                                disabled={isLoading}
                                                className='flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-amber-400 hover:bg-amber-500/10 disabled:opacity-50 transition-all'
                                            >
                                                <FlagIcon />
                                                <span className='hidden sm:inline'>
                                                    Dispute
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {/* ═══ Approve Confirmation Modal ═══ */}
            {confirmModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => setConfirmModal(null)}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                        <div className='text-center mb-6'>
                            <div className='w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center text-green-400'>
                                <CheckCircleIcon />
                            </div>
                            <h3 className='text-lg font-bold'>
                                Approve Transaction
                            </h3>
                            <p className='text-sm text-text-secondary mt-2'>
                                You are about to approve a credit of{" "}
                                <span className='font-bold text-green-400'>
                                    {formatCurrency(confirmModal.amount)}
                                </span>{" "}
                                from{" "}
                                <span className='font-semibold'>
                                    {confirmModal.shopName}
                                </span>
                                .
                            </p>
                        </div>

                        <div className='p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-6'>
                            <p className='text-sm text-amber-400'>
                                <strong>Important:</strong> By approving, this
                                amount will be added to your outstanding
                                balance. Make sure you recognize this
                                transaction.
                            </p>
                        </div>

                        <div className='flex gap-3'>
                            <button
                                onClick={() => setConfirmModal(null)}
                                className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleApprove}
                                disabled={actionLoading === confirmModal.dueId}
                                className='flex-1 px-4 py-3 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-all'
                            >
                                {actionLoading === confirmModal.dueId ? (
                                    <span className='flex items-center justify-center gap-2'>
                                        <span className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                                        Approving...
                                    </span>
                                ) : (
                                    "Confirm Approval"
                                )}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* ═══ Reject Modal ═══ */}
            {rejectModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => {
                            setRejectModal(null);
                            setRejectReason("");
                        }}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border p-6 z-101'>
                        <div className='mb-5'>
                            <div className='flex items-center gap-3 mb-2'>
                                <div className='p-2 bg-red-500/20 rounded-xl text-red-400'>
                                    <XCircleIcon />
                                </div>
                                <h3 className='text-lg font-bold'>
                                    Reject Transaction
                                </h3>
                            </div>
                            <p className='text-sm text-text-secondary'>
                                Rejecting{" "}
                                <span className='font-bold text-text'>
                                    {formatCurrency(rejectModal.amount)}
                                </span>{" "}
                                from{" "}
                                <span className='font-semibold'>
                                    {rejectModal.shopName}
                                </span>
                                .
                            </p>
                        </div>

                        <div>
                            <label className='block text-sm text-text-secondary mb-2'>
                                Reason for rejection{" "}
                                <span className='text-red-400'>*</span>
                            </label>
                            <textarea
                                value={rejectReason}
                                onChange={(e) =>
                                    setRejectReason(e.target.value)
                                }
                                placeholder='Explain why you are rejecting this transaction (min. 10 characters)...'
                                rows={4}
                                className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-red-500 focus:outline-none resize-none text-sm transition-colors'
                            />
                            <p
                                className={`text-xs mt-1 ${rejectReason.length < 10 ? "text-text-secondary" : "text-green-400"}`}
                            >
                                {rejectReason.length}/500 characters
                            </p>
                        </div>

                        <div className='flex gap-3 mt-5'>
                            <button
                                onClick={() => {
                                    setRejectModal(null);
                                    setRejectReason("");
                                }}
                                className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={
                                    rejectReason.trim().length < 10 ||
                                    actionLoading === rejectModal.dueId
                                }
                                className='flex-1 px-4 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-all'
                            >
                                {actionLoading === rejectModal.dueId ? (
                                    <span className='flex items-center justify-center gap-2'>
                                        <span className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                                        Rejecting...
                                    </span>
                                ) : (
                                    "Reject Transaction"
                                )}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* ═══ Dispute Modal ═══ */}
            {disputeModal && (
                <>
                    <div
                        className='fixed inset-0 bg-black/60 z-100'
                        onClick={() => {
                            setDisputeModal(null);
                            setDisputeForm({
                                type: "",
                                amount: "",
                                description: "",
                            });
                        }}
                    />
                    <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-surface rounded-2xl border border-border p-6 z-101 max-h-[90vh] overflow-y-auto'>
                        <div className='mb-5'>
                            <div className='flex items-center gap-3 mb-2'>
                                <div className='p-2 bg-amber-500/20 rounded-xl text-amber-400'>
                                    <FlagIcon />
                                </div>
                                <h3 className='text-lg font-bold'>
                                    Dispute Transaction
                                </h3>
                            </div>
                            <p className='text-sm text-text-secondary'>
                                Flag an issue with{" "}
                                <span className='font-bold text-text'>
                                    {formatCurrency(disputeModal.amount)}
                                </span>{" "}
                                from{" "}
                                <span className='font-semibold'>
                                    {disputeModal.shopName}
                                </span>
                                .
                            </p>
                        </div>

                        <div className='space-y-4'>
                            {/* Dispute type selection */}
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Issue Type{" "}
                                    <span className='text-red-400'>*</span>
                                </label>
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                                    {DISPUTE_TYPES.map((dt) => (
                                        <button
                                            key={dt.value}
                                            type='button'
                                            onClick={() =>
                                                setDisputeForm((f) => ({
                                                    ...f,
                                                    type: dt.value,
                                                }))
                                            }
                                            className={`p-3 rounded-xl border text-left transition-all ${
                                                disputeForm.type === dt.value
                                                    ? "border-amber-500 bg-amber-500/10"
                                                    : "border-border hover:border-amber-500/50"
                                            }`}
                                        >
                                            <p className='font-medium text-sm'>
                                                {dt.label}
                                            </p>
                                            <p className='text-xs text-text-secondary mt-0.5'>
                                                {dt.description}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Disputed amount */}
                            {disputeForm.type === "WRONG_AMOUNT" && (
                                <div>
                                    <label className='block text-sm text-text-secondary mb-2'>
                                        Correct Amount (optional)
                                    </label>
                                    <div className='relative'>
                                        <span className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                                            ৳
                                        </span>
                                        <input
                                            type='number'
                                            value={disputeForm.amount}
                                            onChange={(e) =>
                                                setDisputeForm((f) => ({
                                                    ...f,
                                                    amount: e.target.value,
                                                }))
                                            }
                                            placeholder='0.00'
                                            step='0.01'
                                            className='w-full pl-8 pr-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-amber-500 focus:outline-none text-sm transition-colors'
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div>
                                <label className='block text-sm text-text-secondary mb-2'>
                                    Describe the issue{" "}
                                    <span className='text-red-400'>*</span>
                                </label>
                                <textarea
                                    value={disputeForm.description}
                                    onChange={(e) =>
                                        setDisputeForm((f) => ({
                                            ...f,
                                            description: e.target.value,
                                        }))
                                    }
                                    placeholder='Provide details about the issue (min. 20 characters)...'
                                    rows={4}
                                    className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-amber-500 focus:outline-none resize-none text-sm transition-colors'
                                />
                                <p
                                    className={`text-xs mt-1 ${disputeForm.description.length < 20 ? "text-text-secondary" : "text-green-400"}`}
                                >
                                    {disputeForm.description.length}/2000
                                    characters
                                </p>
                            </div>
                        </div>

                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={() => {
                                    setDisputeModal(null);
                                    setDisputeForm({
                                        type: "",
                                        amount: "",
                                        description: "",
                                    });
                                }}
                                className='flex-1 px-4 py-3 border border-border rounded-xl text-sm hover:bg-surface-alt transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDispute}
                                disabled={
                                    !disputeForm.type ||
                                    disputeForm.description.trim().length <
                                        20 ||
                                    actionLoading === disputeModal.dueId
                                }
                                className='flex-1 px-4 py-3 bg-amber-500 text-black rounded-xl text-sm font-medium hover:bg-amber-400 disabled:opacity-50 transition-all'
                            >
                                {actionLoading === disputeModal.dueId ? (
                                    <span className='flex items-center justify-center gap-2'>
                                        <span className='w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin' />
                                        Filing...
                                    </span>
                                ) : (
                                    "File Dispute"
                                )}
                            </button>
                        </div>

                        <p className='text-xs text-text-secondary mt-4 p-3 bg-surface-alt rounded-lg'>
                            Once filed, our team will review the dispute within
                            24-48 hours. You can track the status from your
                            transactions page.
                        </p>
                    </div>
                </>
            )}
        </>
    );
}
