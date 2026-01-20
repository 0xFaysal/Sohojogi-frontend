"use client";

import { SearchIcon, EyeIcon, CheckIcon, XIcon } from "@/components/dashboard/shared";

export function BankApplicationsTab({ 
    filteredApplications, 
    searchQuery, 
    setSearchQuery, 
    setSelectedApplication,
    getStatusColor,
    getTierColor,
    getCreditScoreColor
}) {
    return (
        <div className="space-y-6">
            {/* Search & Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search applications..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <select className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none">
                    <option>All Status</option>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                </select>
            </div>

            {/* Applications List */}
            <div className="space-y-4">
                {filteredApplications.map((app) => (
                    <div key={app.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                                    {app.userName.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-semibold text-lg">{app.userName}</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                                            {app.status}
                                        </span>
                                    </div>
                                    <p className="text-text-secondary mb-3">{app.schemeName}</p>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <p className="text-text-secondary">Amount</p>
                                            <p className="font-medium">৳{app.requestedAmount.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary">Credit Score</p>
                                            <p className={`font-medium ${getCreditScoreColor(app.creditScore)}`}>
                                                {app.creditScore}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary">Tier</p>
                                            <p className={`font-bold ${getTierColor(app.creditTier)}`}>
                                                {app.creditTier}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-text-secondary">Tenure</p>
                                            <p className="font-medium">{app.tenure} months</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 p-3 bg-surface-light rounded-xl">
                                        <p className="text-text-secondary text-sm mb-1">Purpose</p>
                                        <p className="text-sm">{app.purpose}</p>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {app.documents.map((doc, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs">
                                                📄 {doc}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 min-w-[140px]">
                                <button 
                                    onClick={() => setSelectedApplication(app)}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors"
                                >
                                    <EyeIcon />
                                    View Details
                                </button>
                                {app.status === "pending" && (
                                    <>
                                        <button className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors">
                                            <CheckIcon />
                                            Approve
                                        </button>
                                        <button className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                            <XIcon />
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                        {app.remarks && (
                            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                                <p className="text-sm"><strong>Remarks:</strong> {app.remarks}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
