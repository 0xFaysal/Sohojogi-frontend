"use client";

import { Logo } from "@/components/common/Logo";
import { 
    OverviewIcon, 
    TransactionsIcon, 
    ShopsIcon, 
    MessagesIcon, 
    SettingsIcon 
} from "@/components/dashboard/shared";

export function UserMobileHeader({ user }) {
    return (
        <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-border flex items-center justify-between px-4 z-50">
            <Logo />
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                    {user.firstName[0]}
                </div>
            </div>
        </header>
    );
}

export function UserMobileTabBar({ activeTab, setActiveTab, router }) {
    const tabs = [
        { id: "overview", label: "Overview", shortLabel: "Overview", icon: OverviewIcon },
        { id: "transactions", label: "Transactions", shortLabel: "Transac", icon: TransactionsIcon },
        { id: "shops", label: "Trusted Shops", shortLabel: "Trusted", icon: ShopsIcon },
        { id: "settings", label: "Settings", shortLabel: "Settings", icon: SettingsIcon },
    ];

    return (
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
    );
}
