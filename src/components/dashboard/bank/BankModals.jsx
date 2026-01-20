"use client";

import { CloseIcon } from "@/components/dashboard/shared";

export function ApplicationDetailModal({ 
    selectedApplication, 
    setSelectedApplication, 
    getCreditScoreColor, 
    getTierColor 
}) {
    if (!selectedApplication) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-surface rounded-2xl p-6 w-full max-w-3xl border border-white/10 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Application Details</h3>
                    <button 
                        onClick={() => setSelectedApplication(null)}
                        className="text-text-secondary hover:text-text transition-colors"
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Applicant Info */}
                    <div className="p-4 bg-surface-light rounded-xl">
                        <h4 className="font-semibold mb-3">Applicant Information</h4>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-text-secondary">Name</p>
                                <p className="font-medium">{selectedApplication.userName}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Phone</p>
                                <p className="font-medium">{selectedApplication.userPhone}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Credit Score</p>
                                <p className={`font-bold text-lg ${getCreditScoreColor(selectedApplication.creditScore)}`}>
                                    {selectedApplication.creditScore}
                                </p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Credit Tier</p>
                                <p className={`font-bold text-lg ${getTierColor(selectedApplication.creditTier)}`}>
                                    Tier {selectedApplication.creditTier}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Loan Details */}
                    <div className="p-4 bg-surface-light rounded-xl">
                        <h4 className="font-semibold mb-3">Loan Details</h4>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-text-secondary">Scheme</p>
                                <p className="font-medium">{selectedApplication.schemeName}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Bank</p>
                                <p className="font-medium">{selectedApplication.bankName}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Requested Amount</p>
                                <p className="font-bold text-lg">৳{selectedApplication.requestedAmount.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Monthly EMI</p>
                                <p className="font-medium">৳{selectedApplication.monthlyEMI.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Tenure</p>
                                <p className="font-medium">{selectedApplication.tenure} months</p>
                            </div>
                            <div>
                                <p className="text-text-secondary">Applied Date</p>
                                <p className="font-medium">{selectedApplication.appliedDate}</p>
                            </div>
                            <div className="md:col-span-2">
                                <p className="text-text-secondary mb-2">Purpose</p>
                                <p className="font-medium">{selectedApplication.purpose}</p>
                            </div>
                        </div>
                    </div>

                    {/* Documents */}
                    <div className="p-4 bg-surface-light rounded-xl">
                        <h4 className="font-semibold mb-3">Submitted Documents</h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedApplication.documents.map((doc, idx) => (
                                <span key={idx} className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium">
                                    📄 {doc}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {selectedApplication.status === "pending" && (
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setSelectedApplication(null)}
                                className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors"
                            >
                                Close
                            </button>
                            <button className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                                Approve Application
                            </button>
                        </div>
                    )}
                    {selectedApplication.status !== "pending" && (
                        <button 
                            onClick={() => setSelectedApplication(null)}
                            className="w-full py-3 bg-blue-500/20 text-blue-400 rounded-xl font-medium hover:bg-blue-500/30 transition-colors"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export function LoanOfferModal({ 
    showModal, 
    selectedUserForOffer, 
    setShowLoanOfferModal, 
    setSelectedUserForOffer,
    handleSendLoanOffer,
    getCreditScoreColor,
    getTierColor
}) {
    if (!showModal || !selectedUserForOffer) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10">
                <h3 className="text-xl font-bold mb-4">Send Loan Offer</h3>
                <p className="text-text-secondary mb-4">
                    Send a personalized loan offer to <strong>{selectedUserForOffer.firstName} {selectedUserForOffer.lastName}</strong>
                </p>
                
                <div className="bg-surface-alt rounded-xl p-4 mb-4">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-text-secondary">Credit Score</span>
                        <span className={`font-bold ${getCreditScoreColor(selectedUserForOffer.creditScore)}`}>
                            {selectedUserForOffer.creditScore}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-text-secondary">Credit Tier</span>
                        <span className={`font-bold ${getTierColor(selectedUserForOffer.creditTier)}`}>
                            Tier {selectedUserForOffer.creditTier}
                        </span>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Loan Amount (৳)</label>
                        <input 
                            type="number" 
                            id="loanAmount"
                            defaultValue="50000"
                            className="w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Interest Rate (%)</label>
                            <input 
                                type="number" 
                                id="interestRate"
                                defaultValue="12"
                                className="w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Tenure (months)</label>
                            <input 
                                type="number" 
                                id="loanTenure"
                                defaultValue="12"
                                className="w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button 
                        onClick={() => {
                            setShowLoanOfferModal(false);
                            setSelectedUserForOffer(null);
                        }}
                        className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => {
                            const amount = parseInt(document.getElementById('loanAmount').value) || 50000;
                            const interestRate = parseInt(document.getElementById('interestRate').value) || 12;
                            const tenure = parseInt(document.getElementById('loanTenure').value) || 12;
                            handleSendLoanOffer(selectedUserForOffer, { amount, interestRate, tenure });
                        }}
                        className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        Send Offer
                    </button>
                </div>
            </div>
        </div>
    );
}
