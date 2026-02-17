"use client";

import { useState } from "react";
import { CloseIcon } from "./Icons";

// Sample notification data generator based on user type
const getNotificationsForUser = (userType) => {
    const baseNotifications = {
        user: [
            {
                id: 1,
                type: "due_reminder",
                icon: "⏰",
                title: "Payment Due Soon",
                message: "You have ৳850 due to Karim General Store in 2 days.",
                time: "2 hours ago",
                read: false,
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20"
            },
            {
                id: 2,
                type: "successful_payment",
                icon: "✅",
                title: "Payment Successful",
                message: "Your payment of ৳1,200 to Rahman Pharmacy was successful.",
                time: "Yesterday",
                read: false,
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20"
            },
            {
                id: 3,
                type: "new_offer",
                icon: "🎁",
                title: "Special Offer!",
                message: "You're eligible for 5% cashback on your next grocery purchase.",
                time: "2 days ago",
                read: true,
                color: "text-purple-400",
                bgColor: "bg-purple-500/10",
                borderColor: "border-purple-500/20"
            },
            {
                id: 4,
                type: "credit_update",
                icon: "📈",
                title: "Credit Score Updated",
                message: "Your credit score increased by 5 points. Keep it up!",
                time: "3 days ago",
                read: true,
                color: "text-blue-400",
                bgColor: "bg-blue-500/10",
                borderColor: "border-blue-500/20"
            },
        ],
        shop: [
            {
                id: 1,
                type: "new_due",
                icon: "📝",
                title: "New Baki Created",
                message: "Baki of ৳500 created for customer Rahim Ahmed.",
                time: "1 hour ago",
                read: false,
                color: "text-yellow-400",
                bgColor: "bg-yellow-500/10",
                borderColor: "border-yellow-500/20"
            },
            {
                id: 2,
                type: "payment_received",
                icon: "💰",
                title: "Payment Received",
                message: "Received ৳1,500 from Kamal Hossain. Baki cleared!",
                time: "3 hours ago",
                read: false,
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20"
            },
            {
                id: 3,
                type: "overdue_alert",
                icon: "⚠️",
                title: "Overdue Alert",
                message: "3 customers have overdue payments totaling ৳2,850.",
                time: "Yesterday",
                read: true,
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20"
            },
            {
                id: 4,
                type: "new_customer",
                icon: "👤",
                title: "New Trusted Customer",
                message: "Fatima Begum added you as a trusted shop.",
                time: "2 days ago",
                read: true,
                color: "text-blue-400",
                bgColor: "bg-blue-500/10",
                borderColor: "border-blue-500/20"
            },
        ],
        bank: [
            {
                id: 1,
                type: "new_application",
                icon: "📋",
                title: "New Loan Application",
                message: "New application from Rahim Ahmed for ৳50,000 loan.",
                time: "30 mins ago",
                read: false,
                color: "text-blue-400",
                bgColor: "bg-blue-500/10",
                borderColor: "border-blue-500/20"
            },
            {
                id: 2,
                type: "approval_required",
                icon: "⏳",
                title: "Approval Pending",
                message: "5 applications require your review before EOD.",
                time: "2 hours ago",
                read: false,
                color: "text-yellow-400",
                bgColor: "bg-yellow-500/10",
                borderColor: "border-yellow-500/20"
            },
            {
                id: 3,
                type: "loan_disbursed",
                icon: "✅",
                title: "Loan Disbursed",
                message: "৳75,000 disbursed to Kamal Hossain successfully.",
                time: "Yesterday",
                read: true,
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20"
            },
            {
                id: 4,
                type: "high_credit_user",
                icon: "⭐",
                title: "High Credit Score Alert",
                message: "User with 780 credit score eligible for premium offer.",
                time: "2 days ago",
                read: true,
                color: "text-purple-400",
                bgColor: "bg-purple-500/10",
                borderColor: "border-purple-500/20"
            },
        ],
        admin: [
            {
                id: 1,
                type: "verification_pending",
                icon: "🔍",
                title: "Verification Pending",
                message: "12 shop verification requests awaiting approval.",
                time: "1 hour ago",
                read: false,
                color: "text-yellow-400",
                bgColor: "bg-yellow-500/10",
                borderColor: "border-yellow-500/20"
            },
            {
                id: 2,
                type: "dispute_opened",
                icon: "⚠️",
                title: "New Dispute",
                message: "Dispute #1234 filed between User and Shop.",
                time: "3 hours ago",
                read: false,
                color: "text-red-400",
                bgColor: "bg-red-500/10",
                borderColor: "border-red-500/20"
            },
            {
                id: 3,
                type: "milestone_reached",
                icon: "🎉",
                title: "Platform Milestone",
                message: "Platform crossed 10,000 successful transactions!",
                time: "Yesterday",
                read: true,
                color: "text-green-400",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20"
            },
            {
                id: 4,
                type: "system_alert",
                icon: "🔧",
                title: "System Update",
                message: "Scheduled maintenance tonight at 2:00 AM.",
                time: "2 days ago",
                read: true,
                color: "text-blue-400",
                bgColor: "bg-blue-500/10",
                borderColor: "border-blue-500/20"
            },
        ],
    };

    return baseNotifications[userType] || baseNotifications.user;
};

