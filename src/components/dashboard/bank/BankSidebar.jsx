"use client";

import {useState} from "react";
import Link from "next/link";
import {
    DashboardIcon,
    ApplicationsIcon,
    ReportsIcon,
    SettingsIcon,
    LogoutIcon,
    MessagesIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

// Custom icons for new tabs
const LoanSchemesIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
);

const CampaignsIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
    </svg>
);

export function BankSidebar({activeTab, setActiveTab, agent}) {
    const [showLogout, setShowLogout] = useState(false);
    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "applications", label: "Applications", icon: ApplicationsIcon},
        {id: "loan-schemes", label: "Loan Schemes", icon: LoanSchemesIcon},
        {id: "campaigns", label: "Campaigns", icon: CampaignsIcon},
        {id: "reports", label: "Reports", icon: ReportsIcon},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    return (
        <aside className='fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50'>
            {/* Bank Logo & Agent Info */}
            <div className='p-6 border-b border-white/10'>
                <div className='flex items-center gap-3 mb-4'>
                    <div className='w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl'>
                        🏦
                    </div>
                    <div>
                        <h2 className='font-bold text-lg'>{agent.bankName}</h2>
                        <p className='text-text-secondary text-sm'>
                            {agent.branch}
                        </p>
                    </div>
                </div>
                <div className='p-3 bg-surface-light rounded-xl'>
                    <p className='font-medium text-sm'>{agent.name}</p>
                    <p className='text-text-secondary text-xs'>
                        {agent.designation}
                    </p>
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
                                ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30"
                                : "text-text-secondary hover:bg-white/5 hover:text-text"
                        }`}
                    >
                        <tab.icon />
                        <span className='font-medium'>{tab.label}</span>
                    </button>
                ))}

                {/* Messages Link */}
                <Link
                    href='/dashboard/bank/chat'
                    className='w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-text-secondary hover:bg-white/5 hover:text-text'
                >
                    <MessagesIcon />
                    <span className='font-medium'>Messages</span>
                </Link>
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
                userType='bank'
            />
        </aside>
    );
}
