"use client";

export function BankSettingsTab({ agent }) {
    return (
        <div className="space-y-6 max-w-2xl">
            {/* Profile Section */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Agent Profile</h3>
                <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl">
                        🏦
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg">{agent.name}</h4>
                        <p className="text-text-secondary">{agent.designation}</p>
                        <p className="text-text-secondary text-sm">{agent.email}</p>
                    </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Bank</label>
                        <input
                            type="text"
                            value={agent.bankName}
                            readOnly
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Branch</label>
                        <input
                            type="text"
                            value={agent.branch}
                            readOnly
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Email</label>
                        <input
                            type="email"
                            value={agent.email}
                            readOnly
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Phone</label>
                        <input
                            type="tel"
                            value={agent.phone}
                            readOnly
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl"
                        />
                    </div>
                </div>
            </div>

            {/* Security */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Security Settings</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Password</p>
                            <p className="text-text-secondary text-sm">Last changed 15 days ago</p>
                        </div>
                        <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30">
                            Change
                        </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Two-Factor Authentication</p>
                            <p className="text-text-secondary text-sm">Enhanced security for your account</p>
                        </div>
                        <button className="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium">
                            Enable
                        </button>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Notification Preferences</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">New Applications</p>
                            <p className="text-text-secondary text-sm">Get notified of new loan applications</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Document Updates</p>
                            <p className="text-text-secondary text-sm">Alerts when applicants upload documents</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
