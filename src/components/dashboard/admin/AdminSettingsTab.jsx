"use client";

export function AdminSettingsTab() {
    return (
        <div className="space-y-6">
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Platform Settings</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Auto-verify users with valid NID</p>
                            <p className="text-text-secondary text-sm">Automatically approve users after NID verification</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Require trade license for shops</p>
                            <p className="text-text-secondary text-sm">Shops must upload trade license for verification</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Default credit period</p>
                            <p className="text-text-secondary text-sm">Standard days before payment is due</p>
                        </div>
                        <select className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none">
                            <option>7 days</option>
                            <option>14 days</option>
                            <option>30 days</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Maximum credit limit (Tier A)</p>
                            <p className="text-text-secondary text-sm">Maximum credit for top-tier users</p>
                        </div>
                        <input 
                            type="number" 
                            defaultValue={50000}
                            className="w-32 px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-right"
                        />
                    </div>
                </div>
            </div>

            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Admin Account</h3>
                <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-4xl">
                        🛡️
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg">Super Admin</h4>
                        <p className="text-text-secondary">admin@sohojogi.com</p>
                        <p className="text-text-secondary text-sm">Last login: Today at 10:30 AM</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                        Change Password
                    </button>
                    <button className="px-4 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                        Activity Log
                    </button>
                </div>
            </div>
        </div>
    );
}
