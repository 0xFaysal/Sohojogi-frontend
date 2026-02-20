"use client";

import {useEffect, useRef, useCallback, useState} from "react";
import socketClient from "@/services/socket";

/**
 * Hook to connect socket and listen for real-time notifications.
 * Should be used once per dashboard page (user/shop/bank/admin).
 *
 * @param {string} userType - "user" | "shop" | "bank" | "admin"
 * @returns {{ unreadCount, notifications, clearNotifications, setUnreadCount }}
 */
export default function useNotificationSocket(userType) {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const connectedRef = useRef(false);

    // Get auth token from cookie
    const getToken = useCallback(() => {
        if (typeof document === "undefined") return null;
        const match = document.cookie.match(/(?:^|; )auth_token=([^;]*)/);
        return match ? decodeURIComponent(match[1]) : null;
    }, []);

    // Connect socket on mount
    useEffect(() => {
        const token = getToken();
        if (!token || connectedRef.current) return;

        const type = (userType || "user").toUpperCase();
        socketClient.connect(token, type);
        connectedRef.current = true;

        return () => {
            // Don't disconnect on unmount — let it persist for chat etc.
            // socketClient.disconnect();
        };
    }, [userType, getToken]);

    // Listen for notification events
    useEffect(() => {
        const handleNotification = (data) => {
            // Increment unread count
            setUnreadCount((prev) => prev + 1);

            // Store notification for realtime display
            setNotifications((prev) =>
                [
                    {
                        id: data.id || Date.now(),
                        type: data.type || data.notification_type,
                        title: data.title,
                        message: data.message,
                        data: data.data,
                        created_at: data.created_at || new Date().toISOString(),
                        read: false,
                    },
                    ...prev,
                ].slice(0, 50),
            ); // Keep max 50
        };

        socketClient.on("notification", handleNotification);

        return () => {
            socketClient.off("notification", handleNotification);
        };
    }, []);

    // Listen for specific events too (chat messages, transaction updates)
    useEffect(() => {
        const handleNewMessage = () => {
            setUnreadCount((prev) => prev + 1);
        };

        const handleTransactionPending = () => {
            setUnreadCount((prev) => prev + 1);
        };

        const handlePaymentReminder = () => {
            setUnreadCount((prev) => prev + 1);
        };

        socketClient.on("new_message", handleNewMessage);
        socketClient.on("transaction_pending", handleTransactionPending);
        socketClient.on("payment_reminder", handlePaymentReminder);

        return () => {
            socketClient.off("new_message", handleNewMessage);
            socketClient.off("transaction_pending", handleTransactionPending);
            socketClient.off("payment_reminder", handlePaymentReminder);
        };
    }, []);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
        setUnreadCount(0);
    }, []);

    return {unreadCount, setUnreadCount, notifications, clearNotifications};
}
