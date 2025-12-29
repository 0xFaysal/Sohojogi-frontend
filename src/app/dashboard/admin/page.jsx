"use client";

import { useState, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import dummyData from "@/data/dummyData.json";

// Icons
const DashboardIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const UsersIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
);

const ShopsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
);

const TransactionsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
);

const VerificationIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const ReportsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const SettingsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const LogoutIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const BellIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const CheckIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const XIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const containerRef = useRef(null);

    // Get all data
    const { users, shops, creditTiers } = dummyData;

    // Calculate platform stats
    const totalUsers = users.length;
    const totalShops = shops.length;
    const totalTransactions = shops.reduce((acc, shop) => acc + shop.totalTransactions, 0);
    const totalRevenue = shops.reduce((acc, shop) => acc + shop.monthlyRevenue, 0);
    const totalPendingBaki = shops.reduce((acc, shop) => acc + shop.pendingBaki, 0);
    const totalCollectedBaki = shops.reduce((acc, shop) => acc + shop.collectedBaki, 0);

    // Pending verifications (demo data)
    const pendingVerifications = [
        { id: "pv_001", type: "shop", name: "New Fashion Store", owner: "Kabir Ahmed", date: "2024-12-26", documents: ["NID", "Trade License", "TIN"] },
        { id: "pv_002", type: "user", name: "Mohammad Ali", phone: "01612345678", date: "2024-12-26", documents: ["NID"] },
        { id: "pv_003", type: "shop", name: "Digital World", owner: "Sumon Rahman", date: "2024-12-25", documents: ["NID", "Trade License", "TIN"] },
    ];

    // Recent activities
    const recentActivities = [
        { id: "act_001", type: "user_joined", message: "New user registered: Mohammad Ali", time: "2 hours ago" },
        { id: "act_002", type: "shop_verified", message: "Shop verified: Karim Grocery", time: "5 hours ago" },
        { id: "act_003", type: "transaction", message: "Large transaction: ৳15,000 at Tech Hub Electronics", time: "8 hours ago" },
        { id: "act_004", type: "dispute", message: "Dispute raised by user: Fatima Begum", time: "1 day ago" },
        { id: "act_005", type: "credit_update", message: "Credit tier updated for 5 users", time: "1 day ago" },
    ];

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }
        );
    }, [activeTab]);

    const tabs = [
        { id: "overview", label: "Overview", icon: DashboardIcon },
        { id: "users", label: "Users", icon: UsersIcon },
        { id: "shops", label: "Shops", icon: ShopsIcon },
        { id: "transactions", label: "Transactions", icon: TransactionsIcon },
        { id: "verification", label: "Verification", icon: VerificationIcon },
        { id: "reports", label: "Reports", icon: ReportsIcon },
        { id: "settings", label: "Settings", icon: SettingsIcon },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case "active": case "verified": return "text-green-400 bg-green-500/20";
            case "pending": return "text-yellow-400 bg-yellow-500/20";
            case "suspended": case "rejected": return "text-red-400 bg-red-500/20";
            default: return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTierColor = (tier) => {
        const colors = { A: "text-green-400", B: "text-blue-400", C: "text-yellow-400", D: "text-orange-400", F: "text-red-400" };
        return colors[tier] || "text-gray-400";
    };

    const filteredUsers = users.filter(user =>
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredShops = shops.filter(shop =>
        shop.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.ownerName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div ref={containerRef} className="min-h-screen bg-background text-text">
            {/* Sidebar - Desktop */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50">
                {/* Admin Logo */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-2xl">
                            🛡️
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">Admin Panel</h2>
                            <p className="text-text-secondary text-sm">Sohojogi</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                activeTab === tab.id
                                    ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border border-red-500/30"
                                    : "text-text-secondary hover:bg-white/5 hover:text-text"
                            }`}
                        >
                            <tab.icon />
                            <span className="font-medium">{tab.label}</span>
                        </button>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-white/10">
                    <Link
                        href="/"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-200"
                    >
                        <LogoutIcon />
                        <span className="font-medium">Logout</span>
                    </Link>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-xl">
                        🛡️
                    </div>
                    <span className="font-bold">Admin Panel</span>
                </div>
                <button className="relative">
                    <BellIcon />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                        5
                    </span>
                </button>
            </header>

            {/* Mobile Tab Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50 overflow-x-auto">
                {tabs.slice(0, 5).map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                            activeTab === tab.id ? "text-red-400" : "text-text-secondary"
                        }`}
                    >
                        <tab.icon />
                        <span className="text-xs">{tab.label.slice(0, 6)}</span>
                    </button>
                ))}
            </div>

            {/* Main Content */}
            <main className="lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold">
                            {activeTab === "overview" && "Platform Overview"}
                            {activeTab === "users" && "User Management"}
                            {activeTab === "shops" && "Shop Management"}
                            {activeTab === "transactions" && "All Transactions"}
                            {activeTab === "verification" && "Verification Requests"}
                            {activeTab === "reports" && "Reports & Analytics"}
                            {activeTab === "settings" && "Platform Settings"}
                        </h1>
                        <p className="text-text-secondary">
                            Manage and monitor the Sohojogi platform.
                        </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none w-64"
                            />
                            <SearchIcon />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                                <SearchIcon />
                            </div>
                        </div>
                        <button className="relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors">
                            <BellIcon />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                                5
                            </span>
                        </button>
                    </div>
                </div>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                        <span className="text-blue-400 text-lg">👥</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Total Users</span>
                                </div>
                                <p className="text-2xl font-bold">{totalUsers.toLocaleString()}</p>
                                <p className="text-green-400 text-sm mt-1">+12% this month</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                        <span className="text-purple-400 text-lg">🏪</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Total Shops</span>
                                </div>
                                <p className="text-2xl font-bold">{totalShops.toLocaleString()}</p>
                                <p className="text-green-400 text-sm mt-1">+8% this month</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                        <span className="text-green-400 text-lg">৳</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Total Revenue</span>
                                </div>
                                <p className="text-2xl font-bold">৳{(totalRevenue / 1000).toFixed(0)}K</p>
                                <p className="text-green-400 text-sm mt-1">+15% this month</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                                        <span className="text-yellow-400 text-lg">📊</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Transactions</span>
                                </div>
                                <p className="text-2xl font-bold">{totalTransactions.toLocaleString()}</p>
                                <p className="text-green-400 text-sm mt-1">+22% this month</p>
                            </div>
                        </div>

                        {/* Second Row Stats */}
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <h3 className="font-semibold mb-4">Baki Overview</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Pending</span>
                                        <span className="text-yellow-400 font-medium">৳{totalPendingBaki.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Collected</span>
                                        <span className="text-green-400 font-medium">৳{totalCollectedBaki.toLocaleString()}</span>
                                    </div>
                                    <div className="h-2 bg-surface-light rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                                            style={{ width: `${(totalCollectedBaki / (totalCollectedBaki + totalPendingBaki)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <h3 className="font-semibold mb-4">Verification Queue</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-text-secondary">Pending Shops</span>
                                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm">2</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-text-secondary">Pending Users</span>
                                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm">1</span>
                                    </div>
                                    <button 
                                        onClick={() => setActiveTab("verification")}
                                        className="w-full mt-2 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors"
                                    >
                                        Review Now
                                    </button>
                                </div>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10 col-span-2 lg:col-span-1">
                                <h3 className="font-semibold mb-4">Credit Tier Distribution</h3>
                                <div className="space-y-2">
                                    {Object.entries(creditTiers).map(([tier, info]) => (
                                        <div key={tier} className="flex items-center gap-3">
                                            <span className={`font-bold ${getTierColor(tier)}`}>{tier}</span>
                                            <div className="flex-1 h-2 bg-surface-light rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full ${tier === "A" ? "bg-green-500" : tier === "B" ? "bg-blue-500" : tier === "C" ? "bg-yellow-500" : tier === "D" ? "bg-orange-500" : "bg-red-500"}`}
                                                    style={{ width: `${tier === "A" ? 35 : tier === "B" ? 40 : tier === "C" ? 15 : tier === "D" ? 7 : 3}%` }}
                                                />
                                            </div>
                                            <span className="text-text-secondary text-sm">{tier === "A" ? 35 : tier === "B" ? 40 : tier === "C" ? 15 : tier === "D" ? 7 : 3}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
                            <div className="space-y-4">
                                {recentActivities.map((activity) => (
                                    <div key={activity.id} className="flex items-center gap-4 p-3 bg-surface-light rounded-xl">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                            activity.type === "user_joined" ? "bg-blue-500/20 text-blue-400" :
                                            activity.type === "shop_verified" ? "bg-green-500/20 text-green-400" :
                                            activity.type === "transaction" ? "bg-purple-500/20 text-purple-400" :
                                            activity.type === "dispute" ? "bg-red-500/20 text-red-400" :
                                            "bg-yellow-500/20 text-yellow-400"
                                        }`}>
                                            {activity.type === "user_joined" ? "👤" :
                                             activity.type === "shop_verified" ? "✓" :
                                             activity.type === "transaction" ? "৳" :
                                             activity.type === "dispute" ? "⚠" : "📊"}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">{activity.message}</p>
                                            <p className="text-text-secondary text-sm">{activity.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === "users" && (
                    <div className="space-y-6">
                        {/* Search */}
                        <div className="flex gap-4">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                                    <SearchIcon />
                                </div>
                            </div>
                            <select className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                                <option>All Tiers</option>
                                <option>Tier A</option>
                                <option>Tier B</option>
                                <option>Tier C</option>
                                <option>Tier D</option>
                                <option>Tier F</option>
                            </select>
                        </div>

                        {/* Users Table */}
                        <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                            <th className="p-4 font-medium">User</th>
                                            <th className="p-4 font-medium">Email</th>
                                            <th className="p-4 font-medium">Phone</th>
                                            <th className="p-4 font-medium">Credit Score</th>
                                            <th className="p-4 font-medium">Tier</th>
                                            <th className="p-4 font-medium">Status</th>
                                            <th className="p-4 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user) => (
                                            <tr key={user.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                                            {user.firstName.charAt(0)}
                                                        </div>
                                                        <span className="font-medium">{user.firstName} {user.lastName}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-text-secondary">{user.email}</td>
                                                <td className="p-4 text-text-secondary">{user.phone}</td>
                                                <td className="p-4 font-medium">{user.creditScore}</td>
                                                <td className="p-4">
                                                    <span className={`font-bold ${getTierColor(user.creditTier)}`}>
                                                        {user.creditTier}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.isVerified ? "verified" : "pending")}`}>
                                                        {user.isVerified ? "Verified" : "Pending"}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex gap-2">
                                                        <button className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30">
                                                            View
                                                        </button>
                                                        <button className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30">
                                                            Suspend
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Shops Tab */}
                {activeTab === "shops" && (
                    <div className="space-y-6">
                        {/* Search */}
                        <div className="flex gap-4">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    placeholder="Search shops..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                                    <SearchIcon />
                                </div>
                            </div>
                            <select className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                                <option>All Categories</option>
                                <option>Grocery</option>
                                <option>Pharmacy</option>
                                <option>Electronics</option>
                                <option>Clothing</option>
                            </select>
                        </div>

                        {/* Shops Grid */}
                        <div className="grid md:grid-cols-2 gap-4">
                            {filteredShops.map((shop) => (
                                <div key={shop.id} className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                                                {shop.category === "grocery" ? "🛒" : shop.category === "pharmacy" ? "💊" : shop.category === "electronics" ? "📱" : "👕"}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">{shop.shopName}</h3>
                                                <p className="text-text-secondary text-sm">{shop.ownerName}</p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(shop.isVerified ? "verified" : "pending")}`}>
                                            {shop.isVerified ? "Verified" : "Pending"}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <p className="text-text-secondary text-sm">Monthly Revenue</p>
                                            <p className="font-medium">৳{shop.monthlyRevenue.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary text-sm">Pending Baki</p>
                                            <p className="font-medium text-yellow-400">৳{shop.pendingBaki.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary text-sm">Customers</p>
                                            <p className="font-medium">{shop.totalCustomers}</p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary text-sm">Rating</p>
                                            <p className="font-medium">⭐ {shop.rating}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button className="flex-1 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                                            View Details
                                        </button>
                                        <button className="flex-1 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                            Suspend
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Verification Tab */}
                {activeTab === "verification" && (
                    <div className="space-y-6">
                        <div className="flex gap-4 flex-wrap">
                            <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-medium">
                                All ({pendingVerifications.length})
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Shops (2)
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Users (1)
                            </button>
                        </div>

                        <div className="space-y-4">
                            {pendingVerifications.map((item) => (
                                <div key={item.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                                                item.type === "shop" ? "bg-purple-500/20" : "bg-blue-500/20"
                                            }`}>
                                                {item.type === "shop" ? "🏪" : "👤"}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg">{item.name}</h3>
                                                <p className="text-text-secondary">
                                                    {item.type === "shop" ? `Owner: ${item.owner}` : `Phone: ${item.phone}`}
                                                </p>
                                                <p className="text-text-secondary text-sm">Submitted: {item.date}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col lg:items-end gap-3">
                                            <div className="flex flex-wrap gap-2">
                                                {item.documents.map((doc, idx) => (
                                                    <span key={idx} className="px-3 py-1 bg-surface-light rounded-lg text-sm">
                                                        📄 {doc}
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="flex gap-2">
                                                <button className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors">
                                                    <CheckIcon />
                                                    Approve
                                                </button>
                                                <button className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                                    <XIcon />
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === "reports" && (
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">
                                        📈
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Growth Report</h3>
                                        <p className="text-text-secondary text-sm">User & Shop growth</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                                    Generate Report
                                </button>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-2xl">
                                        💰
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Financial Report</h3>
                                        <p className="text-text-secondary text-sm">Revenue & transactions</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors">
                                    Generate Report
                                </button>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-2xl">
                                        📊
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Credit Report</h3>
                                        <p className="text-text-secondary text-sm">Baki & credit analysis</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-yellow-500/20 text-yellow-400 rounded-xl text-sm font-medium hover:bg-yellow-500/30 transition-colors">
                                    Generate Report
                                </button>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-2xl">
                                        🏪
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Shop Performance</h3>
                                        <p className="text-text-secondary text-sm">Shop analytics</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-colors">
                                    Generate Report
                                </button>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center text-2xl">
                                        ⚠️
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Risk Report</h3>
                                        <p className="text-text-secondary text-sm">Defaults & disputes</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                    Generate Report
                                </button>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center text-2xl">
                                        📋
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Custom Report</h3>
                                        <p className="text-text-secondary text-sm">Build your own</p>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-cyan-500/20 text-cyan-400 rounded-xl text-sm font-medium hover:bg-cyan-500/30 transition-colors">
                                    Create Report
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === "settings" && (
                    <div className="space-y-6">
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Platform Settings</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Auto-verify users with valid NID</p>
                                        <p className="text-text-secondary text-sm">Automatically approve users after NID verification</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Require trade license for shops</p>
                                        <p className="text-text-secondary text-sm">Shops must upload trade license for verification</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Default credit period</p>
                                        <p className="text-text-secondary text-sm">Standard days before payment is due</p>
                                    </div>
                                    <select className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                                        <option>7 days</option>
                                        <option>14 days</option>
                                        <option>30 days</option>
                                    </select>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Maximum credit limit (Tier A)</p>
                                        <p className="text-text-secondary text-sm">Maximum credit for top-tier users</p>
                                    </div>
                                    <input 
                                        type="number" 
                                        defaultValue={50000}
                                        className="w-32 px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-right"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Admin Account</h3>
                            <div className="flex items-center gap-6 mb-6">
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-4xl">
                                    🛡️
                                </div>
                                <div>
                                    <h4 className="font-semibold text-lg">Super Admin</h4>
                                    <p className="text-text-secondary">admin@sohojogi.com</p>
                                    <p className="text-text-secondary text-sm">Last login: Today at 10:30 AM</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                                    Change Password
                                </button>
                                <button className="px-4 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                                    Activity Log
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Transactions Tab */}
                {activeTab === "transactions" && (
                    <div className="space-y-6">
                        <div className="flex flex-wrap gap-3">
                            <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-medium">
                                All
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Pending
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Completed
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Overdue
                            </button>
                        </div>

                        <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                            <th className="p-4 font-medium">ID</th>
                                            <th className="p-4 font-medium">User</th>
                                            <th className="p-4 font-medium">Shop</th>
                                            <th className="p-4 font-medium">Amount</th>
                                            <th className="p-4 font-medium">Type</th>
                                            <th className="p-4 font-medium">Date</th>
                                            <th className="p-4 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.flatMap(user => 
                                            user.transactions.map(txn => ({
                                                ...txn,
                                                userName: `${user.firstName} ${user.lastName}`
                                            }))
                                        ).slice(0, 10).map((txn) => (
                                            <tr key={txn.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="p-4 font-mono text-sm text-text-secondary">#{txn.id.slice(-4)}</td>
                                                <td className="p-4">{txn.userName}</td>
                                                <td className="p-4">{txn.shopName}</td>
                                                <td className="p-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                                <td className="p-4 capitalize">{txn.type}</td>
                                                <td className="p-4 text-text-secondary">{txn.date}</td>
                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status === "paid" ? "verified" : txn.status)}`}>
                                                        {txn.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
