"use client";

import {useState} from "react";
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

// ─── Helpers ───────────────────────────────────
function formatCurrency(n) {
    return `৳${(Number(n) || 0).toLocaleString("en-BD")}`;
}

// ─── Payment Methods Config ────────────────────
const PAYMENT_METHODS = [
    {
        id: "BKASH",
        name: "bKash",
        icon: "📱",
        color: "from-pink-500 to-red-500",
        desc: "Pay with bKash mobile wallet",
        requiresTxnId: true,
    },
    {
        id: "NAGAD",
        name: "Nagad",
        icon: "📲",
        color: "from-orange-500 to-red-500",
        desc: "Pay with Nagad mobile wallet",
        requiresTxnId: true,
    },
    {
        id: "ROCKET",
        name: "Rocket",
        icon: "🚀",
        color: "from-purple-500 to-indigo-500",
        desc: "Pay with DBBL Rocket",
        requiresTxnId: true,
    },
    {
        id: "CARD",
        name: "Card",
        icon: "💳",
        color: "from-blue-500 to-cyan-500",
        desc: "Visa / MasterCard / AMEX",
        requiresTxnId: true,
    },
    {
        id: "BANK_TRANSFER",
        name: "Bank Transfer",
        icon: "🏦",
        color: "from-green-500 to-teal-500",
        desc: "Direct bank transfer",
        requiresTxnId: true,
    },
    {
        id: "SSL_COMMERZ",
        name: "SSLCommerz",
        icon: "🔒",
        color: "from-indigo-500 to-purple-500",
        desc: "Secure online payment",
        requiresTxnId: false,
        isGateway: true,
    },
    {
        id: "CASH",
        name: "Cash",
        icon: "💵",
        color: "from-emerald-500 to-green-500",
        desc: "Mark cash payment (needs shop confirmation)",
        requiresTxnId: false,
        isCash: true,
    },
];

