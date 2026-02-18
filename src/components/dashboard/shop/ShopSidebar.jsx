"use client";

import {useState} from "react";
import Link from "next/link";
import {
    DashboardIcon,
    CustomersIcon,
    TransactionsIcon,
    BakiIcon,
    SettingsIcon,
    LogoutIcon,
    POSIcon,
    MessagesIcon,
    PlusIcon,
    ProductsIcon,
    ReportsIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function ShopSidebar({
    activeTab,
    setActiveTab,
    shop,
    getCategoryEmoji,
    setShowNewBakiModal,
}) {
    const [showLogout, setShowLogout] = useState(false);
    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "pos", label: "POS System", icon: POSIcon},
        {id: "customers", label: "Customers", icon: CustomersIcon},
        {id: "products", label: "Products", icon: ProductsIcon},
        {id: "transactions", label: "Transactions", icon: TransactionsIcon},
        {id: "baki", label: "Baki Management", icon: BakiIcon},
        {id: "reports", label: "Reports", icon: ReportsIcon},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    return (
        <aside className='fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50'>
            {/* Shop Logo & Name */}
            <div className='p-6 border-b border-white/10'>
                <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 rounded-xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl'>
                        {getCategoryEmoji(shop.category)}
                    </div>
                    <div>
                        <h2 className='font-bold text-lg'>{shop.shopName}</h2>
                        <p className='text-text-secondary text-sm capitalize'>
                            {shop.category}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className='flex-1 p-4 space-y-2'>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                            activeTab === tab.id
                                ? "bg-linear-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30"
                                : "text-text-secondary hover:bg-white/5 hover:text-text"
                        }`}
                    >
                        <tab.icon />
                        <span className='font-medium'>{tab.label}</span>
                    </button>
                ))}

                {/* Messages Link */}
                <Link
                    href='/dashboard/shop/chat'
                    className='w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-text-secondary hover:bg-white/5 hover:text-text'
                >
                    <MessagesIcon />
                    <span className='font-medium'>Messages</span>
                </Link>
            </nav>

            {/* Quick Actions */}
            <div className='p-4 border-t border-white/10'>
                <button
                    onClick={() => setShowNewBakiModal(true)}
                    className='w-full flex items-center justify-center gap-2 px-4 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity'
                >
                    <PlusIcon />
                    <span>New Baki</span>
                </button>
            </div>

            {/* Logout */}
            <div className='p-4 border-t border-white/10'>
                <button
                    onClick={() => setShowLogout(true)}
                    className='w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-200'
                >
                    <LogoutIcon />
                    <span className='font-medium'>Logout</span>
                </button>
            </div>

            <LogoutModal
                open={showLogout}
                onClose={() => setShowLogout(false)}
                userType='shop'
            />
        </aside>
    );
}
