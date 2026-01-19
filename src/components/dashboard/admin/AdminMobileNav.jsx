"use client";

import { 
    DashboardIcon, 
    UsersIcon, 
    ShopsIcon, 
    TransactionsIcon, 
    VerificationIcon, 
    BellIcon 
} from "@/components/dashboard/shared";

export function AdminMobileHeader() {
    return (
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
    );
}

export function AdminMobileTabBar({ activeTab, setActiveTab }) {
    const tabs = [
        { id: "overview", label: "Overview", icon: DashboardIcon },
        { id: "users", label: "Users", icon: UsersIcon },
        { id: "shops", label: "Shops", icon: ShopsIcon },
        { id: "transactions", label: "Trans", icon: TransactionsIcon },
        { id: "verification", label: "Verify", icon: VerificationIcon },
    ];

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50 overflow-x-auto">
            {tabs.map((tab) => (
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
    );
}
