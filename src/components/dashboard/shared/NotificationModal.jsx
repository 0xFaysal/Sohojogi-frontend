"use client";

import {useState, useEffect, useCallback, useRef} from "react";
import {CloseIcon} from "./Icons";
import api from "@/services/api";
import socketClient from "@/services/socket";

// Map notification_type to icon and colors
const getNotificationStyle = (type) => {
    const t = (type || "").toUpperCase();
    if (t.includes("PAYMENT") || t.includes("PAY")) {
        if (
            t.includes("RECEIVED") ||
            t.includes("CONFIRMED") ||
            t.includes("SUCCESS")
        ) {
            return {
                icon: "💰",
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20",
            };
        }
        if (t.includes("OVERDUE") || t.includes("FAILED")) {
            return {
                icon: "⚠️",
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20",
            };
        }
        if (t.includes("REMINDER") || t.includes("DUE_SOON")) {
            return {
                icon: "⏰",
                color: "text-yellow-400",
                bgColor: "bg-yellow-500/10",
                borderColor: "border-yellow-500/20",
            };
        }
        return {
            icon: "💳",
            color: "text-blue-400",
            bgColor: "bg-blue-500/10",
            borderColor: "border-blue-500/20",
        };
    }
    if (t.includes("DUE") || t.includes("TRANSACTION")) {
        if (t.includes("APPROVED") || t.includes("CONFIRMED")) {
            return {
                icon: "✅",
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20",
            };
        }
        if (t.includes("REJECTED") || t.includes("CANCELLED")) {
            return {
                icon: "❌",
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20",
            };
        }
        if (t.includes("PENDING") || t.includes("CREATED")) {
            return {
                icon: "📝",
                color: "text-yellow-400",
                bgColor: "bg-yellow-500/10",
                borderColor: "border-yellow-500/20",
            };
        }
        if (t.includes("OVERDUE")) {
            return {
                icon: "⚠️",
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20",
            };
        }
        return {
            icon: "📋",
            color: "text-blue-400",
            bgColor: "bg-blue-500/10",
            borderColor: "border-blue-500/20",
        };
    }
    if (t.includes("SCORE") || t.includes("CREDIT") || t.includes("TIER")) {
        if (t.includes("INCREASED") || t.includes("UPGRADED")) {
            return {
                icon: "📈",
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20",
            };
        }
        return {
            icon: "📊",
            color: "text-purple-400",
            bgColor: "bg-purple-500/10",
            borderColor: "border-purple-500/20",
        };
    }
    if (
        t.includes("SECURITY") ||
        t.includes("LOGIN") ||
        t.includes("PASSWORD") ||
        t.includes("LOCKED")
    ) {
        return {
            icon: "🔒",
            color: "text-red-400",
            bgColor: "bg-red-500/10",
            borderColor: "border-red-500/20",
        };
    }
    if (t.includes("CUSTOMER") || t.includes("NEW_CUSTOMER")) {
        return {
            icon: "👤",
            color: "text-blue-400",
            bgColor: "bg-blue-500/10",
            borderColor: "border-blue-500/20",
        };
    }
    if (t.includes("LOAN")) {
        return {
            icon: "🏦",
            color: "text-blue-400",
            bgColor: "bg-blue-500/10",
            borderColor: "border-blue-500/20",
        };
    }
    if (t.includes("WELCOME") || t.includes("ANNOUNCEMENT")) {
        return {
            icon: "🎉",
            color: "text-purple-400",
            bgColor: "bg-purple-500/10",
            borderColor: "border-purple-500/20",
        };
    }
    // Default
    return {
        icon: "🔔",
        color: "text-blue-400",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
    };
};

// Format full date/time
const formatFullDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

