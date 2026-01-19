"use client";

export function ShopSettingsTab({ shop, getCategoryEmoji }) {
    return (
        <div className="space-y-6">
            {/* Shop Profile */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Shop Profile</h3>
                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="flex flex-col items-center">
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl mb-4">
                            {getCategoryEmoji(shop.category)}
                        </div>
                        <button className="text-purple-400 text-sm font-medium hover:underline">
                            Change Logo
                        </button>
                    </div>
                    <div className="flex-1 grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-text-secondary text-sm block mb-2">Shop Name</label>
                            <input
                                type="text"
                                defaultValue={shop.shopName}
                                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-text-secondary text-sm block mb-2">Owner Name</label>
                            <input
                                type="text"
                                defaultValue={shop.ownerName}
                                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-text-secondary text-sm block mb-2">Email</label>
                            <input
                                type="email"
                                defaultValue={shop.email}
                                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-text-secondary text-sm block mb-2">Phone</label>
                            <input
                                type="tel"
                                defaultValue={shop.phone}
                                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-text-secondary text-sm block mb-2">Address</label>
                            <input
                                type="text"
                                defaultValue={shop.address}
                                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>
                <div className="flex justify-end mt-6 pt-6 border-t border-white/10">
                    <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                        Save Changes
                    </button>
                </div>
            </div>

            {/* Business Details */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Business Details</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Trade License</label>
                        <input
                            type="text"
                            defaultValue={shop.tradeLicense}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            readOnly
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">TIN Number</label>
                        <input
                            type="text"
                            defaultValue={shop.tinNumber}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            readOnly
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">NID Number</label>
                        <input
                            type="text"
                            defaultValue={shop.nid}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            readOnly
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Category</label>
                        <input
                            type="text"
                            defaultValue={shop.category}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none capitalize"
                            readOnly
                        />
                    </div>
                </div>
            </div>

            {/* Credit Settings */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Credit Settings</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Auto-approve new customers</p>
                            <p className="text-text-secondary text-sm">Automatically approve credit for verified customers</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Payment reminders</p>
                            <p className="text-text-secondary text-sm">Send automatic reminders before due date</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Default credit period</p>
                            <p className="text-text-secondary text-sm">Standard days before payment is due</p>
                        </div>
                        <select className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none">
                            <option>7 days</option>
                            <option>14 days</option>
                            <option>30 days</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
}
