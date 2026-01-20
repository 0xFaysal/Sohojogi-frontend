"use client";

import { SearchIcon } from "@/components/dashboard/shared";

export function AdminUsersTab({ filteredUsers, searchQuery, setSearchQuery, getTierColor, getStatusColor }) {
    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="flex gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <select className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                    <option>All Tiers</option>
                    <option>Tier A</option>
                    <option>Tier B</option>
                    <option>Tier C</option>
                    <option>Tier D</option>
                    <option>Tier F</option>
                </select>
            </div>

            {/* Users Table */}
            <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                <th className="p-4 font-medium">User</th>
                                <th className="p-4 font-medium">Email</th>
                                <th className="p-4 font-medium">Phone</th>
                                <th className="p-4 font-medium">Credit Score</th>
                                <th className="p-4 font-medium">Tier</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                                {user.firstName.charAt(0)}
                                            </div>
                                            <span className="font-medium">{user.firstName} {user.lastName}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-text-secondary">{user.email}</td>
                                    <td className="p-4 text-text-secondary">{user.phone}</td>
                                    <td className="p-4 font-medium">{user.creditScore}</td>
                                    <td className="p-4">
                                        <span className={`font-bold ${getTierColor(user.creditTier)}`}>
                                            {user.creditTier}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.isVerified ? "verified" : "pending")}`}>
                                            {user.isVerified ? "Verified" : "Pending"}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30">
                                                View
                                            </button>
                                            <button className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30">
                                                Suspend
                                            </button>
                                        </div>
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
