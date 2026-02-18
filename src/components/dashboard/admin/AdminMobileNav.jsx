"use client";

import {useState} from "react";
import {
    DashboardIcon,
    UsersIcon,
    ShopsIcon,
    TransactionsIcon,
    VerificationIcon,
    BellIcon,
    CloseIcon,
    LogoutIcon,
    ReportsIcon,
    SettingsIcon,
    MessagesIcon,
    BankIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function AdminMobileHeader({
    pendingVerifications = [],
    activeTab,
    setActiveTab,
    onNotificationClick,
    router,
}) {
    const [showProfileSidebar, setShowProfileSidebar] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const notificationCount = pendingVerifications.length || 5;

    const tabs = [
        {id: "overview", label: "Dashboard", icon: DashboardIcon},
        {id: "users", label: "User Management", icon: UsersIcon},
        {id: "shops", label: "Shop Management", icon: ShopsIcon},
        {id: "bank", label: "Bank", icon: BankIcon},
        {id: "transactions", label: "Transactions", icon: TransactionsIcon},
        {id: "verification", label: "Verification", icon: VerificationIcon},
        {id: "reports", label: "Reports", icon: ReportsIcon},
        {id: "messages", label: "Messages", icon: MessagesIcon, isChat: true},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    const handleTabClick = (tab) => {
        if (tab.isChat) {
            router?.push("/dashboard/admin/chat");
        } else {
            setActiveTab(tab.id);
        }
        setShowProfileSidebar(false);
    };

    return (
        <>
            <header className='lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50'>
                <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-xl'>
                        🛡️
                    </div>
                    <span className='font-bold'>Admin Panel</span>
                </div>
                <button
                    onClick={() => setShowProfileSidebar(true)}
                    className='relative p-2'
                >
                    <BellIcon />
                    {notificationCount > 0 && (
                        <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center text-white'>
                            {notificationCount > 9 ? "9+" : notificationCount}
                        </span>
                    )}
                </button>
            </header>

            {/* Profile Sidebar */}
            <>
                {/* Backdrop */}
                <div
                    className={`lg:hidden fixed inset-0 bg-black/50 z-99 transition-opacity duration-300 ${
                        showProfileSidebar
                            ? "opacity-100"
                            : "opacity-0 pointer-events-none"
                    }`}
                    onClick={() => setShowProfileSidebar(false)}
                />

                {/* Sidebar */}
                <div
                    className={`lg:hidden fixed top-0 right-0 h-full w-80 bg-surface border-l border-white/10 shadow-2xl z-100 transform transition-transform duration-300 ease-out flex flex-col ${
                        showProfileSidebar
                            ? "translate-x-0"
                            : "translate-x-full"
                    }`}
                >
                    {/* Header */}
                    <div className='p-6 border-b border-white/10'>
                        <div className='flex items-center justify-between mb-4'>
                            <h3 className='text-lg font-bold'>Admin Profile</h3>
                            <button
                                onClick={() => setShowProfileSidebar(false)}
                                className='p-2 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors'
                            >
                                <CloseIcon />
                            </button>
                        </div>

                        {/* Admin Info */}
                        <div className='flex items-center gap-4'>
                            <div className='w-14 h-14 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-2xl'>
                                🛡️
                            </div>
                            <div>
                                <p className='font-semibold'>Administrator</p>
                                <p className='text-sm text-text-secondary'>
                                    Sohojogi Platform
                                </p>
                                <p className='text-xs text-red-400 mt-1'>
                                    Super Admin
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Notifications Button */}
                    <div className='p-4 border-b border-white/10'>
                        <button
                            onClick={() => {
                                setShowProfileSidebar(false);
                                onNotificationClick?.();
                            }}
                            className='w-full flex items-center justify-between p-4 bg-red-500/10 rounded-xl hover:bg-red-500/20 transition-colors'
                        >
                            <div className='flex items-center gap-3'>
                                <BellIcon />
                                <span className='font-medium'>
                                    Notifications
                                </span>
                            </div>
                            {notificationCount > 0 && (
                                <span className='w-6 h-6 bg-red-500 rounded-full text-xs flex items-center justify-center text-white'>
                                    {notificationCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Navigation */}
                    <div className='flex-1 overflow-y-auto p-4'>
                        <p className='text-xs text-text-secondary uppercase tracking-wider mb-3'>
                            Navigation
                        </p>
                        <div className='space-y-2'>
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabClick(tab)}
                                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                                        activeTab === tab.id
                                            ? "bg-red-500/20 text-red-400"
                                            : "text-text-secondary hover:bg-white/5 hover:text-text"
                                    }`}
                                >
                                    <tab.icon />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className='p-4 border-t border-white/10'>
                        <button
                            onClick={() => setShowLogout(true)}
                            className='w-full flex items-center justify-center gap-2 p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors'
                        >
                            <LogoutIcon />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </>

            <LogoutModal
                open={showLogout}
                onClose={() => setShowLogout(false)}
                userType='admin'
            />
        </>
    );
}

export function AdminMobileTabBar({activeTab, setActiveTab}) {
    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "users", label: "Users", icon: UsersIcon},
        {id: "shops", label: "Shops", icon: ShopsIcon},
        {id: "transactions", label: "Trans", icon: TransactionsIcon},
        {id: "verification", label: "Verify", icon: VerificationIcon},
    ];

    return (
        <div className='lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50 overflow-x-auto'>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                        activeTab === tab.id
                            ? "text-red-400"
                            : "text-text-secondary"
                    }`}
                >
                    <tab.icon />
                    <span className='text-xs'>{tab.label.slice(0, 6)}</span>
                </button>
            ))}
        </div>
    );
}
