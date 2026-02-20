"use client";

import {useState} from "react";
import {
    DashboardIcon,
    UsersIcon,
    ShopsIcon,
    TransactionsIcon,
    VerificationIcon,
    ReportsIcon,
    SettingsIcon,
    LogoutIcon,
    BankIcon,
    DisputesIcon,
    RevenueIcon,
    AuditIcon,
    CommunicationIcon,
    ContentIcon,
    LoansIcon,
    SupportIcon,
    CreditScoreIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function AdminSidebar({activeTab, setActiveTab}) {
    const [showLogout, setShowLogout] = useState(false);
    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "users", label: "Users", icon: UsersIcon},
        {id: "shops", label: "Shops", icon: ShopsIcon},
        {id: "bank", label: "Bank", icon: BankIcon},
        {id: "transactions", label: "Transactions", icon: TransactionsIcon},
        {id: "loans", label: "Loans", icon: LoansIcon},
        {id: "disputes", label: "Disputes", icon: DisputesIcon},
        {id: "revenue", label: "Revenue", icon: RevenueIcon},
        {id: "credit-score", label: "Credit Score", icon: CreditScoreIcon},
        {id: "support", label: "Support", icon: SupportIcon},
        {id: "verification", label: "Verification", icon: VerificationIcon},
        {id: "audit", label: "Audit & Security", icon: AuditIcon},
        {id: "communication", label: "Communication", icon: CommunicationIcon},
        {id: "content", label: "Content & App", icon: ContentIcon},
        {id: "reports", label: "Reports", icon: ReportsIcon},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    return (
        <aside className='fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50'>
            {/* Admin Logo */}
            <div className='p-6 border-b border-white/10'>
                <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-2xl'>
                        🛡️
                    </div>
                    <div>
                        <h2 className='font-bold text-lg'>Admin Panel</h2>
                        <p className='text-text-secondary text-sm'>Sohojogi</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className='flex-1 p-4 space-y-2 overflow-y-auto'>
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
                        <span className='font-medium'>{tab.label}</span>
                    </button>
                ))}
            </nav>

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
                userType='admin'
            />
        </aside>
    );
}
