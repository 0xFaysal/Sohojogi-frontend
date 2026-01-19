"use client";

import { SearchIcon } from "@/components/dashboard/shared";

export function AdminShopsTab({ filteredShops, searchQuery, setSearchQuery, getStatusColor }) {
    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="flex gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search shops..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <select className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                    <option>All Categories</option>
                    <option>Grocery</option>
                    <option>Pharmacy</option>
                    <option>Electronics</option>
                    <option>Clothing</option>
                </select>
            </div>

            {/* Shops Grid */}
            <div className="grid md:grid-cols-2 gap-4">
                {filteredShops.map((shop) => (
                    <div key={shop.id} className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                                    {shop.category === "grocery" ? "🛒" : shop.category === "pharmacy" ? "💊" : shop.category === "electronics" ? "📱" : "👕"}
                                </div>
                                <div>
                                    <h3 className="font-semibold">{shop.shopName}</h3>
                                    <p className="text-text-secondary text-sm">{shop.ownerName}</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(shop.isVerified ? "verified" : "pending")}`}>
                                {shop.isVerified ? "Verified" : "Pending"}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <p className="text-text-secondary text-sm">Monthly Revenue</p>
                                <p className="font-medium">৳{shop.monthlyRevenue.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary text-sm">Pending Baki</p>
                                <p className="font-medium text-yellow-400">৳{shop.pendingBaki.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary text-sm">Customers</p>
                                <p className="font-medium">{shop.totalCustomers}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary text-sm">Rating</p>
                                <p className="font-medium">⭐ {shop.rating}</p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button className="flex-1 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                                View Details
                            </button>
                            <button className="flex-1 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                Suspend
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
