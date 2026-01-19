"use client";

import { CheckIcon, XIcon } from "@/components/dashboard/shared";

export function AdminVerificationTab({ pendingVerifications }) {
    return (
        <div className="space-y-6">
            <div className="flex gap-4 flex-wrap">
                <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-sm font-medium">
                    All ({pendingVerifications.length})
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Shops (2)
                </button>
                <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                    Users (1)
                </button>
            </div>

            <div className="space-y-4">
                {pendingVerifications.map((item) => (
                    <div key={item.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                                    item.type === "shop" ? "bg-purple-500/20" : "bg-blue-500/20"
                                }`}>
                                    {item.type === "shop" ? "🏪" : "👤"}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg">{item.name}</h3>
                                    <p className="text-text-secondary">
                                        {item.type === "shop" ? `Owner: ${item.owner}` : `Phone: ${item.phone}`}
                                    </p>
                                    <p className="text-text-secondary text-sm">Submitted: {item.date}</p>
                                </div>
                            </div>

                            <div className="flex flex-col lg:items-end gap-3">
                                <div className="flex flex-wrap gap-2">
                                    {item.documents.map((doc, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-surface-light rounded-lg text-sm">
                                            📄 {doc}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <button className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors">
                                        <CheckIcon />
                                        Approve
                                    </button>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors">
                                        <XIcon />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