export function NotificationSidebar({ isOpen, onClose, userType = "user", userData = {} }) {
    const initialNotifications = getNotificationsForUser(userType);
    const [notifications, setNotifications] = useState(initialNotifications);

    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const handleMarkAsRead = (id) => {
        setNotifications(notifications.map(n => 
            n.id === id ? { ...n, read: true } : n
        ));
    };

    const handleDeleteNotification = (id) => {
        setNotifications(notifications.filter(n => n.id !== id));
    };

    const handleClearAll = () => {
        setNotifications([]);
    };

    return (
        <>
            {/* Backdrop */}
            <div 
                className={`fixed inset-0 bg-black/50 z-99 transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />
            
            {/* Sidebar */}
            <div 
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface border-l border-white/10 shadow-2xl z-100 transform transition-transform duration-300 ease-out flex flex-col ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-white/10 shrink-0">
                    <div>
                        <h3 className="text-xl font-bold">Notifications</h3>
                        {unreadCount > 0 && (
                            <p className="text-sm text-text-secondary">{unreadCount} unread</p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        {notifications.length > 0 && (
                            <button 
                                onClick={handleMarkAllRead}
                                className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                            >
                                Mark all read
                            </button>
                        )}
                        <button 
                            onClick={onClose}
                            className="p-2 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors"
                        >
                            <CloseIcon />
                        </button>
                    </div>
                </div>

                {/* Notification List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-text-secondary">
                            <span className="text-4xl mb-4">🔔</span>
                            <p className="text-lg font-medium">No notifications</p>
                            <p className="text-sm">You&apos;re all caught up!</p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div 
                                key={notification.id}
                                className={`p-4 rounded-xl ${notification.bgColor} border ${notification.borderColor} ${!notification.read ? 'ring-1 ring-white/5' : 'opacity-75'} group relative`}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-2xl">{notification.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <h4 className={`font-semibold ${notification.color}`}>
                                                {notification.title}
                                            </h4>
                                            {!notification.read && (
                                                <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-sm text-text-secondary mt-1">
                                            {notification.message}
                                        </p>
                                        <div className="flex items-center justify-between mt-2">
                                            <p className="text-xs text-text-secondary/60">
                                                {notification.time}
                                            </p>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {!notification.read && (
                                                    <button 
                                                        onClick={() => handleMarkAsRead(notification.id)}
                                                        className="text-xs text-purple-400 hover:text-purple-300"
                                                    >
                                                        Mark read
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={() => handleDeleteNotification(notification.id)}
                                                    className="text-xs text-red-400 hover:text-red-300"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                    <div className="p-4 border-t border-white/10 shrink-0">
                        <button 
                            onClick={handleClearAll}
                            className="w-full py-3 text-center text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
                        >
                            Clear all notifications
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

// Keep the old export name for backward compatibility but use the new component
export function NotificationModal({ showModal, setShowModal, userType = "user", userData = {} }) {
    return (
        <NotificationSidebar 
            isOpen={showModal} 
            onClose={() => setShowModal(false)} 
            userType={userType} 
            userData={userData} 
        />
    );
}

