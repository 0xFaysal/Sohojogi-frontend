"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { SearchIcon, EyeIcon, CheckIcon, XIcon } from "@/components/dashboard/shared";

// Image viewer modal component
const ImageModal = ({ isOpen, onClose, imageUrl, title }) => {
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="relative max-w-4xl max-h-[90vh] bg-surface rounded-2xl p-4" onClick={e => e.stopPropagation()}>
                <button 
                    onClick={onClose}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600"
                >
                    ✕
                </button>
                <h3 className="font-semibold mb-4">{title}</h3>
                <img 
                    src={imageUrl} 
                    alt={title}
                    className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
            </div>
        </div>
    );
};

// Application Details Drawer Component
const ApplicationDetailsDrawer = ({ application, onClose, onApprove, onReject, onRequestDocs }) => {
    const [activeTab, setActiveTab] = useState("overview");
    const [userDetails, setUserDetails] = useState(null);
    const [shopDetails, setShopDetails] = useState(null);
    const [transactionHistory, setTransactionHistory] = useState([]);
    const [creditHistory, setCreditHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imageModal, setImageModal] = useState({ isOpen: false, url: "", title: "" });
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejectForm, setShowRejectForm] = useState(false);

    useEffect(() => {
        if (application) {
            fetchApplicationDetails();
        }
    }, [application?.id]);

    const fetchApplicationDetails = async () => {
        try {
            setLoading(true);
            const [userRes, shopRes, transRes, creditRes] = await Promise.all([
                api.get(`/bank/applications/${application.id}/user`),
                application.shop_id ? api.get(`/bank/applications/${application.id}/shop`) : Promise.resolve(null),
                api.get(`/bank/applications/${application.id}/transactions`),
                api.get(`/bank/applications/${application.id}/credit-history`)
            ]);

            setUserDetails(userRes.data?.data?.user || null);
            setShopDetails(shopRes?.data?.data?.shop || null);
            setTransactionHistory(transRes.data?.data?.transactions || []);
            setCreditHistory(creditRes.data?.data || null);
        } catch (err) {
            console.error("Error fetching application details:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        try {
            setActionLoading(true);
            await api.post(`/bank/applications/${application.id}/approve`);
            onApprove(application.id);
            onClose();
        } catch (err) {
            console.error("Error approving application:", err);
            alert("Failed to approve application");
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            alert("Please provide a reason for rejection");
            return;
        }
        try {
            setActionLoading(true);
            await api.post(`/bank/applications/${application.id}/reject`, { reason: rejectionReason });
            onReject(application.id);
            onClose();
        } catch (err) {
            console.error("Error rejecting application:", err);
            alert("Failed to reject application");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRequestDocuments = async () => {
        try {
            setActionLoading(true);
            await api.post(`/bank/applications/${application.id}/request-documents`, { 
                documents: ["Additional ID Proof", "Income Statement"] 
            });
            onRequestDocs(application.id);
            alert("Document request sent successfully");
        } catch (err) {
            console.error("Error requesting documents:", err);
            alert("Failed to send document request");
        } finally {
            setActionLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        const num = parseFloat(amount || 0);
        return `৳${num.toLocaleString()}`;
    };

    const getStatusColor = (status) => {
        const colors = {
            PENDING: "bg-yellow-500/20 text-yellow-400",
            APPROVED: "bg-green-500/20 text-green-400",
            REJECTED: "bg-red-500/20 text-red-400",
            UNDER_REVIEW: "bg-blue-500/20 text-blue-400",
            DOCUMENTS_REQUESTED: "bg-orange-500/20 text-orange-400",
        };
        return colors[status] || "bg-gray-500/20 text-gray-400";
    };

    if (!application) return null;

    const tabs = [
        { id: "overview", label: "Overview" },
        { id: "user", label: "User Details" },
        { id: "shop", label: "Shop Details" },
        { id: "transactions", label: "Transactions" },
        { id: "credit", label: "Credit History" },
    ];

    return (
        <div className="fixed inset-0 bg-black/50 z-40 flex justify-end">
            <div className="w-full max-w-3xl bg-background h-full overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-surface border-b border-white/10 p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold">Application Details</h2>
                        <p className="text-text-secondary text-sm">ID: #{application.id}</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-surface-light flex items-center justify-center hover:bg-white/10"
                    >
                        ✕
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-white/10 px-6">
                    <div className="flex gap-4 overflow-x-auto">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-4 px-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
                                    activeTab === tab.id 
                                        ? "border-blue-500 text-blue-400" 
                                        : "border-transparent text-text-secondary hover:text-text"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <>
                            {/* Overview Tab */}
                            {activeTab === "overview" && (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 p-4 bg-surface rounded-xl border border-white/10">
                                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold">
                                            {application.user_name?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg">{application.user_name}</h3>
                                            <p className="text-text-secondary">{application.product_name || 'Standard Loan'}</p>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                                                {application.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Requested Amount</p>
                                            <p className="text-xl font-bold text-green-400">{formatCurrency(application.requested_amount)}</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Tenure</p>
                                            <p className="text-xl font-bold">{application.tenure_months} months</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Interest Rate</p>
                                            <p className="text-xl font-bold">{application.interest_rate || 12}%</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Applied On</p>
                                            <p className="text-xl font-bold">{new Date(application.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    {application.purpose && (
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm mb-2">Purpose</p>
                                            <p>{application.purpose}</p>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {application.status === "PENDING" && (
                                        <div className="flex gap-3 pt-4">
                                            <button
                                                onClick={handleApprove}
                                                disabled={actionLoading}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 disabled:opacity-50"
                                            >
                                                <CheckIcon /> Approve
                                            </button>
                                            <button
                                                onClick={() => setShowRejectForm(true)}
                                                disabled={actionLoading}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 disabled:opacity-50"
                                            >
                                                <XIcon /> Reject
                                            </button>
                                            <button
                                                onClick={handleRequestDocuments}
                                                disabled={actionLoading}
                                                className="flex items-center justify-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50"
                                            >
                                                📄
                                            </button>
                                        </div>
                                    )}

                                    {showRejectForm && (
                                        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                                            <label className="block text-sm font-medium mb-2">Rejection Reason</label>
                                            <textarea
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                className="w-full p-3 bg-surface border border-white/10 rounded-xl resize-none"
                                                rows={3}
                                                placeholder="Enter reason for rejection..."
                                            />
                                            <div className="flex gap-2 mt-3">
                                                <button
                                                    onClick={handleReject}
                                                    disabled={actionLoading}
                                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
                                                >
                                                    Confirm Rejection
                                                </button>
                                                <button
                                                    onClick={() => setShowRejectForm(false)}
                                                    className="px-4 py-2 bg-surface-light rounded-lg hover:bg-white/10"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* User Details Tab */}
                            {activeTab === "user" && userDetails && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Full Name</p>
                                            <p className="font-medium">{userDetails.name}</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Phone</p>
                                            <p className="font-medium">{userDetails.phone}</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Email</p>
                                            <p className="font-medium">{userDetails.email || 'Not provided'}</p>
                                        </div>
                                        <div className="p-4 bg-surface rounded-xl border border-white/10">
                                            <p className="text-text-secondary text-sm">Credit Score</p>
                                            <p className="font-medium text-lg">{userDetails.credit_score || 'N/A'}</p>
                                        </div>
                                    </div>

                                    {/* NID Documents */}
                                    <div className="p-4 bg-surface rounded-xl border border-white/10">
                                        <h4 className="font-semibold mb-4">NID Documents</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            {userDetails.documents?.filter(d => d.document_type === 'NID_FRONT' || d.document_type === 'NID_BACK').map((doc, idx) => (
                                                <div
                                                    key={idx}
                                                    className="relative cursor-pointer group"
                                                    onClick={() => setImageModal({ 
                                                        isOpen: true, 
                                                        url: doc.document_url, 
                                                        title: doc.document_type === 'NID_FRONT' ? 'NID Front' : 'NID Back' 
                                                    })}
                                                >
                                                    <div className="aspect-video bg-surface-light rounded-lg overflow-hidden">
                                                        <img 
                                                            src={doc.document_url} 
                                                            alt={doc.document_type}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                        />
                                                    </div>
                                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
                                                        <span className="text-white text-sm">Click to view</span>
                                                    </div>
                                                    <p className="text-sm text-text-secondary mt-2 text-center">
                                                        {doc.document_type === 'NID_FRONT' ? 'NID Front' : 'NID Back'}
                                                    </p>
                                                </div>
                                            ))}
                                            {(!userDetails.documents || userDetails.documents.filter(d => d.document_type === 'NID_FRONT' || d.document_type === 'NID_BACK').length === 0) && (
                                                <p className="text-text-secondary col-span-2 text-center py-8">No NID documents uploaded</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Shop Details Tab */}
                            {activeTab === "shop" && (
                                <div className="space-y-6">
                                    {shopDetails ? (
                                        <>
                                            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                                                <p className="text-sm text-blue-400 mb-1">Note</p>
                                                <p className="text-sm">The bank will pay this shop on behalf of the user. The user will repay the bank with EMIs.</p>
                                            </div>
                                            
                                            <div className="flex items-center gap-4 p-4 bg-surface rounded-xl border border-white/10">
                                                {shopDetails.shop_image && (
                                                    <img 
                                                        src={shopDetails.shop_image} 
                                                        alt={shopDetails.shop_name}
                                                        className="w-16 h-16 rounded-xl object-cover"
                                                    />
                                                )}
                                                <div>
                                                    <h3 className="font-semibold text-lg">{shopDetails.shop_name}</h3>
                                                    <p className="text-text-secondary">{shopDetails.business_type}</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Owner Name</p>
                                                    <p className="font-medium">{shopDetails.owner_name}</p>
                                                </div>
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Phone</p>
                                                    <p className="font-medium">{shopDetails.phone}</p>
                                                </div>
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Address</p>
                                                    <p className="font-medium">{shopDetails.address || 'Not provided'}</p>
                                                </div>
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Status</p>
                                                    <p className={`font-medium ${shopDetails.status === 'APPROVED' ? 'text-green-400' : 'text-yellow-400'}`}>
                                                        {shopDetails.status}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                <h4 className="font-semibold mb-4">Shop Statistics</h4>
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div className="text-center p-3 bg-surface-light rounded-lg">
                                                        <p className="text-xl font-bold">{shopDetails.total_customers || 0}</p>
                                                        <p className="text-xs text-text-secondary">Customers</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-surface-light rounded-lg">
                                                        <p className="text-xl font-bold">{shopDetails.total_transactions || 0}</p>
                                                        <p className="text-xs text-text-secondary">Transactions</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-surface-light rounded-lg">
                                                        <p className="text-xl font-bold">{shopDetails.avg_rating?.toFixed(1) || 'N/A'}</p>
                                                        <p className="text-xs text-text-secondary">Rating</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center py-12 text-text-secondary">
                                            <p>No shop associated with this application</p>
                                            <p className="text-sm mt-2">This is a direct loan application</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Transactions Tab */}
                            {activeTab === "transactions" && (
                                <div className="space-y-4">
                                    <h4 className="font-semibold">User Transaction History</h4>
                                    {transactionHistory.length > 0 ? (
                                        <div className="space-y-3">
                                            {transactionHistory.map((tx, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-4 bg-surface rounded-xl border border-white/10">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                                            tx.type === 'PAYMENT' ? 'bg-green-500/20' : 'bg-red-500/20'
                                                        }`}>
                                                            {tx.type === 'PAYMENT' ? '↓' : '↑'}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{tx.description || tx.type}</p>
                                                            <p className="text-text-secondary text-sm">{new Date(tx.created_at).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>
                                                    <p className={`font-medium ${tx.type === 'PAYMENT' ? 'text-green-400' : 'text-red-400'}`}>
                                                        {tx.type === 'PAYMENT' ? '+' : '-'}{formatCurrency(tx.amount)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-center text-text-secondary py-8">No transaction history available</p>
                                    )}
                                </div>
                            )}

                            {/* Credit History Tab */}
                            {activeTab === "credit" && (
                                <div className="space-y-6">
                                    {creditHistory ? (
                                        <>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Current Score</p>
                                                    <p className="text-3xl font-bold text-blue-400">{creditHistory.current_score || 'N/A'}</p>
                                                </div>
                                                <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                    <p className="text-text-secondary text-sm">Credit Tier</p>
                                                    <p className="text-xl font-bold">{creditHistory.credit_tier || 'N/A'}</p>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                <h4 className="font-semibold mb-4">Loan History</h4>
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div className="text-center p-3 bg-green-500/10 rounded-lg">
                                                        <p className="text-xl font-bold text-green-400">{creditHistory.total_loans || 0}</p>
                                                        <p className="text-xs text-text-secondary">Total Loans</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-blue-500/10 rounded-lg">
                                                        <p className="text-xl font-bold text-blue-400">{creditHistory.active_loans || 0}</p>
                                                        <p className="text-xs text-text-secondary">Active</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-emerald-500/10 rounded-lg">
                                                        <p className="text-xl font-bold text-emerald-400">{creditHistory.completed_loans || 0}</p>
                                                        <p className="text-xs text-text-secondary">Completed</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-surface rounded-xl border border-white/10">
                                                <h4 className="font-semibold mb-4">Repayment History</h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="p-3 bg-surface-light rounded-lg">
                                                        <p className="text-text-secondary text-sm">On-time Payments</p>
                                                        <p className="text-lg font-bold text-green-400">{creditHistory.on_time_payments || 0}</p>
                                                    </div>
                                                    <div className="p-3 bg-surface-light rounded-lg">
                                                        <p className="text-text-secondary text-sm">Late Payments</p>
                                                        <p className="text-lg font-bold text-red-400">{creditHistory.late_payments || 0}</p>
                                                    </div>
                                                    <div className="p-3 bg-surface-light rounded-lg">
                                                        <p className="text-text-secondary text-sm">Total Borrowed</p>
                                                        <p className="text-lg font-bold">{formatCurrency(creditHistory.total_borrowed)}</p>
                                                    </div>
                                                    <div className="p-3 bg-surface-light rounded-lg">
                                                        <p className="text-text-secondary text-sm">Total Repaid</p>
                                                        <p className="text-lg font-bold">{formatCurrency(creditHistory.total_repaid)}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-center text-text-secondary py-8">No credit history available</p>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <ImageModal 
                isOpen={imageModal.isOpen}
                onClose={() => setImageModal({ isOpen: false, url: "", title: "" })}
                imageUrl={imageModal.url}
                title={imageModal.title}
            />
        </div>
    );
};

export function BankApplicationsTab() {
    const [applications, setApplications] = useState([]);
    const [filteredApplications, setFilteredApplications] = useState([]);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

    useEffect(() => {
        fetchApplications();
    }, [pagination.page, statusFilter]);

    useEffect(() => {
        filterApplications();
    }, [applications, searchQuery]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.page,
                limit: pagination.limit,
            });
            if (statusFilter !== "ALL") {
                params.append("status", statusFilter);
            }

            const response = await api.get(`/bank/applications?${params}`);
            const data = response.data?.data;
            
            setApplications(data?.applications || []);
            setPagination(prev => ({
                ...prev,
                total: data?.pagination?.total || 0,
                total_pages: data?.pagination?.total_pages || 1
            }));
        } catch (err) {
            console.error("Error fetching applications:", err);
        } finally {
            setLoading(false);
        }
    };

    const filterApplications = () => {
        let filtered = [...applications];
        
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(app =>
                app.user_name?.toLowerCase().includes(query) ||
                app.product_name?.toLowerCase().includes(query) ||
                app.id?.toString().includes(query)
            );
        }

        setFilteredApplications(filtered);
    };

    const handleApprove = (applicationId) => {
        setApplications(prev => prev.map(app => 
            app.id === applicationId ? { ...app, status: "APPROVED" } : app
        ));
    };

    const handleReject = (applicationId) => {
        setApplications(prev => prev.map(app => 
            app.id === applicationId ? { ...app, status: "REJECTED" } : app
        ));
    };

    const handleRequestDocs = (applicationId) => {
        setApplications(prev => prev.map(app => 
            app.id === applicationId ? { ...app, status: "DOCUMENTS_REQUESTED" } : app
        ));
    };

    const getStatusColor = (status) => {
        const colors = {
            PENDING: "bg-yellow-500/20 text-yellow-400",
            APPROVED: "bg-green-500/20 text-green-400",
            REJECTED: "bg-red-500/20 text-red-400",
            UNDER_REVIEW: "bg-blue-500/20 text-blue-400",
            DOCUMENTS_REQUESTED: "bg-orange-500/20 text-orange-400",
        };
        return colors[status] || "bg-gray-500/20 text-gray-400";
    };

    const formatCurrency = (amount) => {
        const num = parseFloat(amount || 0);
        if (num >= 100000) return `৳${(num / 100000).toFixed(2)}L`;
        if (num >= 1000) return `৳${(num / 1000).toFixed(1)}K`;
        return `৳${num.toFixed(0)}`;
    };

    return (
        <div className="space-y-6">
            {/* Search & Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search by name, product, or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="DOCUMENTS_REQUESTED">Docs Requested</option>
                </select>
            </div>

            {/* Applications List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredApplications.length > 0 ? (
                        filteredApplications.map((app) => (
                            <div key={app.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xl">
                                            {app.user_name?.charAt(0) || '?'}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="font-semibold text-lg">{app.user_name}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                                                    {app.status}
                                                </span>
                                            </div>
                                            <p className="text-text-secondary mb-3">{app.product_name || 'Standard Loan'}</p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                <div>
                                                    <p className="text-text-secondary">Amount</p>
                                                    <p className="font-medium">{formatCurrency(app.requested_amount)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-text-secondary">Tenure</p>
                                                    <p className="font-medium">{app.tenure_months} months</p>
                                                </div>
                                                <div>
                                                    <p className="text-text-secondary">Interest</p>
                                                    <p className="font-medium">{app.interest_rate || 12}%</p>
                                                </div>
                                                <div>
                                                    <p className="text-text-secondary">Applied</p>
                                                    <p className="font-medium">{new Date(app.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2 min-w-[140px]">
                                        <button 
                                            onClick={() => setSelectedApplication(app)}
                                            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors"
                                        >
                                            <EyeIcon />
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 text-text-secondary">
                            <p>No applications found</p>
                        </div>
                    )}
                </div>
            )}

            {/* Pagination */}
            {pagination.total_pages > 1 && (
                <div className="flex justify-center gap-2">
                    <button
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                        disabled={pagination.page === 1}
                        className="px-4 py-2 bg-surface border border-white/10 rounded-lg disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2">
                        Page {pagination.page} of {pagination.total_pages}
                    </span>
                    <button
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                        disabled={pagination.page >= pagination.total_pages}
                        className="px-4 py-2 bg-surface border border-white/10 rounded-lg disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Application Details Drawer */}
            {selectedApplication && (
                <ApplicationDetailsDrawer
                    application={selectedApplication}
                    onClose={() => setSelectedApplication(null)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onRequestDocs={handleRequestDocs}
                />
            )}
        </div>
    );
}