// ═════════════════════════════════════════════════
export function UserPaymentModal({due, onClose, onSuccess}) {
    const {processPayment, markCashPayment} = useUserStore();
    const [step, setStep] = useState(1); // 1: choose method, 2: enter details, 3: confirm
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [amount, setAmount] = useState("");
    const [transactionId, setTransactionId] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [paymentType, setPaymentType] = useState("full"); // full | partial

    if (!due) return null;

    const balance =
        Number(due.current_balance) || Number(due.total_amount) || 0;
    const shopName = due.shop_name || due.shopName || "Unknown Shop";
    const dueCode = due.due_code || due.id || "";
    const method = PAYMENT_METHODS.find((m) => m.id === selectedMethod);

    const effectiveAmount =
        paymentType === "full" ? balance : Number(amount) || 0;
    const isValidAmount = effectiveAmount > 0 && effectiveAmount <= balance;

    const handleSelectMethod = (methodId) => {
        setSelectedMethod(methodId);
        setStep(2);
        if (paymentType === "full") {
            setAmount(String(balance));
        }
    };

    const handleContinueToConfirm = () => {
        const m = PAYMENT_METHODS.find((pm) => pm.id === selectedMethod);
        if (m?.requiresTxnId && !transactionId.trim()) {
            toast.error("Please enter the transaction ID");
            return;
        }
        if (!isValidAmount) {
            toast.error("Please enter a valid amount");
            return;
        }
        setStep(3);
    };

    const handleSubmitPayment = async () => {
        setLoading(true);

        let result;
        if (selectedMethod === "CASH") {
            result = await markCashPayment(due.id, {
                amount: effectiveAmount,
                notes: notes.trim() || undefined,
            });
        } else {
            result = await processPayment(due.id, {
                amount: effectiveAmount,
                payment_method: selectedMethod,
                transaction_id: transactionId.trim() || undefined,
            });
        }

        setLoading(false);

        if (result?.error) {
            toast.error(
                typeof result.error === "string"
                    ? result.error
                    : "Payment failed. Please try again.",
            );
        } else {
            if (selectedMethod === "CASH") {
                toast.success(
                    "Cash payment marked! Waiting for shop confirmation.",
                );
            } else if (selectedMethod === "SSL_COMMERZ") {
                const redirectUrl = result?.data?.redirect_url;
                if (redirectUrl) {
                    window.location.href = redirectUrl;
                    return;
                }
                toast.success("Payment initiated successfully!");
            } else {
                toast.success("Payment processed successfully!");
            }
            onSuccess?.();
            onClose();
        }
    };

    const handleBack = () => {
        if (step === 3) setStep(2);
        else if (step === 2) {
            setStep(1);
            setSelectedMethod(null);
        } else onClose();
    };

    return (
        <>
            <div
                className='fixed inset-0 bg-black/60 z-100'
                onClick={onClose}
            />
            <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface rounded-2xl border border-border z-101 max-h-[90vh] overflow-y-auto'>
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-border'>
                    <div>
                        <h3 className='font-bold text-lg'>
                            {step === 1 && "Choose Payment Method"}
                            {step === 2 && "Payment Details"}
                            {step === 3 && "Confirm Payment"}
                        </h3>
                        <p className='text-sm text-text-secondary'>
                            {shopName} — {dueCode}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className='p-2 hover:bg-surface-alt rounded-xl transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {/* Step indicator */}
                <div className='px-5 pt-4'>
                    <div className='flex items-center gap-2'>
                        {[1, 2, 3].map((s) => (
                            <div
                                key={s}
                                className='flex items-center gap-2 flex-1'
                            >
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                        step >= s
                                            ? "bg-purple-500 text-white"
                                            : "bg-surface-alt text-text-secondary"
                                    }`}
                                >
                                    {s}
                                </div>
                                {s < 3 && (
                                    <div
                                        className={`flex-1 h-0.5 rounded transition-all ${
                                            step > s
                                                ? "bg-purple-500"
                                                : "bg-surface-alt"
                                        }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Balance Display */}
                <div className='mx-5 mt-4 p-4 bg-surface-alt rounded-xl flex items-center justify-between'>
                    <div>
                        <p className='text-xs text-text-secondary'>
                            Outstanding Balance
                        </p>
                        <p className='text-2xl font-bold text-amber-400'>
                            {formatCurrency(balance)}
                        </p>
                    </div>
                    {due.due_date && (
                        <div className='text-right'>
                            <p className='text-xs text-text-secondary'>
                                Due Date
                            </p>
                            <p className='text-sm font-medium'>
                                {new Date(due.due_date).toLocaleDateString(
                                    "en-US",
                                    {month: "short", day: "numeric"},
                                )}
                            </p>
                        </div>
                    )}
                </div>

                <div className='p-5'>
                    {/* ── Step 1: Choose Payment Method ─────── */}
                    {step === 1 && (
                        <div className='space-y-3'>
                            {PAYMENT_METHODS.map((m) => (
                                <button
                                    key={m.id}
                                    onClick={() => handleSelectMethod(m.id)}
                                    className='w-full flex items-center gap-4 p-4 bg-surface-alt rounded-xl border border-border hover:border-purple-500/50 transition-all text-left group'
                                >
                                    <div
                                        className={`w-12 h-12 rounded-xl bg-linear-to-br ${m.color} flex items-center justify-center text-xl`}
                                    >
                                        {m.icon}
                                    </div>
                                    <div className='flex-1'>
                                        <p className='font-medium'>{m.name}</p>
                                        <p className='text-xs text-text-secondary'>
                                            {m.desc}
                                        </p>
                                    </div>
                                    <svg
                                        className='w-5 h-5 text-text-secondary group-hover:text-purple-400 transition-colors'
                                        fill='none'
                                        stroke='currentColor'
                                        viewBox='0 0 24 24'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M9 5l7 7-7 7'
                                        />
                                    </svg>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* ── Step 2: Enter Details ────────────── */}
                    {step === 2 && method && (
                        <div className='space-y-5'>
                            {/* Selected Method */}
                            <div className='flex items-center gap-3 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl'>
                                <span className='text-xl'>{method.icon}</span>
                                <div>
                                    <p className='font-medium text-sm'>
                                        {method.name}
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        {method.desc}
                                    </p>
                                </div>
                            </div>

                            {/* Payment Type Toggle */}
                            <div>
                                <p className='text-sm text-text-secondary mb-2'>
                                    Payment Type
                                </p>
                                <div className='grid grid-cols-2 gap-2'>
                                    <button
                                        onClick={() => {
                                            setPaymentType("full");
                                            setAmount(String(balance));
                                        }}
                                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                                            paymentType === "full"
                                                ? "border-purple-500 bg-purple-500/10 text-purple-400"
                                                : "border-border hover:border-purple-500/50"
                                        }`}
                                    >
                                        Full Payment
                                        <p className='text-xs mt-0.5 font-normal opacity-70'>
                                            {formatCurrency(balance)}
                                        </p>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setPaymentType("partial");
                                            setAmount("");
                                        }}
                                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                                            paymentType === "partial"
                                                ? "border-purple-500 bg-purple-500/10 text-purple-400"
                                                : "border-border hover:border-purple-500/50"
                                        }`}
                                    >
                                        Partial Payment
                                        <p className='text-xs mt-0.5 font-normal opacity-70'>
                                            Custom amount
                                        </p>
                                    </button>
                                </div>
                            </div>

                            {/* Amount */}
                            {paymentType === "partial" && (
                                <div>
                                    <label className='block text-sm text-text-secondary mb-2'>
                                        Amount
                                    </label>
                                    <div className='relative'>
                                        <span className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-medium'>
                                            ৳
                                        </span>
                                        <input
                                            type='number'
                                            value={amount}
                                            onChange={(e) =>
                                                setAmount(e.target.value)
                                            }
                                            placeholder='Enter amount'
                                            step='0.01'
                                            max={balance}
                                            className='w-full pl-8 pr-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none text-sm'
                                        />
                                    </div>
                                    {Number(amount) > balance && (
                                        <p className='text-xs text-red-400 mt-1'>
                                            Amount exceeds balance
                                        </p>
                                    )}
                                    {/* Quick amount buttons */}
                                    <div className='flex gap-2 mt-2'>
                                        {[0.25, 0.5, 0.75].map((pct) => (
                                            <button
                                                key={pct}
                                                onClick={() =>
                                                    setAmount(
                                                        String(
                                                            Math.round(
                                                                balance *
                                                                    pct *
                                                                    100,
                                                            ) / 100,
                                                        ),
                                                    )
                                                }
                                                className='px-3 py-1.5 bg-surface-alt border border-border rounded-lg text-xs hover:border-purple-500/50 transition-all'
                                            >
                                                {pct * 100}% (
                                                {formatCurrency(balance * pct)})
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Transaction ID (for mobile wallets / bank transfers) */}
                            {method.requiresTxnId && (
                                <div>
                                    <label className='block text-sm text-text-secondary mb-2'>
                                        Transaction ID{" "}
                                        <span className='text-red-400'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        value={transactionId}
                                        onChange={(e) =>
                                            setTransactionId(e.target.value)
                                        }
                                        placeholder={`Enter ${method.name} transaction ID`}
                                        className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none text-sm'
                                    />
                                    <p className='text-xs text-text-secondary mt-1'>
                                        {method.id === "BKASH" &&
                                            "Send payment to 01XXXXXXXXX and enter the Transaction ID here"}
                                        {method.id === "NAGAD" &&
                                            "Send payment to 01XXXXXXXXX and enter the Transaction ID here"}
                                        {method.id === "ROCKET" &&
                                            "Send payment to 01XXXXXXXXX and enter the Transaction ID here"}
                                        {method.id === "CARD" &&
                                            "Enter the card transaction reference number"}
                                        {method.id === "BANK_TRANSFER" &&
                                            "Enter the bank transfer reference number"}
                                    </p>
                                </div>
                            )}

                            {/* Notes */}
                            {method.isCash && (
                                <div>
                                    <label className='block text-sm text-text-secondary mb-2'>
                                        Notes (Optional)
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) =>
                                            setNotes(e.target.value)
                                        }
                                        placeholder='Add any notes about this payment...'
                                        rows={2}
                                        className='w-full px-4 py-3 bg-surface-alt border border-border rounded-xl focus:border-purple-500 focus:outline-none resize-none text-sm'
                                    />
                                </div>
                            )}

                            {/* SSLCommerz Info */}
                            {method.isGateway && (
                                <div className='bg-blue-500/10 border border-blue-500/20 rounded-xl p-4'>
                                    <p className='text-sm font-medium text-blue-400 mb-1'>
                                        Secure Payment Gateway
                                    </p>
                                    <p className='text-xs text-text-secondary'>
                                        You&apos;ll be redirected to SSLCommerz
                                        secure payment page to complete the
                                        transaction. Supports Visa, MasterCard,
                                        bKash, Nagad, Rocket, and Net Banking.
                                    </p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className='flex gap-3 pt-2'>
                                <button
                                    onClick={handleBack}
                                    className='flex-1 py-3 border border-border rounded-xl text-sm font-medium hover:bg-surface-alt transition-all'
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleContinueToConfirm}
                                    disabled={
                                        !isValidAmount ||
                                        (method.requiresTxnId &&
                                            !transactionId.trim())
                                    }
                                    className='flex-1 py-3 bg-purple-500 text-white rounded-xl text-sm font-medium hover:bg-purple-600 disabled:opacity-50 transition-all'
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: Confirm ───────────────────── */}
                    {step === 3 && method && (
                        <div className='space-y-5'>
                            <div className='text-center py-4'>
                                <div
                                    className={`w-16 h-16 rounded-2xl bg-linear-to-br ${method.color} flex items-center justify-center text-3xl mx-auto mb-3`}
                                >
                                    {method.icon}
                                </div>
                                <p className='text-3xl font-bold'>
                                    {formatCurrency(effectiveAmount)}
                                </p>
                                <p className='text-sm text-text-secondary mt-1'>
                                    via {method.name}
                                </p>
                            </div>

                            <div className='space-y-2 bg-surface-alt rounded-xl p-4'>
                                <div className='flex justify-between text-sm'>
                                    <span className='text-text-secondary'>
                                        Shop
                                    </span>
                                    <span className='font-medium'>
                                        {shopName}
                                    </span>
                                </div>
                                <div className='flex justify-between text-sm'>
                                    <span className='text-text-secondary'>
                                        Due Code
                                    </span>
                                    <span className='font-mono'>{dueCode}</span>
                                </div>
                                <div className='flex justify-between text-sm'>
                                    <span className='text-text-secondary'>
                                        Payment Type
                                    </span>
                                    <span className='capitalize'>
                                        {paymentType}
                                    </span>
                                </div>
                                <div className='flex justify-between text-sm'>
                                    <span className='text-text-secondary'>
                                        Amount
                                    </span>
                                    <span className='font-bold text-green-400'>
                                        {formatCurrency(effectiveAmount)}
                                    </span>
                                </div>
                                {effectiveAmount < balance && (
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Remaining After
                                        </span>
                                        <span className='text-amber-400'>
                                            {formatCurrency(
                                                balance - effectiveAmount,
                                            )}
                                        </span>
                                    </div>
                                )}
                                {transactionId && (
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Transaction ID
                                        </span>
                                        <span className='font-mono text-xs'>
                                            {transactionId}
                                        </span>
                                    </div>
                                )}
                                {method.isCash && (
                                    <div className='pt-2 mt-2 border-t border-border'>
                                        <p className='text-xs text-amber-400'>
                                            ⚠️ Cash payments require shop
                                            confirmation before they&apos;re
                                            marked as completed.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className='flex gap-3'>
                                <button
                                    onClick={handleBack}
                                    className='flex-1 py-3 border border-border rounded-xl text-sm font-medium hover:bg-surface-alt transition-all'
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleSubmitPayment}
                                    disabled={loading}
                                    className={`flex-1 py-3 bg-linear-to-r ${method.color} text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2`}
                                >
                                    {loading ? (
                                        <>
                                            <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            {method.icon}{" "}
                                            {method.isGateway
                                                ? "Pay Securely"
                                                : method.isCash
                                                  ? "Mark as Paid"
                                                  : "Confirm Payment"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
