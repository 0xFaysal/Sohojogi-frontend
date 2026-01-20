"use client";

export function UserOverviewTab({ user, getCreditScoreColor }) {
    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="dash-element">
                <h1 className="text-2xl lg:text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                    Welcome back, {user.firstName}! 👋
                </h1>
                <p className="text-text-secondary">
                    Here&apos;s your financial overview for today.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Credit Score */}
                <div className="dash-element col-span-2 lg:col-span-1 p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Credit Score</span>
                        <span className="text-2xl">📊</span>
                    </div>
                    <p className={`text-3xl font-bold ${getCreditScoreColor(user.creditScore)}`}>
                        {user.creditScore}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">Tier {user.creditTier} - Good</p>
                </div>

                {/* Available Credit */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Available</span>
                        <span className="text-2xl">💰</span>
                    </div>
                    <p className="text-2xl font-bold text-green-400">
                        ৳{user.availableCredit.toLocaleString()}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">of ৳{user.creditLimit.toLocaleString()}</p>
                </div>

                {/* Pending Baki */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Pending</span>
                        <span className="text-2xl">⏳</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-400">
                        ৳{user.totalBaki.toLocaleString()}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">Due this week</p>
                </div>

                {/* Total Paid */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Total Paid</span>
                        <span className="text-2xl">✅</span>
                    </div>
                    <p className="text-2xl font-bold">
                        ৳{user.totalPaid.toLocaleString()}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">This month</p>
                </div>
            </div>

            {/* Credit Usage Bar */}
            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Credit Usage</h3>
                    <span className="text-sm text-text-secondary">
                        {Math.round((user.usedCredit / user.creditLimit) * 100)}% used
                    </span>
                </div>
                <div className="h-4 bg-surface-alt rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-linear-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                        style={{ width: `${(user.usedCredit / user.creditLimit) * 100}%` }}
                    />
                </div>
                <div className="flex justify-between mt-2 text-sm text-text-secondary">
                    <span>৳{user.usedCredit.toLocaleString()} used</span>
                    <span>৳{user.availableCredit.toLocaleString()} available</span>
                </div>
            </div>

            {/* Payment History & Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Payment History */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <h3 className="font-semibold mb-4">Payment History</h3>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 text-center p-4 bg-green-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-green-400">{user.paymentHistory.onTime}</p>
                            <p className="text-xs text-text-secondary">On Time</p>
                        </div>
                        <div className="flex-1 text-center p-4 bg-yellow-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-yellow-400">{user.paymentHistory.late}</p>
                            <p className="text-xs text-text-secondary">Late</p>
                        </div>
                        <div className="flex-1 text-center p-4 bg-red-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-red-400">{user.paymentHistory.missed}</p>
                            <p className="text-xs text-text-secondary">Missed</p>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <h3 className="font-semibold mb-4">Notifications</h3>
                    <div className="space-y-3">
                        {user.notifications.map((notif) => (
                            <div 
                                key={notif.id}
                                className={`p-3 rounded-xl ${notif.read ? 'bg-surface-alt' : 'bg-purple-500/10 border border-purple-500/30'}`}
                            >
                                <p className="text-sm">{notif.message}</p>
                                <p className="text-xs text-text-secondary mt-1">{notif.date}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
