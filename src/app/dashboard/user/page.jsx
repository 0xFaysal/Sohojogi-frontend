"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/hooks/useLang";
import { Logo } from "@/components/common/Logo";
import dummyData from "@/data/dummyData.json";
import { ChatWithShopButton, FloatingChatButton } from "@/components/chat";
import { useChatStore } from "@/store/chatStore";

gsap.registerPlugin(useGSAP);

// Icons for bottom navbar
const OverviewIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const TransactionsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const ShopsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
);

const MessagesIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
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

export default function UserDashboard() {
    const { t } = useLang();
    const router = useRouter();
    const containerRef = useRef(null);
    const [activeTab, setActiveTab] = useState("overview");
    
    // Get first user as demo
    const user = dummyData.users[0];
    const creditTier = dummyData.creditTiers[user.creditTier];

    useGSAP(() => {
        gsap.set(".dash-element", {
            opacity: 0,
            y: 20,
        });

        gsap.to(".dash-element", {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.05,
            ease: "power3.out",
        });
    }, { scope: containerRef });

    const tabs = [
        { id: "overview", label: "Overview", shortLabel: "Overview", icon: OverviewIcon },
        { id: "transactions", label: "Transactions", shortLabel: "Transac", icon: TransactionsIcon },
        { id: "shops", label: "Trusted Shops", shortLabel: "Trusted", icon: ShopsIcon },
        { id: "settings", label: "Settings", shortLabel: "Settings", icon: SettingsIcon },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case "paid": return "bg-green-500/20 text-green-400";
            case "pending": return "bg-yellow-500/20 text-yellow-400";
            case "ongoing": return "bg-blue-500/20 text-blue-400";
            case "overdue": return "bg-red-500/20 text-red-400";
            default: return "bg-gray-500/20 text-gray-400";
        }
    };

    const getCreditScoreColor = (score) => {
        if (score >= 700) return "text-green-400";
        if (score >= 600) return "text-blue-400";
        if (score >= 500) return "text-yellow-400";
        return "text-red-400";
    };

    return (
        <div ref={containerRef} className="min-h-screen bg-bg">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-surface border-r border-border p-6 hidden lg:block">
                <div className="dash-element mb-8">
                    <Logo />
                </div>

                {/* User Info */}
                <div className="dash-element mb-8 p-4 bg-surface-alt rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                            <p className="font-semibold">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-text-secondary">Customer</p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">Credit Tier</span>
                        <span className={`font-bold ${getCreditScoreColor(user.creditScore)}`}>
                            Tier {user.creditTier}
                        </span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="space-y-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`dash-element w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                activeTab === tab.id
                                    ? "bg-linear-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30"
                                    : "hover:bg-surface-alt text-text-secondary hover:text-text"
                            }`}
                        >
                            <tab.icon />
                            <span className="font-medium">{tab.label}</span>
                        </button>
                    ))}
                    
                    {/* Messages Link */}
                    <Link
                        href="/dashboard/user/chat"
                        className="dash-element w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-surface-alt text-text-secondary hover:text-text"
                    >
                        <MessagesIcon />
                        <span className="font-medium">Messages</span>
                    </Link>
                </nav>

                {/* Logout */}
                <div className="absolute bottom-6 left-6 right-6">
                    <Link
                        href="/"
                        className="dash-element flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                        <LogoutIcon />
                        <span className="font-medium">Logout</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:ml-64 p-6 lg:p-8">
                {/* Mobile Header - Fixed */}
                <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-border flex items-center justify-between px-4 z-50">
                    <Logo />
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                            {user.firstName[0]}
                        </div>
                    </div>
                </header>

                {/* Mobile Bottom Tab Bar */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-border flex items-center justify-around z-50">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                                activeTab === tab.id ? "text-purple-400" : "text-text-secondary"
                            }`}
                        >
                            <tab.icon />
                            <span className="text-xs">{tab.shortLabel}</span>
                        </button>
                    ))}
                    {/* Messages Button */}
                    <button
                        onClick={() => router.push('/dashboard/user/chat')}
                        className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-purple-400"
                    >
                        <MessagesIcon />
                        <span className="text-xs">Messages</span>
                    </button>
                </div>

                {/* Content wrapper with padding for mobile header/footer */}
                <div className="pt-16 pb-20 lg:pt-0 lg:pb-0">

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div className="space-y-6">
                        {/* Welcome */}
                        <div className="dash-element">
                            <h1 className="text-2xl lg:text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                                Welcome back, {user.firstName}! 👋
                            </h1>
                            <p className="text-text-secondary">
                                Here&apos;s your financial overview for today.
                            </p>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Credit Score */}
                            <div className="dash-element col-span-2 lg:col-span-1 p-6 bg-surface rounded-2xl border border-border">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-text-secondary text-sm">Credit Score</span>
                                    <span className="text-2xl">📊</span>
                                </div>
                                <p className={`text-3xl font-bold ${getCreditScoreColor(user.creditScore)}`}>
                                    {user.creditScore}
                                </p>
                                <p className="text-xs text-text-secondary mt-1">Tier {user.creditTier} - Good</p>
                            </div>

                            {/* Available Credit */}
                            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-text-secondary text-sm">Available</span>
                                    <span className="text-2xl">💰</span>
                                </div>
                                <p className="text-2xl font-bold text-green-400">
                                    ৳{user.availableCredit.toLocaleString()}
                                </p>
                                <p className="text-xs text-text-secondary mt-1">of ৳{user.creditLimit.toLocaleString()}</p>
                            </div>

                            {/* Pending Baki */}
                            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-text-secondary text-sm">Pending</span>
                                    <span className="text-2xl">⏳</span>
                                </div>
                                <p className="text-2xl font-bold text-yellow-400">
                                    ৳{user.totalBaki.toLocaleString()}
                                </p>
                                <p className="text-xs text-text-secondary mt-1">Due this week</p>
                            </div>

                            {/* Total Paid */}
                            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-text-secondary text-sm">Total Paid</span>
                                    <span className="text-2xl">✅</span>
                                </div>
                                <p className="text-2xl font-bold">
                                    ৳{user.totalPaid.toLocaleString()}
                                </p>
                                <p className="text-xs text-text-secondary mt-1">This month</p>
                            </div>
                        </div>

                        {/* Credit Usage Bar */}
                        <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold">Credit Usage</h3>
                                <span className="text-sm text-text-secondary">
                                    {Math.round((user.usedCredit / user.creditLimit) * 100)}% used
                                </span>
                            </div>
                            <div className="h-4 bg-surface-alt rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-linear-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                                    style={{ width: `${(user.usedCredit / user.creditLimit) * 100}%` }}
                                />
                            </div>
                            <div className="flex justify-between mt-2 text-sm text-text-secondary">
                                <span>৳{user.usedCredit.toLocaleString()} used</span>
                                <span>৳{user.availableCredit.toLocaleString()} available</span>
                            </div>
                        </div>

                        {/* Payment History & Recent Activity */}
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Payment History */}
                            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                                <h3 className="font-semibold mb-4">Payment History</h3>
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1 text-center p-4 bg-green-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-green-400">{user.paymentHistory.onTime}</p>
                                        <p className="text-xs text-text-secondary">On Time</p>
                                    </div>
                                    <div className="flex-1 text-center p-4 bg-yellow-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-yellow-400">{user.paymentHistory.late}</p>
                                        <p className="text-xs text-text-secondary">Late</p>
                                    </div>
                                    <div className="flex-1 text-center p-4 bg-red-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-red-400">{user.paymentHistory.missed}</p>
                                        <p className="text-xs text-text-secondary">Missed</p>
                                    </div>
                                </div>
                            </div>

                            {/* Notifications */}
                            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                                <h3 className="font-semibold mb-4">Notifications</h3>
                                <div className="space-y-3">
                                    {user.notifications.map((notif) => (
                                        <div 
                                            key={notif.id}
                                            className={`p-3 rounded-xl ${notif.read ? 'bg-surface-alt' : 'bg-purple-500/10 border border-purple-500/30'}`}
                                        >
                                            <p className="text-sm">{notif.message}</p>
                                            <p className="text-xs text-text-secondary mt-1">{notif.date}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Transactions Tab */}
                {activeTab === "transactions" && (
                    <div className="space-y-6">
                        <div className="dash-element flex items-center justify-between">
                            <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-logo)" }}>
                                Transactions
                            </h1>
                            <select className="px-4 py-2 bg-surface border border-border rounded-xl text-sm">
                                <option>All Time</option>
                                <option>This Month</option>
                                <option>Last 7 Days</option>
                            </select>
                        </div>

                        {/* Transaction List */}
                        <div className="dash-element bg-surface rounded-2xl border border-border overflow-hidden">
                            <div className="hidden md:grid grid-cols-5 gap-4 p-4 bg-surface-alt text-sm font-medium text-text-secondary">
                                <span>Shop</span>
                                <span>Amount</span>
                                <span>Type</span>
                                <span>Date</span>
                                <span>Status</span>
                            </div>
                            <div className="divide-y divide-border">
                                {user.transactions.map((txn) => (
                                    <div key={txn.id} className="p-4 hover:bg-surface-alt transition-colors">
                                        <div className="md:grid md:grid-cols-5 md:gap-4 md:items-center space-y-2 md:space-y-0">
                                            <div>
                                                <p className="font-medium">{txn.shopName}</p>
                                                <p className="text-xs text-text-secondary md:hidden">
                                                    {txn.date} • {txn.type}
                                                </p>
                                            </div>
                                            <p className="font-semibold">৳{txn.amount.toLocaleString()}</p>
                                            <p className="hidden md:block capitalize">{txn.type}</p>
                                            <p className="hidden md:block text-text-secondary">{txn.date}</p>
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(txn.status)}`}>
                                                {txn.status}
                                            </span>
                                        </div>
                                        {txn.installments && (
                                            <div className="mt-3 p-3 bg-blue-500/10 rounded-xl">
                                                <div className="flex justify-between text-sm">
                                                    <span>Installment Progress</span>
                                                    <span>{txn.installments.paid}/{txn.installments.total} paid</span>
                                                </div>
                                                <div className="h-2 bg-surface rounded-full mt-2 overflow-hidden">
                                                    <div 
                                                        className="h-full bg-blue-500 rounded-full"
                                                        style={{ width: `${(txn.installments.paid / txn.installments.total) * 100}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Trusted Shops Tab */}
                {activeTab === "shops" && (
                    <div className="space-y-6">
                        <div className="dash-element">
                            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                                Trusted Shops
                            </h1>
                            <p className="text-text-secondary">
                                Shops where you can use your Sohojogi credit.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {dummyData.shops.filter(shop => user.trustedShops.includes(shop.id)).map((shop) => (
                                <div key={shop.id} className="dash-element p-6 bg-surface rounded-2xl border border-border hover:border-purple-500/50 transition-all">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-14 h-14 rounded-xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl">
                                            {shop.category === "grocery" && "🛒"}
                                            {shop.category === "pharmacy" && "💊"}
                                            {shop.category === "electronics" && "📱"}
                                            {shop.category === "clothing" && "👗"}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{shop.shopName}</h3>
                                            <p className="text-sm text-text-secondary capitalize">{shop.category}</p>
                                        </div>
                                        {shop.isVerified && (
                                            <span className="text-green-400">✓</span>
                                        )}
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Rating</span>
                                            <span>⭐ {shop.rating}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Address</span>
                                            <span className="text-right text-xs">{shop.address.split(',')[0]}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-4">
                                        <button className="flex-1 py-2 bg-surface-alt border border-border text-text rounded-xl text-sm font-medium hover:border-purple-500/50 transition-all">
                                            View Shop
                                        </button>
                                        <ChatWithShopButton
                                            shopId={shop.id}
                                            shopName={shop.shopName}
                                            currentUserId={user.id}
                                            variant="secondary"
                                            className="flex-1"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Browse More */}
                        <div className="dash-element text-center p-8 bg-surface rounded-2xl border border-dashed border-border">
                            <p className="text-4xl mb-4">🔍</p>
                            <h3 className="font-semibold mb-2">Discover More Shops</h3>
                            <p className="text-text-secondary text-sm mb-4">
                                Find verified shops near you that accept Sohojogi credit.
                            </p>
                            <button className="px-6 py-2 bg-surface-alt border border-border rounded-xl text-sm font-medium hover:border-purple-500/50 transition-all">
                                Browse Shops
                            </button>
                        </div>
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === "settings" && (
                    <div className="space-y-6 max-w-2xl">
                        <div className="dash-element">
                            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                                Settings
                            </h1>
                            <p className="text-text-secondary">
                                Manage your account settings and preferences.
                            </p>
                        </div>

                        {/* Profile Section */}
                        <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                            <h3 className="font-semibold mb-4">Profile Information</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl">
                                        {user.firstName[0]}{user.lastName[0]}
                                    </div>
                                    <button className="px-4 py-2 bg-surface-alt border border-border rounded-xl text-sm hover:border-purple-500/50 transition-all">
                                        Change Photo
                                    </button>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-1">First Name</label>
                                        <input 
                                            type="text" 
                                            value={user.firstName}
                                            readOnly
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-1">Last Name</label>
                                        <input 
                                            type="text" 
                                            value={user.lastName}
                                            readOnly
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-1">Email</label>
                                        <input 
                                            type="email" 
                                            value={user.email}
                                            readOnly
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-1">Phone</label>
                                        <input 
                                            type="text" 
                                            value={user.phone}
                                            readOnly
                                            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                                        />
                                    </div>
                                </div>
                                <button className="px-6 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium">
                                    Edit Profile
                                </button>
                            </div>
                        </div>

                        {/* Security */}
                        <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                            <h3 className="font-semibold mb-4">Security</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-surface-alt rounded-xl">
                                    <div>
                                        <p className="font-medium">Password</p>
                                        <p className="text-sm text-text-secondary">Last changed 30 days ago</p>
                                    </div>
                                    <button className="px-4 py-2 border border-border rounded-xl text-sm hover:border-purple-500/50 transition-all">
                                        Change
                                    </button>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-surface-alt rounded-xl">
                                    <div>
                                        <p className="font-medium">Two-Factor Authentication</p>
                                        <p className="text-sm text-text-secondary">Add extra security to your account</p>
                                    </div>
                                    <button className="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium">
                                        Enable
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Danger Zone */}
                        <div className="dash-element p-6 bg-surface rounded-2xl border border-red-500/30">
                            <h3 className="font-semibold text-red-400 mb-4">Danger Zone</h3>
                            <p className="text-sm text-text-secondary mb-4">
                                Once you delete your account, there is no going back. Please be certain.
                            </p>
                            <button className="px-4 py-2 border border-red-500/50 text-red-400 rounded-xl text-sm hover:bg-red-500/10 transition-all">
                                Delete Account
                            </button>
                        </div>
                    </div>
                )}
                </div>
            </main>

            {/* Support Floating Chat */}
            <FloatingChatButton currentUserId={user.id} userType="user" />
        </div>
    );
}
