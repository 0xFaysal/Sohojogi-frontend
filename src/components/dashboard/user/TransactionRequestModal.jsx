"use client";

import {useState, useEffect, useCallback, useRef} from "react";
import {toast} from "react-toastify";
import {useUserStore} from "@/store/userStore";
import socketClient from "@/services/socket";

// ─── Icons ───────────────────────────────────────────────
const CloseIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);

const ShopIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z'
        />
    </svg>
);

const CheckIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M5 13l4 4L19 7'
        />
    </svg>
);

const XIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);

const CreditCardIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
        />
    </svg>
);

/**
 * TransactionRequestModal
 *
 * Listens for real-time socket notifications and auto-opens a modal
 * when the user receives a due request (DUE) or SSL payment request.
 *
 * For DUE / PARTIAL_DUE → shows Approve / Reject buttons
 * For SSL_COMMERZ → shows "Pay via SSLCommerz" button
 * For TRANSACTION (cash purchase) → shows info-only acknowledgement
 */
export function TransactionRequestModal() {
    const [requestQueue, setRequestQueue] = useState([]);
    const [currentRequest, setCurrentRequest] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const processedRef = useRef(new Set());

    const {approveTransaction, rejectTransaction, processPayment, creditScore} =
        useUserStore();

    // Listen for incoming transaction notifications via socket
    useEffect(() => {
        const handleNotification = (data) => {
            const type = (
                data.type ||
                data.notification_type ||
                ""
            ).toUpperCase();

            // Only handle transaction-related notifications
            if (
                !["DUE", "TRANSACTION", "PAYMENT", "SSL_COMMERZ"].includes(type)
            ) {
                return;
            }

            // Deduplicate by due_id or a unique key
            const uniqueKey =
                data.data?.due_id ||
                data.data?.sale_id ||
                data.id ||
                Date.now();
            if (processedRef.current.has(uniqueKey)) return;
            processedRef.current.add(uniqueKey);

            const request = {
                id: uniqueKey,
                type,
                title: data.title || "Transaction Request",
                message: data.message || "",
                dueId: data.data?.due_id,
                dueCode: data.data?.due_code,
                saleCode: data.data?.sale_code,
                amount: data.data?.amount || 0,
                cashPaid: data.data?.cash_paid || 0,
                totalAmount: data.data?.total_amount || data.data?.amount || 0,
                shopName: data.data?.shop_name || "Unknown Shop",
                shopId: data.data?.shop_id,
                paymentType: data.data?.payment_type || type,
                items: data.data?.items || [],
                createdAt: data.created_at || new Date().toISOString(),
            };

            setRequestQueue((prev) => [...prev, request]);
        };

        socketClient.on("notification", handleNotification);
        socketClient.on("transaction_pending", handleNotification);

        return () => {
            socketClient.off("notification", handleNotification);
            socketClient.off("transaction_pending", handleNotification);
        };
    }, []);

    // Show the next request from queue when current is dismissed
    useEffect(() => {
        if (!currentRequest && requestQueue.length > 0) {
            setCurrentRequest(requestQueue[0]);
            setRequestQueue((prev) => prev.slice(1));
            setShowRejectInput(false);
            setRejectReason("");
        }
    }, [currentRequest, requestQueue]);

    // ── Actions ──────────────────────────────────────────
    const handleApprove = useCallback(async () => {
        if (!currentRequest?.dueId) return;
        setActionLoading(true);
        try {
            const result = await approveTransaction(currentRequest.dueId);
            if (result?.error) {
                toast.error(
                    typeof result.error === "string"
                        ? result.error
                        : "Failed to approve",
                );
            } else {
                toast.success("Due approved successfully!");
            }
        } catch {
            toast.error("Failed to approve transaction");
        } finally {
            setActionLoading(false);
            setCurrentRequest(null);
        }
    }, [currentRequest, approveTransaction]);

    const handleReject = useCallback(async () => {
        if (!currentRequest?.dueId) return;
        if (rejectReason.trim().length < 10) {
            toast.error("Please provide a reason (at least 10 characters)");
            return;
        }
        setActionLoading(true);
        try {
            const result = await rejectTransaction(
                currentRequest.dueId,
                rejectReason.trim(),
            );
            if (result?.error) {
                toast.error(
                    typeof result.error === "string"
                        ? result.error
                        : "Failed to reject",
                );
            } else {
                toast.success("Due rejected");
            }
        } catch {
            toast.error("Failed to reject transaction");
        } finally {
            setActionLoading(false);
            setCurrentRequest(null);
        }
    }, [currentRequest, rejectTransaction, rejectReason]);

    const handlePaySSL = useCallback(async () => {
        if (!currentRequest?.dueId) return;
        setActionLoading(true);
        try {
            const result = await processPayment(currentRequest.dueId, {
                amount: currentRequest.amount,
                payment_method: "SSL_COMMERZ",
            });
            if (result?.error) {
                toast.error(
                    typeof result.error === "string"
                        ? result.error
                        : "Payment initiation failed",
                );
                setActionLoading(false);
                return;
            }
            // SSLCommerz returns a gateway URL to redirect to
            const gatewayUrl =
                result?.data?.gateway_url || result?.data?.GatewayPageURL;
            if (gatewayUrl) {
                window.location.href = gatewayUrl;
            } else {
                toast.info(
                    "Payment initiated. Check your transactions for status.",
                );
                setActionLoading(false);
                setCurrentRequest(null);
            }
        } catch {
            toast.error("Failed to initiate payment");
            setActionLoading(false);
        }
    }, [currentRequest, processPayment]);

    const handleDismiss = useCallback(() => {
        setCurrentRequest(null);
        setShowRejectInput(false);
        setRejectReason("");
    }, []);

    // Don't render if nothing to show
    if (!currentRequest) return null;

    const isDueRequest =
        ["DUE", "PARTIAL_DUE", "FULL_DUE"].includes(
            currentRequest.paymentType,
        ) ||
        (currentRequest.type === "DUE" &&
            currentRequest.paymentType !== "SSL_COMMERZ");
    const isSSLRequest = currentRequest.paymentType === "SSL_COMMERZ";
    const isCashNotif =
        currentRequest.paymentType === "CASH" ||
        currentRequest.type === "TRANSACTION";

    return (
        <div className='fixed inset-0 z-100 flex items-center justify-center p-4'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={handleDismiss}
            />

            {/* Modal */}
            <div className='relative w-full max-w-lg bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200'>
                {/* Header */}
                <div
                    className={`px-6 py-4 border-b border-white/10 ${
                        isDueRequest
                            ? "bg-yellow-500/10"
                            : isSSLRequest
                              ? "bg-blue-500/10"
                              : "bg-green-500/10"
                    }`}
                >
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                            <div
                                className={`p-2 rounded-xl ${
                                    isDueRequest
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : isSSLRequest
                                          ? "bg-blue-500/20 text-blue-400"
                                          : "bg-green-500/20 text-green-400"
                                }`}
                            >
                                {isDueRequest ? (
                                    "📝"
                                ) : isSSLRequest ? (
                                    <CreditCardIcon />
                                ) : (
                                    "✅"
                                )}
                            </div>
                            <div>
                                <h3 className='text-lg font-semibold text-text'>
                                    {currentRequest.title}
                                </h3>
                                <p className='text-sm text-text-secondary'>
                                    {currentRequest.shopName}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleDismiss}
                            className='p-1 rounded-lg hover:bg-white/10 text-text-secondary hover:text-text transition-colors'
                        >
                            <CloseIcon />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className='px-6 py-4 max-h-[60vh] overflow-y-auto space-y-4'>
                    {/* Message */}
                    <p className='text-sm text-text-secondary leading-relaxed'>
                        {currentRequest.message}
                    </p>

                    {/* Amount Summary */}
                    <div className='bg-surface-light rounded-xl p-4 space-y-2'>
                        <div className='flex justify-between items-center'>
                            <span className='text-text-secondary text-sm'>
                                Total Amount
                            </span>
                            <span className='text-lg font-bold text-text'>
                                ৳
                                {Number(
                                    currentRequest.totalAmount,
                                ).toLocaleString("en-BD")}
                            </span>
                        </div>
                        {currentRequest.cashPaid > 0 && (
                            <>
                                <div className='flex justify-between items-center'>
                                    <span className='text-text-secondary text-sm'>
                                        Cash Paid
                                    </span>
                                    <span className='text-green-400 font-medium'>
                                        ৳
                                        {Number(
                                            currentRequest.cashPaid,
                                        ).toLocaleString("en-BD")}
                                    </span>
                                </div>
                                <div className='border-t border-white/10 pt-2 flex justify-between items-center'>
                                    <span className='text-text-secondary text-sm font-medium'>
                                        {isSSLRequest
                                            ? "Pay Online"
                                            : "Due Amount"}
                                    </span>
                                    <span
                                        className={`text-lg font-bold ${
                                            isSSLRequest
                                                ? "text-blue-400"
                                                : "text-yellow-400"
                                        }`}
                                    >
                                        ৳
                                        {Number(
                                            currentRequest.amount,
                                        ).toLocaleString("en-BD")}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Itemized Cart */}
                    {currentRequest.items?.length > 0 && (
                        <div className='bg-surface-light rounded-xl overflow-hidden'>
                            <div className='px-4 py-2 border-b border-white/10 flex items-center gap-2'>
                                <ShopIcon />
                                <span className='text-sm font-medium text-text'>
                                    Items ({currentRequest.items.length})
                                </span>
                            </div>
                            <div className='divide-y divide-white/5'>
                                {currentRequest.items.map((item, i) => (
                                    <div
                                        key={i}
                                        className='px-4 py-2 flex justify-between items-center'
                                    >
                                        <div className='flex-1 min-w-0'>
                                            <p className='text-sm text-text truncate'>
                                                {item.product_name || item.name}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {item.quantity || 1} × ৳
                                                {Number(
                                                    item.unit_price ||
                                                        item.price ||
                                                        0,
                                                ).toLocaleString("en-BD")}
                                            </p>
                                        </div>
                                        <span className='text-sm font-medium text-text ml-4'>
                                            ৳
                                            {Number(
                                                item.total_price ||
                                                    item.subtotal ||
                                                    (item.quantity || 1) *
                                                        (item.unit_price ||
                                                            item.price ||
                                                            0),
                                            ).toLocaleString("en-BD")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Credit Score Info */}
                    {creditScore && isDueRequest && (
                        <div className='bg-surface-light rounded-xl p-4'>
                            <p className='text-xs text-text-secondary mb-2'>
                                Your Credit Status
                            </p>
                            <div className='grid grid-cols-3 gap-3 text-center'>
                                <div>
                                    <p className='text-lg font-bold text-text'>
                                        {creditScore.current_score ||
                                            creditScore.score ||
                                            "—"}
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        Score
                                    </p>
                                </div>
                                <div>
                                    <p className='text-lg font-bold text-green-400'>
                                        ৳
                                        {Number(
                                            creditScore.available_credit || 0,
                                        ).toLocaleString("en-BD")}
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        Available
                                    </p>
                                </div>
                                <div>
                                    <p className='text-lg font-bold text-yellow-400'>
                                        ৳
                                        {Number(
                                            creditScore.used_credit || 0,
                                        ).toLocaleString("en-BD")}
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        Used
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Sale & Due Code references */}
                    <div className='flex flex-wrap gap-2 text-xs'>
                        {currentRequest.saleCode && (
                            <span className='px-2 py-1 rounded-lg bg-surface-light text-text-secondary'>
                                Sale: {currentRequest.saleCode}
                            </span>
                        )}
                        {currentRequest.dueCode && (
                            <span className='px-2 py-1 rounded-lg bg-surface-light text-text-secondary'>
                                Due: {currentRequest.dueCode}
                            </span>
                        )}
                    </div>

                    {/* Reject reason input */}
                    {showRejectInput && (
                        <div className='space-y-2'>
                            <label className='text-sm text-text-secondary'>
                                Reason for rejection{" "}
                                <span className='text-red-400'>*</span>
                            </label>
                            <textarea
                                value={rejectReason}
                                onChange={(e) =>
                                    setRejectReason(e.target.value)
                                }
                                placeholder="Please explain why you're rejecting this due request (min 10 chars)..."
                                className='w-full bg-surface-light border border-white/10 rounded-xl px-4 py-3 text-sm text-text placeholder:text-text-secondary/50 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50'
                                rows={3}
                                autoFocus
                            />
                            <p className='text-xs text-text-secondary'>
                                {rejectReason.length}/10 characters minimum
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className='px-6 py-4 border-t border-white/10 bg-surface-light/50'>
                    {/* Due Request: Approve / Reject */}
                    {isDueRequest && !showRejectInput && (
                        <div className='flex gap-3'>
                            <button
                                onClick={() => setShowRejectInput(true)}
                                disabled={actionLoading}
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50'
                            >
                                <XIcon />
                                <span>Reject</span>
                            </button>
                            <button
                                onClick={handleApprove}
                                disabled={actionLoading}
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-medium transition-colors disabled:opacity-50'
                            >
                                {actionLoading ? (
                                    <div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                ) : (
                                    <CheckIcon />
                                )}
                                <span>Approve Due</span>
                            </button>
                        </div>
                    )}

                    {/* Due Request: Confirm Reject */}
                    {isDueRequest && showRejectInput && (
                        <div className='flex gap-3'>
                            <button
                                onClick={() => {
                                    setShowRejectInput(false);
                                    setRejectReason("");
                                }}
                                disabled={actionLoading}
                                className='flex-1 px-4 py-3 rounded-xl border border-white/10 text-text-secondary hover:bg-white/5 transition-colors disabled:opacity-50'
                            >
                                Back
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={
                                    actionLoading ||
                                    rejectReason.trim().length < 10
                                }
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium transition-colors disabled:opacity-50'
                            >
                                {actionLoading ? (
                                    <div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                ) : (
                                    <XIcon />
                                )}
                                <span>Confirm Reject</span>
                            </button>
                        </div>
                    )}

                    {/* SSL Payment: Pay via SSLCommerz */}
                    {isSSLRequest && (
                        <div className='flex gap-3'>
                            <button
                                onClick={handleDismiss}
                                disabled={actionLoading}
                                className='flex-1 px-4 py-3 rounded-xl border border-white/10 text-text-secondary hover:bg-white/5 transition-colors disabled:opacity-50'
                            >
                                Later
                            </button>
                            <button
                                onClick={handlePaySSL}
                                disabled={actionLoading}
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors disabled:opacity-50'
                            >
                                {actionLoading ? (
                                    <div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                ) : (
                                    <CreditCardIcon />
                                )}
                                <span>
                                    Pay ৳
                                    {Number(
                                        currentRequest.amount,
                                    ).toLocaleString("en-BD")}{" "}
                                    via SSLCommerz
                                </span>
                            </button>
                        </div>
                    )}

                    {/* Cash notification: just acknowledge */}
                    {isCashNotif && (
                        <button
                            onClick={handleDismiss}
                            className='w-full px-4 py-3 rounded-xl bg-surface-light hover:bg-white/10 text-text transition-colors'
                        >
                            Got it
                        </button>
                    )}
                </div>

                {/* Queue indicator */}
                {requestQueue.length > 0 && (
                    <div className='px-6 py-2 bg-purple-500/10 text-center'>
                        <p className='text-xs text-purple-300'>
                            +{requestQueue.length} more notification
                            {requestQueue.length > 1 ? "s" : ""} waiting
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
