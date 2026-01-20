"use client";

import { 
    DashboardIcon, 
    ApplicationsIcon, 
    UsersIcon, 
    ReportsIcon, 
    MessagesIcon,
    BellIcon 
} from "@/components/dashboard/shared";

export function BankMobileHeader({ agent, pendingApplications }) {
    return (
        <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xl">
                    🏦
                </div>
                <span className="font-bold">{agent.bankName}</span>
            </div>
            <button className="relative">
                <BellIcon />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                    {pendingApplications}
                </span>
            </button>
        </header>
    );
}

export function BankMobileTabBar({ activeTab, setActiveTab, router }) {
    const tabs = [
        { id: "overview", label: "Overview", icon: DashboardIcon },
        { id: "applications", label: "Apps", icon: ApplicationsIcon },
        { id: "users", label: "Users", icon: UsersIcon },
        { id: "reports", label: "Reports", icon: ReportsIcon },
    ];

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50 overflow-x-auto">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                        activeTab === tab.id ? "text-blue-400" : "text-text-secondary"
                    }`}
                >
                    <tab.icon />
                    <span className="text-xs">{tab.label.slice(0, 8)}</span>
                </button>
            ))}
            {/* Messages Button */}
            <button
                onClick={() => router.push('/dashboard/bank/chat')}
                className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-blue-400"
            >
                <MessagesIcon />
                <span className="text-xs">Messages</span>
            </button>
        </div>
    );
}
