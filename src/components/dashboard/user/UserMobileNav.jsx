"use client";

import {useState} from "react";
import {Logo} from "@/components/common/Logo";
import {
    OverviewIcon,
    TransactionsIcon,
    ShopsIcon,
    MessagesIcon,
    SettingsIcon,
    CloseIcon,
    BellIcon,
    LogoutIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function UserMobileHeader({
    user,
    activeTab,
    setActiveTab,
    onNotificationClick,
    notificationCount = 0,
    router,
}) {
    const [showProfileSidebar, setShowProfileSidebar] = useState(false);
    const [showLogout, setShowLogout] = useState(false);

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

    const tabs = [
        {id: "overview", label: "Overview", icon: OverviewIcon},
        {id: "transactions", label: "Transactions", icon: TransactionsIcon},
        {id: "shops", label: "Trusted Shops", icon: ShopsIcon},
        {id: "messages", label: "Messages", icon: MessagesIcon, isChat: true},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    const handleTabClick = (tab) => {
        if (tab.isChat) {
            router?.push("/dashboard/user/chat");
        } else {
            setActiveTab(tab.id);
        }
        setShowProfileSidebar(false);
    };

    return (
        <>
            <header className='lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-border flex items-center justify-between px-4 z-50'>
                <Logo />
                <button
                    onClick={() => setShowProfileSidebar(true)}
                    className='relative flex items-center gap-2'
                >
                    <div className='w-10 h-10 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold'>
                        {user.firstName?.[0]}
                    </div>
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
                            <h3 className='text-lg font-bold'>Profile</h3>
                            <button
                                onClick={() => setShowProfileSidebar(false)}
                                className='p-2 text-text-secondary hover:text-text hover:bg-white/5 rounded-lg transition-colors'
                            >
                                <CloseIcon />
                            </button>
                        </div>

                        {/* User Info - Clickable to view full profile */}
                        <button
                            onClick={() => {
                                setActiveTab("profile");
                                setShowProfileSidebar(false);
                            }}
                            className='w-full flex items-center gap-4 p-3 -mx-3 rounded-xl hover:bg-white/5 transition-colors text-left'
                        >
                            <div className='w-14 h-14 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl font-bold'>
                                {user.firstName?.[0]}
                            </div>
                            <div className='flex-1'>
                                <p className='font-semibold'>
                                    {user.firstName} {user.lastName}
                                </p>
                                <div className='flex items-center gap-2 mt-1'>
                                    <span
                                        className={`text-sm font-medium ${getTierColor(user.creditTier)}`}
                                    >
                                        Tier {user.creditTier}
                                    </span>
                                    <span className='text-text-secondary text-sm'>
                                        •
                                    </span>
                                    <span className='text-sm text-text-secondary'>
                                        {user.creditScore} pts
                                    </span>
                                </div>
                                <p className='text-xs text-purple-400 mt-1'>
                                    Tap to view full profile →
                                </p>
                            </div>
                        </button>
                    </div>

                    {/* Notifications Button */}
                    <div className='p-4 border-b border-white/10'>
                        <button
                            onClick={() => {
                                setShowProfileSidebar(false);
                                onNotificationClick?.();
                            }}
                            className='w-full flex items-center justify-between p-4 bg-purple-500/10 rounded-xl hover:bg-purple-500/20 transition-colors'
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
                                            ? "bg-purple-500/20 text-purple-400"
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
                userType='user'
            />
        </>
    );
}

export function UserMobileTabBar({activeTab, setActiveTab, router}) {
    const tabs = [
        {
            id: "overview",
            label: "Overview",
            shortLabel: "Overview",
            icon: OverviewIcon,
        },
        {
            id: "transactions",
            label: "Transactions",
            shortLabel: "Transac",
            icon: TransactionsIcon,
        },
        {
            id: "shops",
            label: "Trusted Shops",
            shortLabel: "Trusted",
            icon: ShopsIcon,
        },
        {
            id: "settings",
            label: "Settings",
            shortLabel: "Settings",
            icon: SettingsIcon,
        },
    ];

    return (
        <div className='lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-border flex items-center justify-around z-50'>
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                        activeTab === tab.id
                            ? "text-purple-400"
                            : "text-text-secondary"
                    }`}
                >
                    <tab.icon />
                    <span className='text-xs'>{tab.shortLabel}</span>
                </button>
            ))}
            {/* Messages Button */}
            <button
                onClick={() => router.push("/dashboard/user/chat")}
                className='flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-purple-400'
            >
                <MessagesIcon />
                <span className='text-xs'>Messages</span>
            </button>
        </div>
    );
}
