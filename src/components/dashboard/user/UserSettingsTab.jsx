"use client";

export function UserSettingsTab({ user }) {
    return (
        <div className="space-y-6 max-w-2xl">
            <div className="dash-element">
                <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                    Settings
                </h1>
                <p className="text-text-secondary">
                    Manage your account settings and preferences.
                </p>
            </div>

            {/* Profile Section */}
            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                <h3 className="font-semibold mb-4">Profile Information</h3>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <button className="px-4 py-2 bg-surface-alt border border-border rounded-xl text-sm hover:border-purple-500/50 transition-all">
                            Change Photo
                        </button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">First Name</label>
                            <input 
                                type="text" 
                                value={user.firstName}
                                readOnly
                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Last Name</label>
                            <input 
                                type="text" 
                                value={user.lastName}
                                readOnly
                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Email</label>
                            <input 
                                type="email" 
                                value={user.email}
                                readOnly
                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Phone</label>
                            <input 
                                type="text" 
                                value={user.phone}
                                readOnly
                                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl"
                            />
                        </div>
                    </div>
                    <button className="px-6 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium">
                        Edit Profile
                    </button>
                </div>
            </div>

            {/* Security */}
            <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                <h3 className="font-semibold mb-4">Security</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-alt rounded-xl">
                        <div>
                            <p className="font-medium">Password</p>
                            <p className="text-sm text-text-secondary">Last changed 30 days ago</p>
                        </div>
                        <button className="px-4 py-2 border border-border rounded-xl text-sm hover:border-purple-500/50 transition-all">
                            Change
                        </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-alt rounded-xl">
                        <div>
                            <p className="font-medium">Two-Factor Authentication</p>
                            <p className="text-sm text-text-secondary">Add extra security to your account</p>
                        </div>
                        <button className="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium">
                            Enable
                        </button>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="dash-element p-6 bg-surface rounded-2xl border border-red-500/30">
                <h3 className="font-semibold text-red-400 mb-4">Danger Zone</h3>
                <p className="text-sm text-text-secondary mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="px-4 py-2 border border-red-500/50 text-red-400 rounded-xl text-sm hover:bg-red-500/10 transition-all">
                    Delete Account
                </button>
            </div>
        </div>
    );
}
