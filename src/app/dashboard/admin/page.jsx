"use client";

import {useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import dummyData from "@/data/dummyData.json";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import useNotificationSocket from "@/hooks/useNotificationSocket";
import {
    AdminSidebar,
    AdminMobileHeader,
    AdminMobileTabBar,
    AdminOverviewTab,
    AdminUsersTab,
    AdminShopsTab,
    AdminBanksTab,
    AdminTransactionsTab,
    AdminVerificationTab,
    AdminReportsTab,
    AdminSettingsTab,
} from "@/components/dashboard/admin";

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTier, setSelectedTier] = useState("all");
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);

    // Real-time socket notifications
    const {unreadCount} = useNotificationSocket("admin");

    // Get data from dummyData
    const {users, shops} = dummyData;

    // Aggregate all transactions from all users (transactions are nested inside each user)
    const transactions = users.flatMap((u) =>
        (u.transactions || []).map((t) => ({
            ...t,
            userName: `${u.firstName} ${u.lastName}`,
        })),
    );

    // Create mock data for admin-specific features
    const creditScoreHistory = [];
    const pendingVerifications = [];

    // Calculate platform stats
    const totalUsers = users.length;
    const totalShops = shops.length;
    const totalTransactions = transactions.length;
    const totalBakiValue = transactions
        .filter((t) => t.type === "baki")
        .reduce((acc, t) => acc + t.amount, 0);
    const pendingBaki = transactions
        .filter((t) => t.status === "pending")
        .reduce((acc, t) => acc + t.amount, 0);
    const collectedBaki = transactions
        .filter((t) => t.status === "paid")
        .reduce((acc, t) => acc + t.amount, 0);

    // Credit tier distribution
    const tierDistribution = {
        A: users.filter((u) => u.creditTier === "A").length,
        B: users.filter((u) => u.creditTier === "B").length,
        C: users.filter((u) => u.creditTier === "C").length,
        D: users.filter((u) => u.creditTier === "D").length,
        F: users.filter((u) => u.creditTier === "F").length,
    };

    // Dummy recent activities
    const recentActivities = [
        {
            id: 1,
            type: "user_joined",
            message: "New user registered",
            time: "2 mins ago",
        },
        {
            id: 2,
            type: "shop_verified",
            message: "Karim Store verified",
            time: "1 hour ago",
        },
        {
            id: 3,
            type: "transaction",
            message: "Transaction of ৳5000",
            time: "3 hours ago",
        },
        {
            id: 4,
            type: "dispute",
            message: "New dispute opened",
            time: "5 hours ago",
        },
    ];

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
            case "verified":
                return "text-green-400 bg-green-500/20";
            case "active":
                return "text-green-400 bg-green-500/20";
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

    const getCategoryEmoji = (category) => {
        const emojis = {
            grocery: "🛒",
            pharmacy: "💊",
            electronics: "📱",
            clothing: "👕",
            restaurant: "🍜",
            hardware: "🔧",
        };
        return emojis[category] || "🏪";
    };

    // Filtered data
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            `${user.firstName} ${user.lastName}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTier =
            selectedTier === "all" || user.creditTier === selectedTier;
        return matchesSearch && matchesTier;
    });

    const filteredShops = shops.filter(
        (shop) =>
            shop.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            shop.ownerName.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const filteredTransactions = transactions.filter(
        (t) =>
            t.shopName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.customerName?.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <div
            ref={containerRef}
            className='min-h-screen bg-background text-text'
        >
            {/* Sidebar - Desktop */}
            <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Mobile Header */}
            <AdminMobileHeader
                pendingVerifications={pendingVerifications}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                router={router}
            />

            {/* Mobile Tab Bar */}
            <AdminMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            {/* Main Content */}
            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                {/* Header */}
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Admin Dashboard"}
                            {activeTab === "users" && "User Management"}
                            {activeTab === "shops" && "Shop Management"}
                            {activeTab === "bank" && "Bank Management"}
                            {activeTab === "transactions" && "All Transactions"}
                            {activeTab === "verification" &&
                                "Verification Queue"}
                            {activeTab === "reports" && "Reports & Analytics"}
                            {activeTab === "settings" && "Platform Settings"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                "Platform overview and key metrics."}
                            {activeTab === "users" &&
                                "Manage registered users and their credit profiles."}
                            {activeTab === "shops" &&
                                "Monitor and manage partner shops."}
                            {activeTab === "bank" &&
                                "Manage the platform bank account."}
                            {activeTab === "transactions" &&
                                "View all platform transactions."}
                            {activeTab === "verification" &&
                                "Review pending verification requests."}
                            {activeTab === "reports" &&
                                "Generate and view platform reports."}
                            {activeTab === "settings" &&
                                "Configure platform settings."}
                        </p>
                    </div>
                    <div className='hidden lg:flex items-center gap-4'>
                        <button
                            onClick={() => setShowNotifications(true)}
                            className='relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors'
                        >
                            <BellIcon />
                            {unreadCount > 0 && (
                                <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center animate-pulse'>
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === "overview" && (
                    <AdminOverviewTab
                        totalUsers={totalUsers}
                        totalShops={totalShops}
                        totalTransactions={totalTransactions}
                        totalRevenue={totalBakiValue}
                        totalPendingBaki={pendingBaki}
                        totalCollectedBaki={collectedBaki}
                        creditTiers={tierDistribution}
                        recentActivities={recentActivities}
                        setActiveTab={setActiveTab}
                        getTierColor={(tier) => {
                            const colors = {
                                A: "text-green-400",
                                B: "text-blue-400",
                                C: "text-yellow-400",
                                D: "text-orange-400",
                                F: "text-red-400",
                            };
                            return colors[tier] || "text-gray-400";
                        }}
                        pendingVerifications={pendingVerifications}
                        transactions={transactions}
                        getStatusColor={getStatusColor}
                    />
                )}

                {activeTab === "users" && <AdminUsersTab />}

                {activeTab === "shops" && <AdminShopsTab />}

                {activeTab === "bank" && <AdminBanksTab />}

                {activeTab === "transactions" && (
                    <AdminTransactionsTab
                        filteredTransactions={filteredTransactions}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        getStatusColor={getStatusColor}
                    />
                )}

                {activeTab === "verification" && <AdminVerificationTab />}

                {activeTab === "reports" && <AdminReportsTab />}

                {activeTab === "settings" && <AdminSettingsTab />}
            </main>

            <NotificationModal
                showModal={showNotifications}
                setShowModal={setShowNotifications}
                userType='admin'
            />
        </div>
    );
}
