"use client";

export function ShopOverviewTab({ shop, customers, transactions, setActiveTab, getTrustColor, getStatusColor }) {
    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <span className="text-green-400 text-lg">৳</span>
                        </div>
                        <span className="text-text-secondary text-sm">Monthly Revenue</span>
                    </div>
                    <p className="text-2xl font-bold">৳{shop.monthlyRevenue.toLocaleString()}</p>
                    <p className="text-green-400 text-sm mt-1">+12% from last month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <span className="text-yellow-400 text-lg">⏳</span>
                        </div>
                        <span className="text-text-secondary text-sm">Pending Baki</span>
                    </div>
                    <p className="text-2xl font-bold">৳{shop.pendingBaki.toLocaleString()}</p>
                    <p className="text-yellow-400 text-sm mt-1">From {shop.activeCustomers} customers</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <span className="text-blue-400 text-lg">👥</span>
                        </div>
                        <span className="text-text-secondary text-sm">Total Customers</span>
                    </div>
                    <p className="text-2xl font-bold">{shop.totalCustomers}</p>
                    <p className="text-blue-400 text-sm mt-1">{shop.activeCustomers} active</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <span className="text-purple-400 text-lg">⭐</span>
                        </div>
                        <span className="text-text-secondary text-sm">Shop Rating</span>
                    </div>
                    <p className="text-2xl font-bold">{shop.rating}/5.0</p>
                    <p className="text-purple-400 text-sm mt-1">{shop.totalTransactions} reviews</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Baki Overview */}
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <h3 className="font-semibold text-lg mb-6">Baki Overview</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-text-secondary">Collected</span>
                                <span className="font-medium">৳{shop.collectedBaki.toLocaleString()}</span>
                            </div>
                            <div className="h-3 bg-surface-light rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                                    style={{ width: `${(shop.collectedBaki / (shop.collectedBaki + shop.pendingBaki)) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-text-secondary">Pending</span>
                                <span className="font-medium">৳{shop.pendingBaki.toLocaleString()}</span>
                            </div>
                            <div className="h-3 bg-surface-light rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                                    style={{ width: `${(shop.pendingBaki / (shop.collectedBaki + shop.pendingBaki)) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="pt-4 border-t border-white/10">
                            <div className="flex justify-between">
                                <span className="text-text-secondary">Collection Rate</span>
                                <span className="text-green-400 font-bold">
                                    {((shop.collectedBaki / (shop.collectedBaki + shop.pendingBaki)) * 100).toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Customers */}
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-semibold text-lg">Recent Customers</h3>
                        <button 
                            onClick={() => setActiveTab("customers")}
                            className="text-purple-400 text-sm hover:underline"
                        >
                            View All
                        </button>
                    </div>
                    <div className="space-y-4">
                        {customers.slice(0, 4).map((customer, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-surface-light rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                        {customer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{customer.name}</p>
                                        <p className="text-text-secondary text-sm">
                                            Trust: <span className={getTrustColor(customer.trustScore)}>{customer.trustScore}%</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={customer.currentBaki > 0 ? "text-yellow-400 font-medium" : "text-green-400 font-medium"}>
                                        ৳{customer.currentBaki.toLocaleString()}
                                    </p>
                                    <p className="text-text-secondary text-xs">current baki</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-lg">Recent Transactions</h3>
                    <button 
                        onClick={() => setActiveTab("transactions")}
                        className="text-purple-400 text-sm hover:underline"
                    >
                        View All
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                <th className="pb-3 font-medium">Customer</th>
                                <th className="pb-3 font-medium">Amount</th>
                                <th className="pb-3 font-medium">Date</th>
                                <th className="pb-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.slice(0, 5).map((txn) => (
                                <tr key={txn.id} className="border-b border-white/5">
                                    <td className="py-4">{txn.customerName}</td>
                                    <td className="py-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                    <td className="py-4 text-text-secondary">{txn.date}</td>
                                    <td className="py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status)}`}>
                                            {txn.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
