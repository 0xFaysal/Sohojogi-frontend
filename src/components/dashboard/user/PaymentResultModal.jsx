"use client";

import {useEffect, useRef} from "react";

const CheckIcon = () => (
    <svg
        className='w-16 h-16'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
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
        className='w-16 h-16'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const InfoIcon = () => (
    <svg
        className='w-16 h-16'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
        />
    </svg>
);

const WarningIcon = () => (
    <svg
        className='w-16 h-16'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.832c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z'
        />
    </svg>
);

const PAYMENT_RESULTS = {
    success: {
        icon: CheckIcon,
        title: "Payment Successful!",
        color: "text-green-400",
        bgColor: "bg-green-500/10",
        borderColor: "border-green-500/30",
        iconBg: "bg-green-500/20",
        barColor: "bg-green-500",
    },
    failed: {
        icon: XCircleIcon,
        title: "Payment Failed",
        description:
            "Your payment could not be processed. No amount has been deducted from your account.",
        color: "text-red-400",
        bgColor: "bg-red-500/10",
        borderColor: "border-red-500/30",
        iconBg: "bg-red-500/20",
        barColor: "bg-red-500",
    },
    cancelled: {
        icon: InfoIcon,
        title: "Payment Cancelled",
        description: "You cancelled the payment. No amount has been deducted.",
        color: "text-yellow-400",
        bgColor: "bg-yellow-500/10",
        borderColor: "border-yellow-500/30",
        iconBg: "bg-yellow-500/20",
        barColor: "bg-yellow-500",
    },
    validation_failed: {
        icon: WarningIcon,
        title: "Payment Validation Failed",
        description:
            "The payment could not be verified. If any amount was deducted from your account, please contact support.",
        color: "text-orange-400",
        bgColor: "bg-orange-500/10",
        borderColor: "border-orange-500/30",
        iconBg: "bg-orange-500/20",
        barColor: "bg-orange-500",
    },
    error: {
        icon: WarningIcon,
        title: "Something Went Wrong",
        description:
            "An unexpected error occurred while processing your payment. Please contact support if any amount was deducted.",
        color: "text-red-400",
        bgColor: "bg-red-500/10",
        borderColor: "border-red-500/30",
        iconBg: "bg-red-500/20",
        barColor: "bg-red-500",
    },
    not_found: {
        icon: InfoIcon,
        title: "Payment Not Found",
        description:
            "No pending payment was found for this transaction. It may have already been processed.",
        color: "text-gray-400",
        bgColor: "bg-gray-500/10",
        borderColor: "border-gray-500/30",
        iconBg: "bg-gray-500/20",
        barColor: "bg-gray-500",
    },
};

export function PaymentResultModal({paymentResult, amount, tranId, onClose}) {
    const modalRef = useRef(null);
    const config = PAYMENT_RESULTS[paymentResult];

    useEffect(() => {
        if (modalRef.current) {
            modalRef.current.focus();
        }
    }, []);

    if (!config) return null;

    const Icon = config.icon;
    const isSuccess = paymentResult === "success";

    return (
        <div className='fixed inset-0 z-200 flex items-center justify-center p-4'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />

            {/* Modal */}
            <div
                ref={modalRef}
                tabIndex={-1}
                className='relative w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 outline-none'
            >
                {/* Top color bar */}
                <div className={`h-1.5 ${config.barColor}`} />

                {/* Content */}
                <div className='p-8 text-center'>
                    {/* Icon */}
                    <div
                        className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${config.iconBg} ${config.color} mb-6`}
                    >
                        <Icon />
                    </div>

                    {/* Title */}
                    <h2 className={`text-2xl font-bold ${config.color} mb-3`}>
                        {config.title}
                    </h2>

                    {/* Amount (for success) */}
                    {isSuccess && amount && (
                        <div
                            className={`inline-block px-6 py-3 rounded-xl ${config.bgColor} border ${config.borderColor} mb-4`}
                        >
                            <p className='text-sm text-text-secondary mb-1'>
                                Amount Paid
                            </p>
                            <p className={`text-3xl font-bold ${config.color}`}>
                                ৳{Number(amount).toLocaleString("en-BD")}
                            </p>
                        </div>
                    )}

                    {/* Description */}
                    <p className='text-text-secondary text-sm leading-relaxed mb-2'>
                        {isSuccess
                            ? "Your payment has been processed successfully. Your due balance has been updated."
                            : config.description}
                    </p>

                    {/* Transaction ID */}
                    {tranId && (
                        <p className='text-xs text-text-secondary/60 mb-6'>
                            Transaction ID:{" "}
                            <span className='font-mono'>{tranId}</span>
                        </p>
                    )}

                    {/* Details for success */}
                    {isSuccess && (
                        <div className='grid grid-cols-2 gap-3 mb-6 text-left'>
                            <div
                                className={`p-3 rounded-xl ${config.bgColor} border ${config.borderColor}`}
                            >
                                <p className='text-xs text-text-secondary mb-1'>
                                    Status
                                </p>
                                <p
                                    className={`text-sm font-semibold ${config.color}`}
                                >
                                    Completed
                                </p>
                            </div>
                            <div
                                className={`p-3 rounded-xl ${config.bgColor} border ${config.borderColor}`}
                            >
                                <p className='text-xs text-text-secondary mb-1'>
                                    Method
                                </p>
                                <p className='text-sm font-semibold text-text'>
                                    SSLCommerz
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className='space-y-3'>
                        <button
                            onClick={onClose}
                            className={`w-full py-3 px-6 rounded-xl font-medium text-sm transition-all ${
                                isSuccess
                                    ? "bg-green-500 hover:bg-green-600 text-white"
                                    : "bg-purple-500 hover:bg-purple-600 text-white"
                            }`}
                        >
                            {isSuccess ? "View Transactions" : "Close"}
                        </button>
                        {!isSuccess && paymentResult !== "cancelled" && (
                            <p className='text-xs text-text-secondary'>
                                Need help? Contact our support team.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
