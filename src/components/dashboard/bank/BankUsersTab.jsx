"use client";

import { SearchIcon } from "@/components/dashboard/shared";

export function BankUsersTab({ 
    filteredUsers, 
    searchQuery, 
    setSearchQuery, 
    setSelectedUserForOffer, 
    setShowLoanOfferModal,
    getCreditScoreColor, 
    getTierColor 
}) {
    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                    <SearchIcon />
                </div>
            </div>

            {/* Users Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map((user) => (
                    <div key={user.id} className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                    {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-semibold">{user.firstName} {user.lastName}</p>
                                    <p className="text-text-secondary text-sm">{user.phone}</p>
                                </div>
                            </div>
                            {user.isVerified && (
                                <span className="text-green-400">✓</span>
                            )}
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Credit Score</span>
                                <span className={`font-bold text-lg ${getCreditScoreColor(user.creditScore)}`}>
                                    {user.creditScore}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Credit Tier</span>
                                <span className={`font-bold ${getTierColor(user.creditTier)}`}>
                                    Tier {user.creditTier}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Credit Limit</span>
                                <span className="font-medium">৳{user.creditLimit.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Available</span>
                                <span className="font-medium text-green-400">৳{user.availableCredit.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/10">
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-text-secondary">Payment History</span>
                                <span>{user.paymentHistory.onTime} on-time / {user.paymentHistory.late} late</span>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-4">
                            <button className="flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                                View Profile
                            </button>
                            <button 
                                onClick={() => {
                                    setSelectedUserForOffer(user);
                                    setShowLoanOfferModal(true);
                                }}
                                className="flex-1 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors"
                            >
                                Send Offer
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
