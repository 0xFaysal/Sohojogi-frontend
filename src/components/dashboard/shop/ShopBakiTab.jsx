"use client";

import { PhoneIcon, CheckIcon } from "@/components/dashboard/shared";

export function ShopBakiTab({ shop, customers }) {
    const customersWithBaki = customers.filter(c => c.currentBaki > 0);

    return (
        <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <p className="text-text-secondary text-sm mb-1">Total Outstanding</p>
                    <p className="text-2xl font-bold text-yellow-400">৳{shop.pendingBaki.toLocaleString()}</p>
                </div>
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <p className="text-text-secondary text-sm mb-1">Due Today</p>
                    <p className="text-2xl font-bold text-red-400">৳4,500</p>
                </div>
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <p className="text-text-secondary text-sm mb-1">Due This Week</p>
                    <p className="text-2xl font-bold text-orange-400">৳12,800</p>
                </div>
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <p className="text-text-secondary text-sm mb-1">Collected Today</p>
                    <p className="text-2xl font-bold text-green-400">৳3,200</p>
                </div>
            </div>

            {/* Pending Baki List */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Pending Collections</h3>
                <div className="space-y-4">
                    {customersWithBaki.map((customer, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                    {customer.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-medium">{customer.name}</p>
                                    <p className="text-text-secondary text-sm">
                                        Last: {customer.lastTransaction}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-yellow-400 font-bold text-lg">
                                        ৳{customer.currentBaki.toLocaleString()}
                                    </p>
                                    <p className="text-text-secondary text-xs">pending</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors">
                                        <CheckIcon />
                                    </button>
                                    <button className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors">
                                        <PhoneIcon />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
