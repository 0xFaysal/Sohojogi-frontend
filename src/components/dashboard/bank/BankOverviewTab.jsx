"use client";

export function BankOverviewTab({ 
    pendingApplications, 
    approvedApplications, 
    rejectedApplications, 
    totalApplications,
    agent,
    myApplications,
    getStatusColor
}) {
    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <span className="text-yellow-400 text-lg">⏳</span>
                        </div>
                        <span className="text-text-secondary text-sm">Pending</span>
                    </div>
                    <p className="text-2xl font-bold">{pendingApplications}</p>
                    <p className="text-yellow-400 text-sm mt-1">Awaiting review</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <span className="text-green-400 text-lg">✓</span>
                        </div>
                        <span className="text-text-secondary text-sm">Approved</span>
                    </div>
                    <p className="text-2xl font-bold">{approvedApplications}</p>
                    <p className="text-green-400 text-sm mt-1">This month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <span className="text-red-400 text-lg">✗</span>
                        </div>
                        <span className="text-text-secondary text-sm">Rejected</span>
                    </div>
                    <p className="text-2xl font-bold">{rejectedApplications}</p>
                    <p className="text-red-400 text-sm mt-1">This month</p>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <span className="text-blue-400 text-lg">📊</span>
                        </div>
                        <span className="text-text-secondary text-sm">Total</span>
                    </div>
                    <p className="text-2xl font-bold">{totalApplications}</p>
                    <p className="text-blue-400 text-sm mt-1">Assigned to you</p>
                </div>
            </div>

            {/* Performance Stats */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Monthly Performance */}
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <h3 className="font-semibold text-lg mb-6">Monthly Performance</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-text-secondary">Approval Rate</span>
                                <span className="font-medium">
                                    {Math.round((approvedApplications / agent.processedThisMonth) * 100)}%
                                </span>
                            </div>
                            <div className="h-3 bg-surface-light rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                                    style={{ width: `${(approvedApplications / agent.processedThisMonth) * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 pt-4">
                            <div className="text-center p-3 bg-green-500/10 rounded-xl">
                                <p className="text-xl font-bold text-green-400">{approvedApplications}</p>
                                <p className="text-xs text-text-secondary">Approved</p>
                            </div>
                            <div className="text-center p-3 bg-red-500/10 rounded-xl">
                                <p className="text-xl font-bold text-red-400">{rejectedApplications}</p>
                                <p className="text-xs text-text-secondary">Rejected</p>
                            </div>
                            <div className="text-center p-3 bg-blue-500/10 rounded-xl">
                                <p className="text-xl font-bold text-blue-400">{agent.processedThisMonth}</p>
                                <p className="text-xs text-text-secondary">Processed</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <h3 className="font-semibold text-lg mb-6">Recent Applications</h3>
                    <div className="space-y-4">
                        {myApplications.slice(0, 4).map((app) => (
                            <div key={app.id} className="flex items-center gap-4 p-3 bg-surface-light rounded-xl">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                    {app.userName.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{app.userName}</p>
                                    <p className="text-text-secondary text-sm truncate">{app.schemeName}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">৳{(app.requestedAmount / 1000).toFixed(0)}K</p>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                                        {app.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
