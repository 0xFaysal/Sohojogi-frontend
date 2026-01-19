"use client";

export function AdminOverviewTab({ 
    totalUsers, 
    totalShops, 
    totalRevenue, 
    totalTransactions,
    totalPendingBaki,
    totalCollectedBaki,
    creditTiers,
    recentActivities,
    setActiveTab,
    getTierColor 
}) {
    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <span className="text-blue-400 text-lg">👥</span>
                        </div>
                        <span className="text-text-secondary text-sm">Total Users</span>
                    </div>
                    <p className="text-2xl font-bold">{totalUsers.toLocaleString()}</p>
                    <p className="text-green-400 text-sm mt-1">+12% this month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <span className="text-purple-400 text-lg">🏪</span>
                        </div>
                        <span className="text-text-secondary text-sm">Total Shops</span>
                    </div>
                    <p className="text-2xl font-bold">{totalShops.toLocaleString()}</p>
                    <p className="text-green-400 text-sm mt-1">+8% this month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <span className="text-green-400 text-lg">৳</span>
                        </div>
                        <span className="text-text-secondary text-sm">Total Revenue</span>
                    </div>
                    <p className="text-2xl font-bold">৳{(totalRevenue / 1000).toFixed(0)}K</p>
                    <p className="text-green-400 text-sm mt-1">+15% this month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <span className="text-yellow-400 text-lg">📊</span>
                        </div>
                        <span className="text-text-secondary text-sm">Transactions</span>
                    </div>
                    <p className="text-2xl font-bold">{totalTransactions.toLocaleString()}</p>
                    <p className="text-green-400 text-sm mt-1">+22% this month</p>
                </div>
            </div>

            {/* Second Row Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <h3 className="font-semibold mb-4">Baki Overview</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-text-secondary">Pending</span>
                            <span className="text-yellow-400 font-medium">৳{totalPendingBaki.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-text-secondary">Collected</span>
                            <span className="text-green-400 font-medium">৳{totalCollectedBaki.toLocaleString()}</span>
                        </div>
                        <div className="h-2 bg-surface-light rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                                style={{ width: `${(totalCollectedBaki / (totalCollectedBaki + totalPendingBaki)) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <h3 className="font-semibold mb-4">Verification Queue</h3>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-text-secondary">Pending Shops</span>
                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm">2</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-text-secondary">Pending Users</span>
                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm">1</span>
                        </div>
                        <button 
                            onClick={() => setActiveTab("verification")}
                            className="w-full mt-2 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors"
                        >
                            Review Now
                        </button>
                    </div>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10 col-span-2 lg:col-span-1">
                    <h3 className="font-semibold mb-4">Credit Tier Distribution</h3>
                    <div className="space-y-2">
                        {Object.entries(creditTiers).map(([tier, info]) => (
                            <div key={tier} className="flex items-center gap-3">
                                <span className={`font-bold ${getTierColor(tier)}`}>{tier}</span>
                                <div className="flex-1 h-2 bg-surface-light rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full ${tier === "A" ? "bg-green-500" : tier === "B" ? "bg-blue-500" : tier === "C" ? "bg-yellow-500" : tier === "D" ? "bg-orange-500" : "bg-red-500"}`}
                                        style={{ width: `${tier === "A" ? 35 : tier === "B" ? 40 : tier === "C" ? 15 : tier === "D" ? 7 : 3}%` }}
                                    />
                                </div>
                                <span className="text-text-secondary text-sm">{tier === "A" ? 35 : tier === "B" ? 40 : tier === "C" ? 15 : tier === "D" ? 7 : 3}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
                <div className="space-y-4">
                    {recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-center gap-4 p-3 bg-surface-light rounded-xl">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                activity.type === "user_joined" ? "bg-blue-500/20 text-blue-400" :
                                activity.type === "shop_verified" ? "bg-green-500/20 text-green-400" :
                                activity.type === "transaction" ? "bg-purple-500/20 text-purple-400" :
                                activity.type === "dispute" ? "bg-red-500/20 text-red-400" :
                                "bg-yellow-500/20 text-yellow-400"
                            }`}>
                                {activity.type === "user_joined" ? "👤" :
                                 activity.type === "shop_verified" ? "✓" :
                                 activity.type === "transaction" ? "৳" :
                                 activity.type === "dispute" ? "⚠" : "📊"}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium">{activity.message}</p>
                                <p className="text-text-secondary text-sm">{activity.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
