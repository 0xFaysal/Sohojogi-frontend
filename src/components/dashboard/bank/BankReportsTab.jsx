"use client";

export function BankReportsTab() {
    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">
                            📈
                        </div>
                        <div>
                            <h3 className="font-semibold">Performance Report</h3>
                            <p className="text-text-secondary text-sm">Monthly stats</p>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors">
                        Generate Report
                    </button>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-2xl">
                            💰
                        </div>
                        <div>
                            <h3 className="font-semibold">Disbursement Report</h3>
                            <p className="text-text-secondary text-sm">Loan amounts</p>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors">
                        Generate Report
                    </button>
                </div>

                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-2xl">
                            📊
                        </div>
                        <div>
                            <h3 className="font-semibold">Risk Analysis</h3>
                            <p className="text-text-secondary text-sm">Credit risk metrics</p>
                        </div>
                    </div>
                    <button className="w-full py-2 bg-yellow-500/20 text-yellow-400 rounded-xl text-sm font-medium hover:bg-yellow-500/30 transition-colors">
                        Generate Report
                    </button>
                </div>
            </div>
        </div>
    );
}
