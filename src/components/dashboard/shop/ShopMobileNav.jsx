"use client";

import { 
    DashboardIcon, 
    POSIcon, 
    CustomersIcon,
    SettingsIcon,
    MessagesIcon,
    BellIcon 
} from "@/components/dashboard/shared";

export function ShopMobileHeader({ shop, getCategoryEmoji }) {
    return (
        <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
                    {getCategoryEmoji(shop.category)}
                </div>
                <span className="font-bold">{shop.shopName}</span>
            </div>
            <div className="flex items-center gap-4">
                <button className="relative">
                    <BellIcon />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                        3
                    </span>
                </button>
            </div>
        </header>
    );
}

export function ShopMobileTabBar({ activeTab, setActiveTab, router }) {
    const tabs = [
        { id: "overview", label: "Overview", icon: DashboardIcon },
        { id: "pos", label: "POS", icon: POSIcon },
        { id: "customers", label: "Customers", icon: CustomersIcon },
    ];

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50">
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
                    <span className="text-xs">{tab.label.split(" ")[0]}</span>
                </button>
            ))}
            {/* Messages Button */}
            <button
                onClick={() => router.push('/dashboard/shop/chat')}
                className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-purple-400"
            >
                <MessagesIcon />
                <span className="text-xs">Messages</span>
            </button>
            <button
                onClick={() => setActiveTab("settings")}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    activeTab === "settings"
                        ? "text-purple-400"
                        : "text-text-secondary"
                }`}
            >
                <SettingsIcon />
                <span className="text-xs">Settings</span>
            </button>
        </div>
    );
}
