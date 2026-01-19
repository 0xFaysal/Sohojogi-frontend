"use client";

export function UserTransactionsTab({ userTransactions, getStatusColor }) {
    return (
        <div className="space-y-6">
            <div className="dash-element flex items-center justify-between">
                <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-logo)" }}>
                    Transactions
                </h1>
                <select className="px-4 py-2 bg-surface border border-border rounded-xl text-sm">
                    <option>All Time</option>
                    <option>This Month</option>
                    <option>Last 7 Days</option>
                </select>
            </div>

            {/* Transaction List */}
            <div className="dash-element bg-surface rounded-2xl border border-border overflow-hidden">
                <div className="hidden md:grid grid-cols-5 gap-4 p-4 bg-surface-alt text-sm font-medium text-text-secondary">
                    <span>Shop</span>
                    <span>Amount</span>
                    <span>Type</span>
                    <span>Date</span>
                    <span>Status</span>
                </div>
                <div className="divide-y divide-border">
                    {userTransactions.map((txn) => (
                        <div key={txn.id} className="p-4 hover:bg-surface-alt transition-colors">
                            <div className="md:grid md:grid-cols-5 md:gap-4 md:items-center space-y-2 md:space-y-0">
                                <div>
                                    <p className="font-medium">{txn.shopName}</p>
                                    <p className="text-xs text-text-secondary md:hidden">
                                        {txn.date} • {txn.type}
                                    </p>
                                </div>
                                <p className="font-semibold">৳{txn.amount.toLocaleString()}</p>
                                <p className="hidden md:block capitalize">{txn.type}</p>
                                <p className="hidden md:block text-text-secondary">{txn.date}</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(txn.status)}`}>
                                    {txn.status}
                                </span>
                            </div>
                            {txn.installments && (
                                <div className="mt-3 p-3 bg-blue-500/10 rounded-xl">
                                    <div className="flex justify-between text-sm">
                                        <span>Installment Progress</span>
                                        <span>{txn.installments.paid}/{txn.installments.total} paid</span>
                                    </div>
                                    <div className="h-2 bg-surface rounded-full mt-2 overflow-hidden">
                                        <div 
                                            className="h-full bg-blue-500 rounded-full"
                                            style={{ width: `${(txn.installments.paid / txn.installments.total) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
