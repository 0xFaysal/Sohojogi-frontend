"use client";

import {useState} from "react";
import Link from "next/link";
import {Logo} from "@/components/common/Logo";
import {
    OverviewIcon,
    TransactionsIcon,
    ShopsIcon,
    MessagesIcon,
    SettingsIcon,
    LogoutIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function UserSidebar({activeTab, setActiveTab, user, getTierColor}) {
    const [showLogout, setShowLogout] = useState(false);
    const tabs = [
        {id: "overview", label: "Overview", icon: OverviewIcon},
        {id: "transactions", label: "Transactions", icon: TransactionsIcon},
        {id: "shops", label: "Trusted Shops", icon: ShopsIcon},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    return (
        <aside className='fixed left-0 top-0 h-full w-64 bg-surface border-r border-border p-6 hidden lg:block'>
            <div className='dash-element mb-8'>
                <Logo />
            </div>

            {/* User Info - Clickable to open profile */}
            <button
                onClick={() => setActiveTab("profile")}
                className={`dash-element mb-8 p-4 w-full text-left rounded-xl transition-all ${
                    activeTab === "profile"
                        ? "bg-linear-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30"
                        : "bg-surface-alt hover:bg-surface-alt/80"
                }`}
            >
                <div className='flex items-center gap-3 mb-3'>
                    <div className='w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg'>
                        {user.firstName?.[0]}
                        {user.lastName?.[0]}
                    </div>
                    <div>
                        <p className='font-semibold'>
                            {user.firstName} {user.lastName}
                        </p>
                        <p className='text-xs text-text-secondary'>Customer</p>
                    </div>
                </div>
                <div className='flex items-center justify-between text-sm'>
                    <span className='text-text-secondary'>Credit Tier</span>
                    <span
                        className={`font-bold ${getTierColor(user.creditTier)}`}
                    >
                        Tier {user.creditTier}
                    </span>
                </div>
                <p className='text-xs text-purple-400 mt-2 flex items-center gap-1'>
                    <svg
                        className='w-3 h-3'
                        fill='currentColor'
                        viewBox='0 0 20 20'
                    >
                        <path
                            fillRule='evenodd'
                            d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z'
                            clipRule='evenodd'
                        />
                    </svg>
                    Click to view profile
                </p>
            </button>

            {/* Navigation */}
            <nav className='space-y-2'>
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
                        <span className='font-medium'>{tab.label}</span>
                    </button>
                ))}

                {/* Messages Link */}
                <Link
                    href='/dashboard/user/chat'
                    className='dash-element w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-surface-alt text-text-secondary hover:text-text'
                >
                    <MessagesIcon />
                    <span className='font-medium'>Messages</span>
                </Link>
            </nav>

            {/* Logout */}
            <div className='absolute bottom-6 left-6 right-6'>
                <button
                    onClick={() => setShowLogout(true)}
                    className='dash-element flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-red-400 hover:bg-red-500/10 transition-all w-full'
                >
                    <LogoutIcon />
                    <span className='font-medium'>Logout</span>
                </button>
            </div>

            <LogoutModal
                open={showLogout}
                onClose={() => setShowLogout(false)}
                userType='user'
            />
        </aside>
    );
}
