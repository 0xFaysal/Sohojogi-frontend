"use client";

import {useState, useRef} from "react";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {useRouter} from "next/navigation";
import dummyData from "@/data/dummyData.json";
import {FloatingChatButton} from "@/components/chat";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import {
    UserSidebar,
    UserMobileHeader,
    UserMobileTabBar,
    UserOverviewTab,
    UserTransactionsTab,
    UserShopsTab,
    UserSettingsTab,
    UserDetailsTab,
} from "@/components/dashboard/user";

export default function UserDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);

    // Get user data from dummyData
    const user = dummyData.users[0]; // First user as current user
    const shops = dummyData.shops;

    // Get user's transactions (transactions are nested inside user object)
    const userTransactions = user.transactions || [];

    // Get trusted shops
    const trustedShops = shops.filter((shop) =>
        user.trustedShops.includes(shop.id),
    );

    // Calculate stats
    const totalSpent = userTransactions.reduce((acc, t) => acc + t.amount, 0);
    const pendingPayments = userTransactions.filter(
        (t) => t.status === "pending",
    ).length;

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            {opacity: 0, y: 20},
            {opacity: 1, y: 0, duration: 0.5, stagger: 0.1},
        );
    }, [activeTab]);

    const getStatusColor = (status) => {
        switch (status) {
            case "paid":
                return "text-green-400 bg-green-500/20";
            case "pending":
                return "text-yellow-400 bg-yellow-500/20";
            case "overdue":
                return "text-red-400 bg-red-500/20";
            default:
                return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTierColor = (tier) => {
        const colors = {
            A: "text-green-400",
            B: "text-blue-400",
            C: "text-yellow-400",
            D: "text-orange-400",
            F: "text-red-400",
        };
        return colors[tier] || "text-gray-400";
    };

    const getCreditScoreColor = (score) => {
        if (score >= 750) return "text-green-400";
        if (score >= 650) return "text-blue-400";
        if (score >= 550) return "text-yellow-400";
        return "text-red-400";
    };

    return (
        <div
            ref={containerRef}
            className='min-h-screen bg-background text-text'
        >
            {/* Sidebar - Desktop */}
            <UserSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                user={user}
                getTierColor={getTierColor}
            />

            {/* Mobile Header */}
            <UserMobileHeader 
                user={user} 
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                notificationCount={pendingPayments}
                router={router}
            />

            {/* Mobile Tab Bar */}
            <UserMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                router={router}
            />

            {/* Main Content */}
            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                {/* Header */}
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Dashboard Overview"}
                            {activeTab === "transactions" && "My Transactions"}
                            {activeTab === "shops" && "Trusted Shops"}
                            {activeTab === "settings" && "Account Settings"}
                            {activeTab === "profile" && "Account Details"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                `Welcome back, ${user.firstName}! Here's your credit summary.`}
                            {activeTab === "transactions" &&
                                "View and manage your transaction history."}
                            {activeTab === "shops" &&
                                "Shops you've purchased from on credit."}
                            {activeTab === "settings" &&
                                "Manage your account preferences."}
                            {activeTab === "profile" &&
                                "Your complete account information."}
                        </p>
                    </div>
                    <div className='hidden lg:flex items-center gap-4'>
                        <button 
                            onClick={() => setShowNotifications(true)}
                            className='relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors'
                        >
                            <BellIcon />
                            <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center'>
                                {pendingPayments}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === "overview" && (
                    <UserOverviewTab
                        user={user}
                        userTransactions={userTransactions}
                        totalSpent={totalSpent}
                        pendingPayments={pendingPayments}
                        trustedShops={trustedShops}
                        setActiveTab={setActiveTab}
                        getTierColor={getTierColor}
                        getCreditScoreColor={getCreditScoreColor}
                        getStatusColor={getStatusColor}
                    />
                )}

                {activeTab === "transactions" && (
                    <UserTransactionsTab
                        userTransactions={userTransactions}
                        getStatusColor={getStatusColor}
                    />
                )}

                {activeTab === "shops" && (
                    <UserShopsTab trustedShops={trustedShops} user={user} />
                )}

                {activeTab === "settings" && <UserSettingsTab user={user} />}

                {activeTab === "profile" && <UserDetailsTab user={user} getTierColor={getTierColor} />}
            </main>

            {/* Notification Modal */}
            <NotificationModal 
                showModal={showNotifications} 
                setShowModal={setShowNotifications} 
                userType="user" 
                userData={user} 
            />

            {/* Floating Chat Button */}
            <FloatingChatButton currentUserId={user.id} userType='user' />
        </div>
    );
}
