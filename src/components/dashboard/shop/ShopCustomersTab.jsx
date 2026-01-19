"use client";

import { SearchIcon, PhoneIcon, ChatIcon } from "@/components/dashboard/shared";

export function ShopCustomersTab({ customers, searchQuery, setSearchQuery, handleMessageCustomer, getTrustColor }) {
    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Search & Filter */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <SearchIcon />
                    <input
                        type="text"
                        placeholder="Search customers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <button className="px-6 py-3 bg-surface border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                    Filter
                </button>
            </div>

            {/* Customers Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustomers.map((customer, index) => (
                    <div key={index} className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                                    {customer.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-semibold">{customer.name}</p>
                                    <p className="text-text-secondary text-sm flex items-center gap-1">
                                        <PhoneIcon />
                                        {customer.phone || "01XXXXXXXXX"}
                                    </p>
                                </div>
                            </div>
                            <span className={`text-sm font-medium ${getTrustColor(customer.trustScore)}`}>
                                {customer.trustScore}%
                            </span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Credit Limit</span>
                                <span className="font-medium">৳{customer.creditLimit.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Current Baki</span>
                                <span className={`font-medium ${customer.currentBaki > 0 ? "text-yellow-400" : "text-green-400"}`}>
                                    ৳{customer.currentBaki.toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Last Transaction</span>
                                <span>{customer.lastTransaction}</span>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                            <button className="flex-1 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-colors">
                                New Baki
                            </button>
                            <button 
                                onClick={() => handleMessageCustomer(customer)}
                                className="flex items-center justify-center gap-1 py-2 px-3 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors"
                            >
                                <ChatIcon />
                                <span className="hidden sm:inline">Message</span>
                            </button>
                            <button className="flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                                View Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
