"use client";

export function ShopTransactionsTab({ transactions, getStatusColor }) {
    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <button className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-xl text-sm font-medium">
                    All
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Pending
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Paid
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Overdue
                </button>
            </div>

            {/* Transactions Table */}
            <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                <th className="p-4 font-medium">Transaction ID</th>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Amount</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((txn) => (
                                <tr key={txn.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-mono text-sm text-text-secondary">#{txn.id.slice(-4)}</td>
                                    <td className="p-4">{txn.customerName}</td>
                                    <td className="p-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                    <td className="p-4 capitalize">{txn.type}</td>
                                    <td className="p-4 text-text-secondary">{txn.date}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status)}`}>
                                            {txn.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {txn.status === "pending" && (
                                            <button className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors">
                                                Mark Paid
                                            </button>
                                        )}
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