// Format relative time
const formatTimeAgo = (dateStr) => {
    if (!dateStr) return "";
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin} min ago`;
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString("en-GB", {day: "numeric", month: "short"});
};

export function NotificationSidebar({
    isOpen,
    onClose,
    userType = "user",
    userData = {},
}) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);
    const isOpenRef = useRef(isOpen);
    isOpenRef.current = isOpen;

    // Determine API base path based on userType
    const apiBase =
        userType === "shop"
            ? "/shop/notifications"
            : userType === "bank"
              ? "/bank/notifications"
              : userType === "admin"
                ? "/admin/notifications"
                : "/user/notifications";

    // Fetch real notifications from the API
    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const {data, error} = await api.get(
                `${apiBase}?limit=50&sortBy=created_at&sortOrder=DESC`,
            );
            if (!error && data) {
                const result = data?.data || data;
                const items =
                    result?.notifications || result?.rows || result || [];
                const mapped = (Array.isArray(items) ? items : []).map((n) => {
                    const style = getNotificationStyle(n.notification_type);
                    return {
                        id: n.id,
                        type: n.notification_type,
                        title: n.title,
                        message: n.message,
                        time: formatTimeAgo(n.created_at),
                        created_at: n.created_at,
                        read: !!n.is_read,
                        priority: n.priority,
                        relatedType: n.related_type,
                        relatedId: n.related_id,
                        ...style,
                    };
                });
                setNotifications(mapped);
            }
            // If error, keep existing notifications — don't wipe the list
        } catch {
            // Keep existing notifications on network/API error
        } finally {
            setLoading(false);
            setHasLoaded(true);
        }
    }, [apiBase]);

    // Listen for real-time notifications via socket
    useEffect(() => {
        const handleRealtimeNotification = (data) => {
            const style = getNotificationStyle(
                data.type || data.notification_type || "",
            );
            const newNotif = {
                id: data.id || `rt-${Date.now()}`,
                type: data.type || data.notification_type,
                title: data.title,
                message: data.message,
                time: "Just now",
                created_at: data.created_at || new Date().toISOString(),
                read: false,
                priority: data.priority || "MEDIUM",
                ...style,
            };
            setNotifications((prev) => {
                // Avoid duplicates
                if (prev.some((n) => n.id === newNotif.id)) return prev;
                return [newNotif, ...prev].slice(0, 100);
            });
        };

        socketClient.on("notification", handleRealtimeNotification);
        return () => {
            socketClient.off("notification", handleRealtimeNotification);
        };
    }, []);

    // Fetch when sidebar opens
    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen, fetchNotifications]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleMarkAllRead = async () => {
        // Optimistic update
        setNotifications(notifications.map((n) => ({...n, read: true})));
        await api.put(`${apiBase}/mark-all-read`);
    };

    const handleMarkAsRead = async (id) => {
        setNotifications(
            notifications.map((n) => (n.id === id ? {...n, read: true} : n)),
        );
        await api.put(`${apiBase}/${id}/read`);
    };

    const [selectedNotification, setSelectedNotification] = useState(null);

    const handleNotificationClick = async (notification) => {
        if (!notification.read) {
            handleMarkAsRead(notification.id);
        }
        setSelectedNotification(notification);
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/50 z-99 transition-opacity duration-300 ${
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
                onClick={onClose}
            />

            {/* Sidebar */}
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface border-l border-white/10 shadow-2xl z-100 transform transition-transform duration-300 ease-out flex flex-col ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                {/* Header */}
                <div className='flex justify-between items-center p-6 border-b border-white/10 shrink-0'>
                    <div>
                        <h3 className='text-xl font-bold'>Notifications</h3>
                        {unreadCount > 0 && (
                            <p className='text-sm text-text-secondary'>
                                {unreadCount} unread
                            </p>
                        )}
                    </div>
                    <div className='flex items-center gap-3'>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className='text-sm text-purple-400 hover:text-purple-300 transition-colors'
                            >
                                Mark all read
                            </button>
                        )}
                        <button
                            onClick={fetchNotifications}
                            className='p-2 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors'
                            title='Refresh'
                        >
                            <svg
                                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                                fill='none'
                                viewBox='0 0 24 24'
                                stroke='currentColor'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
                                />
                            </svg>
                        </button>
                        <button
                            onClick={onClose}
                            className='p-2 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors'
                        >
                            <CloseIcon />
                        </button>
                    </div>
                </div>

                {/* Notification List */}
                <div className='flex-1 overflow-y-auto p-4 space-y-3'>
                    {loading && !hasLoaded ? (
                        <div className='flex flex-col items-center justify-center h-full text-text-secondary'>
                            <div className='w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin mb-4' />
                            <p className='text-sm'>Loading notifications...</p>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className='flex flex-col items-center justify-center h-full text-text-secondary'>
                            <span className='text-4xl mb-4'>🔔</span>
                            <p className='text-lg font-medium'>
                                No notifications
                            </p>
                            <p className='text-sm'>
                                You&apos;re all caught up!
                            </p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                onClick={() =>
                                    handleNotificationClick(notification)
                                }
                                className={`p-4 rounded-xl ${notification.bgColor} border ${notification.borderColor} ${!notification.read ? "ring-1 ring-white/5" : "opacity-75"} cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all duration-150`}
                            >
                                <div className='flex items-start gap-3'>
                                    <span className='text-2xl'>
                                        {notification.icon}
                                    </span>
                                    <div className='flex-1 min-w-0'>
                                        <div className='flex items-center justify-between gap-2'>
                                            <h4
                                                className={`font-semibold ${notification.color}`}
                                            >
                                                {notification.title}
                                            </h4>
                                            {!notification.read && (
                                                <span className='w-2 h-2 rounded-full bg-purple-500 shrink-0'></span>
                                            )}
                                        </div>
                                        <p className='text-sm text-text-secondary mt-1 line-clamp-2'>
                                            {notification.message}
                                        </p>
                                        <p className='text-xs text-text-secondary/60 mt-2'>
                                            {notification.time}
                                        </p>
                                    </div>
                                    <svg
                                        className='w-4 h-4 text-text-secondary/40 shrink-0 mt-1'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M9 5l7 7-7 7'
                                        />
                                    </svg>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Notification Detail Modal */}
            {selectedNotification && (
                <NotificationDetailModal
                    notification={selectedNotification}
                    onClose={() => setSelectedNotification(null)}
                />
            )}
        </>
    );
}

// ═══════════════════════════════════════════════════════════
// Notification Detail Modal
// ═══════════════════════════════════════════════════════════
function NotificationDetailModal({notification, onClose}) {
    if (!notification) return null;

    const style = getNotificationStyle(notification.type);

    // Map related_type to a readable label
    const getRelatedLabel = (type) => {
        if (!type) return null;
        const map = {
            due: "Due Transaction",
            payment: "Payment",
            pos_sale: "POS Sale",
            dispute: "Dispute",
            loan: "Loan",
            shop: "Shop",
            user: "User",
        };
        return map[type?.toLowerCase()] || type;
    };

    // Map notification type to a readable category
    const getCategory = (type) => {
        if (!type) return "General";
        const t = type.toUpperCase();
        if (t.includes("PAYMENT")) return "Payment";
        if (t.includes("DUE") || t.includes("TRANSACTION"))
            return "Transaction";
        if (t.includes("SCORE") || t.includes("CREDIT") || t.includes("TIER"))
            return "Credit Score";
        if (
            t.includes("SECURITY") ||
            t.includes("LOGIN") ||
            t.includes("PASSWORD")
        )
            return "Security";
        if (t.includes("CUSTOMER")) return "Customer";
        if (t.includes("LOAN")) return "Loan";
        if (t.includes("DISPUTE")) return "Dispute";
        if (t.includes("WELCOME") || t.includes("ANNOUNCEMENT"))
            return "Announcement";
        return "General";
    };

    const getPriorityStyle = (priority) => {
        switch (priority?.toUpperCase()) {
            case "HIGH":
            case "URGENT":
                return "bg-red-500/20 text-red-400";
            case "MEDIUM":
                return "bg-yellow-500/20 text-yellow-400";
            case "LOW":
                return "bg-green-500/20 text-green-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    return (
        <div className='fixed inset-0 z-200 flex items-center justify-center p-4'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />

            {/* Modal */}
            <div className='relative w-full max-w-lg bg-surface border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200'>
                {/* Colored top bar */}
                <div
                    className={`h-1.5 ${style.bgColor.replace("/10", "/40")}`}
                />

                {/* Header */}
                <div className='flex items-start gap-4 p-6 pb-4'>
                    <div
                        className={`w-12 h-12 rounded-xl ${style.bgColor} border ${style.borderColor} flex items-center justify-center text-2xl shrink-0`}
                    >
                        {style.icon}
                    </div>
                    <div className='flex-1 min-w-0'>
                        <h3 className={`text-lg font-bold ${style.color}`}>
                            {notification.title}
                        </h3>
                        <div className='flex items-center gap-2 mt-1 flex-wrap'>
                            <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${style.bgColor} ${style.color}`}
                            >
                                {getCategory(notification.type)}
                            </span>
                            {notification.priority && (
                                <span
                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityStyle(notification.priority)}`}
                                >
                                    {notification.priority}
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className='p-1.5 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors shrink-0'
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Body */}
                <div className='px-6 pb-6 space-y-4'>
                    {/* Message */}
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-sm text-text leading-relaxed whitespace-pre-wrap'>
                            {notification.message}
                        </p>
                    </div>

                    {/* Details grid */}
                    <div className='grid grid-cols-2 gap-3'>
                        <div className='p-3 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Received
                            </p>
                            <p className='text-sm font-medium'>
                                {formatFullDate(notification.created_at)}
                            </p>
                        </div>
                        <div className='p-3 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Status
                            </p>
                            <p className='text-sm font-medium flex items-center gap-2'>
                                <span
                                    className={`w-2 h-2 rounded-full ${notification.read ? "bg-gray-400" : "bg-purple-500"}`}
                                />
                                {notification.read ? "Read" : "Unread"}
                            </p>
                        </div>
                        {notification.relatedType && (
                            <div className='p-3 bg-surface-alt rounded-xl border border-border'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Related To
                                </p>
                                <p className='text-sm font-medium'>
                                    {getRelatedLabel(notification.relatedType)}
                                </p>
                            </div>
                        )}
                        {notification.type && (
                            <div className='p-3 bg-surface-alt rounded-xl border border-border'>
                                <p className='text-xs text-text-secondary mb-1'>
                                    Type
                                </p>
                                <p className='text-sm font-medium capitalize'>
                                    {notification.type
                                        .replace(/_/g, " ")
                                        .toLowerCase()}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className='px-6 pb-6'>
                    <button
                        onClick={onClose}
                        className='w-full py-3 text-center text-sm font-medium text-text-secondary hover:text-text bg-surface-alt hover:bg-surface-alt/80 border border-border rounded-xl transition-colors'
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

// Keep the old export name for backward compatibility but use the new component
export function NotificationModal({
    showModal,
    setShowModal,
    userType = "user",
    userData = {},
}) {
    return (
        <NotificationSidebar
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            userType={userType}
            userData={userData}
        />
    );
}
