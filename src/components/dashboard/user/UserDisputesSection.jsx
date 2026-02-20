"use client";

import {useEffect, useState, useCallback} from "react";
import {toast} from "react-toastify";
import {useUserStore} from "@/store/userStore";

// ─── Icons ─────────────────────────────────────
const XIcon = () => (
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
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);
const SendIcon = () => (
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
            d='M12 19l9 2-9-18-9 18 9-2zm0 0v-8'
        />
    </svg>
);

function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}

function timeAgo(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

const DISPUTE_STATUS = {
    OPEN: {label: "Open", color: "bg-blue-500/10 text-blue-400"},
    UNDER_REVIEW: {
        label: "Under Review",
        color: "bg-amber-500/10 text-amber-400",
    },
    RESOLVED: {label: "Resolved", color: "bg-green-500/10 text-green-400"},
    REJECTED: {label: "Rejected", color: "bg-red-500/10 text-red-400"},
    ESCALATED: {label: "Escalated", color: "bg-purple-500/10 text-purple-400"},
};

const DISPUTE_TYPE_LABELS = {
    PAYMENT_NOT_RECORDED: "Payment Not Recorded",
    WRONG_AMOUNT: "Wrong Amount",
    FAKE_TRANSACTION: "Fake Transaction",
    NON_PAYMENT: "Non-Payment",
    QUALITY_ISSUE: "Quality Issue",
    ACCOUNT_COMPROMISE: "Account Compromise",
    OTHER: "Other",
};

// ═════════════════════════════════════════════════
// ── Dispute Detail Modal ────────────────────────
// ═════════════════════════════════════════════════
function DisputeDetailModal({disputeId, onClose}) {
    const {fetchDisputeDetail, addDisputeMessage} = useUserStore();
    const [dispute, setDispute] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const loadDetail = useCallback(async () => {
        setLoading(true);
        const res = await fetchDisputeDetail(disputeId);
        setDispute(res?.data || res);
        setLoading(false);
    }, [disputeId, fetchDisputeDetail]);

    useEffect(() => {
        if (!disputeId) return;
        let cancelled = false;
        (async () => {
            setLoading(true);
            const res = await fetchDisputeDetail(disputeId);
            if (!cancelled) {
                setDispute(res?.data || res);
                setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [disputeId, fetchDisputeDetail]);

    const handleSendMessage = async () => {
        if (!message.trim()) return;
        setSending(true);
        const res = await addDisputeMessage(disputeId, {
            message: message.trim(),
        });
        setSending(false);
        if (res?.error) {
            toast.error("Failed to send message");
        } else {
            setMessage("");
            loadDetail();
        }
    };

    const statusInfo = dispute
        ? DISPUTE_STATUS[dispute.status] || DISPUTE_STATUS.OPEN
        : DISPUTE_STATUS.OPEN;
    const messages = dispute?.messages || [];

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-0 right-0 h-full w-full max-w-lg bg-surface border-l border-border z-101 flex flex-col'>
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-border'>
                    <div>
                        <h3 className='font-bold text-lg'>Dispute Details</h3>
                        <p className='text-sm text-text-secondary font-mono'>
                            {dispute?.dispute_code || "Loading..."}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className='p-2 hover:bg-surface-alt rounded-xl transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {loading ? (
                    <div className='flex-1 flex items-center justify-center'>
                        <div className='w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                    </div>
                ) : dispute ? (
                    <>
                        {/* Dispute Info */}
                        <div className='p-5 border-b border-border space-y-4'>
                            <div className='flex items-start justify-between'>
                                <div>
                                    <p className='text-sm text-text-secondary'>
                                        Type
                                    </p>
                                    <p className='font-medium'>
                                        {DISPUTE_TYPE_LABELS[
                                            dispute.dispute_type
                                        ] || dispute.dispute_type}
                                    </p>
                                </div>
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}
                                >
                                    {statusInfo.label}
                                </span>
                            </div>

                            <div className='grid grid-cols-2 gap-4'>
                                {dispute.amount_disputed && (
                                    <div>
                                        <p className='text-xs text-text-secondary'>
                                            Amount Disputed
                                        </p>
                                        <p className='font-bold text-red-400'>
                                            {formatCurrency(
                                                dispute.amount_disputed,
                                            )}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <p className='text-xs text-text-secondary'>
                                        Filed
                                    </p>
                                    <p className='text-sm'>
                                        {new Date(
                                            dispute.created_at,
                                        ).toLocaleDateString()}
                                    </p>
                                </div>
                                {dispute.priority && (
                                    <div>
                                        <p className='text-xs text-text-secondary'>
                                            Priority
                                        </p>
                                        <p className='text-sm capitalize'>
                                            {dispute.priority}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {dispute.description && (
                                <div>
                                    <p className='text-xs text-text-secondary mb-1'>
                                        Description
                                    </p>
                                    <p className='text-sm bg-surface-alt rounded-lg p-3'>
                                        {dispute.description}
                                    </p>
                                </div>
                            )}

                            {dispute.resolution && (
                                <div className='bg-green-500/10 border border-green-500/20 rounded-xl p-4'>
                                    <p className='text-xs text-green-400 mb-1 font-medium'>
                                        Resolution
                                    </p>
                                    <p className='text-sm'>
                                        {dispute.resolution}
                                    </p>
                                    {dispute.resolution_notes && (
                                        <p className='text-xs text-text-secondary mt-1'>
                                            {dispute.resolution_notes}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Messages / Chat */}
                        <div className='flex-1 overflow-y-auto p-5 space-y-3'>
                            <p className='text-sm font-medium text-text-secondary mb-3'>
                                Messages ({messages.length})
                            </p>
                            {messages.length === 0 ? (
                                <p className='text-sm text-text-secondary text-center py-8'>
                                    No messages yet. Start the conversation
                                    below.
                                </p>
                            ) : (
                                messages.map((msg, idx) => {
                                    const isUser = msg.sender_type === "USER";
                                    return (
                                        <div
                                            key={msg.id || idx}
                                            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                                                    isUser
                                                        ? "bg-purple-500/20 text-purple-100 rounded-br-md"
                                                        : msg.is_internal
                                                          ? "bg-amber-500/10 text-amber-300 rounded-bl-md"
                                                          : "bg-surface-alt rounded-bl-md"
                                                }`}
                                            >
                                                <p className='text-xs text-text-secondary mb-0.5 font-medium'>
                                                    {isUser
                                                        ? "You"
                                                        : msg.sender_type ===
                                                            "ADMIN"
                                                          ? "Admin"
                                                          : "Shop"}
                                                    {msg.is_internal &&
                                                        " (Internal)"}
                                                </p>
                                                <p>{msg.message}</p>
                                                <p className='text-[10px] text-text-secondary mt-1 text-right'>
                                                    {timeAgo(msg.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Message Input */}
                        {dispute.status !== "RESOLVED" &&
                            dispute.status !== "REJECTED" && (
                                <div className='p-4 border-t border-border'>
                                    <div className='flex gap-2'>
                                        <input
                                            type='text'
                                            value={message}
                                            onChange={(e) =>
                                                setMessage(e.target.value)
                                            }
                                            placeholder='Type a message...'
                                            onKeyDown={(e) =>
                                                e.key === "Enter" &&
                                                !e.shiftKey &&
                                                handleSendMessage()
                                            }
                                            className='flex-1 px-4 py-2.5 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none text-sm'
                                        />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={
                                                !message.trim() || sending
                                            }
                                            className='p-2.5 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50 transition-all'
                                        >
                                            {sending ? (
                                                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                                            ) : (
                                                <SendIcon />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                    </>
                ) : (
                    <div className='flex-1 flex items-center justify-center'>
                        <p className='text-text-secondary'>Dispute not found</p>
                    </div>
                )}
            </div>
        </>
    );
}

// ═════════════════════════════════════════════════
// ── Disputes List Section ───────────────────────
// ═════════════════════════════════════════════════
export function UserDisputesSection() {
    const {fetchDisputes} = useUserStore();
    const [disputes, setDisputes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedDisputeId, setSelectedDisputeId] = useState(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const params = {};
            if (statusFilter !== "all") params.status = statusFilter;
            const res = await fetchDisputes(params);
            setDisputes(
                res?.data?.disputes || res?.disputes || res?.data || [],
            );
            setLoading(false);
        })();
    }, [statusFilter, fetchDisputes]);

    const statusTabs = [
        {key: "all", label: "All"},
        {key: "OPEN", label: "Open"},
        {key: "UNDER_REVIEW", label: "Under Review"},
        {key: "RESOLVED", label: "Resolved"},
        {key: "REJECTED", label: "Rejected"},
    ];

    return (
        <div className='space-y-4'>
            {/* Status Filters */}
            <div className='flex gap-2 overflow-x-auto pb-1'>
                {statusTabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setStatusFilter(tab.key)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                            statusFilter === tab.key
                                ? "bg-purple-500 text-white"
                                : "bg-surface-alt text-text-secondary hover:bg-surface-alt/80"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Disputes List */}
            {loading ? (
                <div className='flex justify-center py-12'>
                    <div className='w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                </div>
            ) : disputes.length === 0 ? (
                <div className='text-center py-16'>
                    <p className='text-4xl mb-3'>✅</p>
                    <p className='font-medium'>No disputes</p>
                    <p className='text-sm text-text-secondary mt-1'>
                        You haven&apos;t filed any disputes yet
                    </p>
                </div>
            ) : (
                <div className='space-y-3'>
                    {disputes.map((d) => {
                        const statusInfo =
                            DISPUTE_STATUS[d.status] || DISPUTE_STATUS.OPEN;
                        return (
                            <button
                                key={d.id}
                                onClick={() => setSelectedDisputeId(d.id)}
                                className='w-full bg-surface-alt rounded-xl border border-border hover:border-purple-500/30 p-4 text-left transition-all'
                            >
                                <div className='flex items-start justify-between mb-2'>
                                    <div className='flex items-center gap-2'>
                                        <span className='font-mono text-xs text-text-secondary'>
                                            {d.dispute_code}
                                        </span>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${statusInfo.color}`}
                                        >
                                            {statusInfo.label}
                                        </span>
                                    </div>
                                    <span className='text-xs text-text-secondary'>
                                        {timeAgo(d.created_at)}
                                    </span>
                                </div>
                                <p className='font-medium text-sm mb-1'>
                                    {DISPUTE_TYPE_LABELS[d.dispute_type] ||
                                        d.dispute_type}
                                </p>
                                {d.description && (
                                    <p className='text-xs text-text-secondary line-clamp-2'>
                                        {d.description}
                                    </p>
                                )}
                                <div className='flex items-center gap-4 mt-3 pt-3 border-t border-border/50'>
                                    {d.amount_disputed && (
                                        <span className='text-xs text-red-400 font-medium'>
                                            {formatCurrency(d.amount_disputed)}
                                        </span>
                                    )}
                                    {d.shop_name && (
                                        <span className='text-xs text-text-secondary'>
                                            {d.shop_name}
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Detail Modal */}
            {selectedDisputeId && (
                <DisputeDetailModal
                    disputeId={selectedDisputeId}
                    onClose={() => setSelectedDisputeId(null)}
                />
            )}
        </div>
    );
}
