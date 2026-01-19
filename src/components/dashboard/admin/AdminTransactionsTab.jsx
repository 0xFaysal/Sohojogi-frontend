"use client";

export function AdminTransactionsTab({ filteredTransactions, getStatusColor }) {
    const allTransactions = filteredTransactions.slice(0, 10);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
                <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-medium">
                    All
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Pending
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Completed
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Overdue
                </button>
            </div>

            <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                <th className="p-4 font-medium">ID</th>
                                <th className="p-4 font-medium">User</th>
                                <th className="p-4 font-medium">Shop</th>
                                <th className="p-4 font-medium">Amount</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allTransactions.map((txn) => (
                                <tr key={txn.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-mono text-sm text-text-secondary">#{txn.id.slice(-4)}</td>
                                    <td className="p-4">{txn.userName}</td>
                                    <td className="p-4">{txn.shopName}</td>
                                    <td className="p-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                    <td className="p-4 capitalize">{txn.type}</td>
                                    <td className="p-4 text-text-secondary">{txn.date}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status === "paid" ? "verified" : txn.status)}`}>
                                            {txn.status}
                                        </span>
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
