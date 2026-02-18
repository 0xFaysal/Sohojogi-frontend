"use client";

import {useState} from "react";
import Link from "next/link";
import {
    DashboardIcon,
    ApplicationsIcon,
    UsersIcon,
    ReportsIcon,
    SettingsIcon,
    LogoutIcon,
    MessagesIcon,
} from "@/components/dashboard/shared";
import {LogoutModal} from "@/components/dashboard/shared";

export function BankSidebar({activeTab, setActiveTab, agent}) {
    const [showLogout, setShowLogout] = useState(false);
    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "applications", label: "Applications", icon: ApplicationsIcon},
        {id: "users", label: "User Lookup", icon: UsersIcon},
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
