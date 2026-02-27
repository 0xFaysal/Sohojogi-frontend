"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";

// ────────────────────────────────────────────────────────────────────────────────
// Confirm Modal  (replaces browser confirm())
// ────────────────────────────────────────────────────────────────────────────────
const ConfirmModal = ({ isOpen, title, message, confirmLabel = "Confirm", variant = "danger", loading = false, onConfirm, onCancel }) => {
    if (!isOpen) return null;
    const btnColor = {
        danger:  "bg-red-500 hover:bg-red-600",
        warning: "bg-yellow-500 hover:bg-yellow-600",
        success: "bg-green-500 hover:bg-green-600",
        purple:  "bg-purple-500 hover:bg-purple-600",
    }[variant] || "bg-blue-500 hover:bg-blue-600";

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onCancel}>
            <div className="bg-surface rounded-2xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-2">{title}</h3>
                <p className="text-text-secondary text-sm mb-6">{message}</p>
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onCancel}
                        disabled={loading}
                        className="px-5 py-2 rounded-xl bg-surface-light text-sm font-medium hover:bg-white/10 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-50 ${btnColor}`}
                    >
                        {loading ? "Please wait..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ────────────────────────────────────────────────────────────────────────────────
// Result Modal  (replaces browser alert())
// ────────────────────────────────────────────────────────────────────────────────
const ResultModal = ({ isOpen, result, onClose }) => {
    if (!isOpen || !result) return null;
    const isSuccess = result.type === "success";
    const isPartial = result.type === "partial";
    const isError   = result.type === "error";

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-surface rounded-2xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${
                        isSuccess ? "bg-green-500/20" : isPartial ? "bg-yellow-500/20" : "bg-red-500/20"
                    }`}>
                        {isSuccess ? "✓" : isPartial ? "⚠" : "✗"}
                    </div>
                    <h3 className={`text-lg font-bold ${
                        isSuccess ? "text-green-400" : isPartial ? "text-yellow-400" : "text-red-400"
                    }`}>{result.title}</h3>
                </div>
                <p className="text-text-secondary text-sm mb-4">{result.message}</p>
                {result.stats && (
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="bg-surface-light rounded-xl p-3 text-center">
                            <p className="text-xs text-text-secondary">Total</p>
                            <p className="text-lg font-bold">{result.stats.total}</p>
                        </div>
                        <div className="bg-green-500/10 rounded-xl p-3 text-center">
                            <p className="text-xs text-green-400">Sent</p>
                            <p className="text-lg font-bold text-green-400">{result.stats.sent}</p>
                        </div>
                        <div className="bg-red-500/10 rounded-xl p-3 text-center">
                            <p className="text-xs text-red-400">Failed</p>
                            <p className="text-lg font-bold text-red-400">{result.stats.failed}</p>
                        </div>
                    </div>
                )}
                <button
                    onClick={onClose}
                    className="w-full px-5 py-2 rounded-xl bg-surface-light text-sm font-medium hover:bg-white/10"
                >
                    Close
                </button>
            </div>
        </div>
    );
};

// ────────────────────────────────────────────────────────────────────────────────
// Campaign create / edit modal
// ────────────────────────────────────────────────────────────────────────────────
const CampaignModal = ({ isOpen, onClose, campaign, onSave }) => {
    const [formData, setFormData] = useState({
        title: "",
        message: "",
        campaign_type: "NOTIFICATION",
        target_audience: {
            min_credit_score: "",
            max_credit_score: "",
            has_active_loan: undefined,
            has_pending_application: undefined
        },
        scheduled_at: "",
        is_active: true
    });
    const [saving, setSaving] = useState(false);
    const [audiencePreview, setAudiencePreview] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    useEffect(() => {
        if (campaign) {
            setFormData({
                title: campaign.title || "",
                message: campaign.message || "",
                campaign_type: campaign.campaign_type || "NOTIFICATION",
                target_audience: campaign.target_audience || {},
                scheduled_at: campaign.scheduled_at ? campaign.scheduled_at.slice(0, 16) : "",
                is_active: campaign.is_active !== undefined ? campaign.is_active : true
            });
        } else {
            setFormData({
                title: "",
                message: "",
                campaign_type: "NOTIFICATION",
                target_audience: {},
                scheduled_at: "",
                is_active: true
            });
        }
        setAudiencePreview(null);
    }, [campaign, isOpen]);

    const fetchAudiencePreview = async () => {
        try {
            setPreviewLoading(true);
            const response = await api.post("/bank/campaigns/audience-preview", formData.target_audience);
            setAudiencePreview(response.data?.data?.estimated_recipients || 0);
        } catch (err) {
            console.error("Error fetching preview:", err);
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const payload = {
                ...formData,
                scheduled_at: formData.scheduled_at || undefined,
                target_audience: {
                    ...formData.target_audience,
                    min_credit_score: formData.target_audience.min_credit_score || undefined,
                    max_credit_score: formData.target_audience.max_credit_score || undefined
                }
            };
            
            if (campaign) {
                await api.put(`/bank/campaigns/${campaign.id}`, payload);
            } else {
                await api.post("/bank/campaigns", payload);
            }
            onSave();
            onClose();
        } catch (err) {
            console.error("Error saving campaign:", err);
            alert(err.response?.data?.message || "Failed to save campaign");
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                className="bg-surface rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-6 border-b border-white/10 flex justify-between items-center">
                    <h2 className="text-xl font-bold">
                        {campaign ? "Edit Campaign" : "Create New Campaign"}
                    </h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-lg bg-surface-light flex items-center justify-center hover:bg-white/10">
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Campaign Title *</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            placeholder="e.g., Special Loan Offer for Premium Users"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Message *</label>
                        <textarea
                            value={formData.message}
                            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                            className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
                            rows={4}
                            placeholder="Write your campaign message here..."
                            required
                        />
                        <p className="text-text-secondary text-xs mt-1">{formData.message.length}/5000 characters</p>
                    </div>

                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Campaign Type *</label>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, campaign_type: "NOTIFICATION" }))}
                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                    formData.campaign_type === "NOTIFICATION"
                                        ? "border-blue-500 bg-blue-500/10"
                                        : "border-white/10 hover:border-white/30"
                                }`}
                            >
                                <div className="text-2xl mb-1">🔔</div>
                                <p className="text-sm font-medium">Notification</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, campaign_type: "EMAIL" }))}
                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                    formData.campaign_type === "EMAIL"
                                        ? "border-blue-500 bg-blue-500/10"
                                        : "border-white/10 hover:border-white/30"
                                }`}
                            >
                                <div className="text-2xl mb-1">📧</div>
                                <p className="text-sm font-medium">Email</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, campaign_type: "BOTH" }))}
                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                    formData.campaign_type === "BOTH"
                                        ? "border-blue-500 bg-blue-500/10"
                                        : "border-white/10 hover:border-white/30"
                                }`}
                            >
                                <div className="text-2xl mb-1">📬</div>
                                <p className="text-sm font-medium">Both</p>
                            </button>
                        </div>
                    </div>

                    <div className="p-4 bg-surface-light rounded-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-medium">Target Audience</h4>
                            <button
                                type="button"
                                onClick={fetchAudiencePreview}
                                className="text-sm text-blue-400 hover:underline"
                            >
                                Preview audience
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-text-secondary mb-1">Min Credit Score</label>
                                <input
                                    type="number"
                                    value={formData.target_audience.min_credit_score || ""}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        target_audience: { ...prev.target_audience, min_credit_score: e.target.value }
                                    }))}
                                    className="w-full px-3 py-2 bg-surface border border-white/10 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                                    placeholder="300"
                                    min={300}
                                    max={850}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-text-secondary mb-1">Max Credit Score</label>
                                <input
                                    type="number"
                                    value={formData.target_audience.max_credit_score || ""}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        target_audience: { ...prev.target_audience, max_credit_score: e.target.value }
                                    }))}
                                    className="w-full px-3 py-2 bg-surface border border-white/10 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                                    placeholder="850"
                                    min={300}
                                    max={850}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-4">
                            <div>
                                <label className="block text-xs text-text-secondary mb-1">Has Active Loan?</label>
                                <select
                                    value={formData.target_audience.has_active_loan === undefined 
                                        ? "" 
                                        : formData.target_audience.has_active_loan.toString()}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        target_audience: { 
                                            ...prev.target_audience, 
                                            has_active_loan: e.target.value === "" ? undefined : e.target.value === "true"
                                        }
                                    }))}
                                    className="w-full px-3 py-2 bg-surface border border-white/10 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                                >
                                    <option value="">Any</option>
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-text-secondary mb-1">Has Pending Application?</label>
                                <select
                                    value={formData.target_audience.has_pending_application === undefined 
                                        ? "" 
                                        : formData.target_audience.has_pending_application.toString()}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        target_audience: { 
                                            ...prev.target_audience, 
                                            has_pending_application: e.target.value === "" ? undefined : e.target.value === "true"
                                        }
                                    }))}
                                    className="w-full px-3 py-2 bg-surface border border-white/10 rounded-lg focus:border-blue-500 focus:outline-none text-sm"
                                >
                                    <option value="">Any</option>
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            </div>
                        </div>

                        {audiencePreview !== null && (
                            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                                <p className="text-sm">
                                    {previewLoading ? "Calculating..." : (
                                        <>Estimated recipients: <strong className="text-blue-400">{audiencePreview}</strong> users</>
                                    )}
                                </p>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Schedule (Optional)</label>
                        <input
                            type="datetime-local"
                            value={formData.scheduled_at}
                            onChange={(e) => setFormData(prev => ({ ...prev, scheduled_at: e.target.value }))}
                            className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            min={new Date().toISOString().slice(0, 16)}
                        />
                        <p className="text-text-secondary text-xs mt-1">Leave empty to save as draft</p>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-surface-light rounded-xl font-medium hover:bg-white/10"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50"
                        >
                            {saving ? "Saving..." : (campaign ? "Update Campaign" : "Create Campaign")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export function BankCampaignsTab() {
    const [campaigns, setCampaigns] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState(null);
    const [filter, setFilter] = useState("all");
    const [sending, setSending] = useState(null);
    const [relaunching, setRelaunching] = useState(null);

    // Confirmation modal state
    const [confirmModal, setConfirmModal] = useState({ open: false });
    // Result modal state
    const [resultModal, setResultModal] = useState({ open: false, result: null });

    const openConfirm = (opts) => setConfirmModal({ open: true, ...opts });
    const closeConfirm = () => setConfirmModal({ open: false });
    const openResult  = (result) => setResultModal({ open: true, result });
    const closeResult = () => setResultModal({ open: false, result: null });

    useEffect(() => {
        fetchCampaigns();
        fetchStats();
    }, [filter]);

    const fetchCampaigns = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filter !== "all") {
                params.append("status", filter.toUpperCase());
            }
            const response = await api.get(`/bank/campaigns?${params}`);
            setCampaigns(response.data?.data?.campaigns || []);
        } catch (err) {
            console.error("Error fetching campaigns:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await api.get("/bank/campaigns/stats");
            setStats(response.data?.data?.stats || {});
        } catch (err) {
            console.error("Error fetching stats:", err);
        }
    };

    const sendCampaign = (campaign) => {
        openConfirm({
            title: "Send Campaign",
            message: `Send "${campaign.title}" to all registered users right now?`,
            confirmLabel: "Send Now",
            variant: "success",
            onCancel: closeConfirm,
            onConfirm: async () => {
                try {
                    setSending(campaign.id);
                    const res = await api.post(`/bank/campaigns/${campaign.id}/send`);
                    const stats = res.data?.data;
                    closeConfirm();
                    const type = stats?.status === "SENT" ? "success" : stats?.status === "FAILED" ? "error" : "partial";
                    openResult({
                        type,
                        title: type === "success" ? "Campaign Sent!" : type === "partial" ? "Partially Sent" : "Sending Failed",
                        message: type === "success"
                            ? "All messages were delivered successfully."
                            : type === "partial"
                            ? "Some messages failed. You can retry sending to deliver the rest."
                            : "All deliveries failed. Please check your email/notification configuration and retry.",
                        stats: { total: stats?.total ?? 0, sent: stats?.sent ?? 0, failed: stats?.failed ?? 0 },
                    });
                    fetchCampaigns();
                    fetchStats();
                } catch (err) {
                    closeConfirm();
                    openResult({ type: "error", title: "Error", message: err.response?.data?.message || "Failed to send campaign" });
                } finally {
                    setSending(null);
                }
            },
        });
    };

    const relaunchCampaign = (campaign) => {
        openConfirm({
            title: "Relaunch Campaign",
            message: `Create a fresh copy of "${campaign.title}" and send it to ALL registered users now?`,
            confirmLabel: "Relaunch & Send",
            variant: "purple",
            onCancel: closeConfirm,
            onConfirm: async () => {
                try {
                    setRelaunching(campaign.id);
                    const res = await api.post(`/bank/campaigns/${campaign.id}/relaunch`);
                    const stats = res.data?.data?.campaign;
                    closeConfirm();
                    openResult({
                        type: "success",
                        title: "Campaign Relaunched!",
                        message: `A new campaign "${stats?.title || campaign.title + ' (Relaunch)'}" was created and sent.`,
                    });
                    fetchCampaigns();
                    fetchStats();
                } catch (err) {
                    closeConfirm();
                    openResult({ type: "error", title: "Error", message: err.response?.data?.message || "Failed to relaunch campaign" });
                } finally {
                    setRelaunching(null);
                }
            },
        });
    };

    const deleteCampaign = (campaign) => {
        openConfirm({
            title: "Delete Campaign",
            message: `Are you sure you want to permanently delete "${campaign.title}"? This cannot be undone.`,
            confirmLabel: "Delete",
            variant: "danger",
            onCancel: closeConfirm,
            onConfirm: async () => {
                try {
                    await api.delete(`/bank/campaigns/${campaign.id}`);
                    closeConfirm();
                    fetchCampaigns();
                    fetchStats();
                } catch (err) {
                    closeConfirm();
                    openResult({ type: "error", title: "Error", message: err.response?.data?.message || "Failed to delete campaign" });
                }
            },
        });
    };

    const getStatusColor = (status) => {
        const colors = {
            DRAFT: "bg-gray-500/20 text-gray-400",
            SCHEDULED: "bg-blue-500/20 text-blue-400",
            IN_PROGRESS: "bg-yellow-500/20 text-yellow-400",
            SENT: "bg-green-500/20 text-green-400",
            FAILED: "bg-red-500/20 text-red-400"
        };
        return colors[status] || colors.DRAFT;
    };

    const getCampaignTypeIcon = (type) => {
        const icons = {
            NOTIFICATION: "🔔",
            EMAIL: "📧",
            BOTH: "📬"
        };
        return icons[type] || "📨";
    };

    return (
        <div className="space-y-6">
            {/* Stats */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="dashboard-card bg-surface rounded-2xl p-4 border border-white/10">
                        <p className="text-text-secondary text-sm">Total Campaigns</p>
                        <p className="text-2xl font-bold">{stats.total_campaigns}</p>
                    </div>
                    <div className="dashboard-card bg-surface rounded-2xl p-4 border border-white/10">
                        <p className="text-text-secondary text-sm">Messages Sent</p>
                        <p className="text-2xl font-bold text-green-400">{stats.total_messages_sent}</p>
                    </div>
                    <div className="dashboard-card bg-surface rounded-2xl p-4 border border-white/10">
                        <p className="text-text-secondary text-sm">Scheduled</p>
                        <p className="text-2xl font-bold text-blue-400">{stats.scheduled_campaigns}</p>
                    </div>
                    <div className="dashboard-card bg-surface rounded-2xl p-4 border border-white/10">
                        <p className="text-text-secondary text-sm">Drafts</p>
                        <p className="text-2xl font-bold text-gray-400">{stats.draft_campaigns}</p>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold">Campaigns</h2>
                    <p className="text-text-secondary">Send targeted messages to your users</p>
                </div>
                <div className="flex gap-3">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                    >
                        <option value="all">All Campaigns</option>
                        <option value="draft">Drafts</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="sent">Sent</option>
                    </select>
                    <button
                        onClick={() => {
                            setEditingCampaign(null);
                            setShowModal(true);
                        }}
                        className="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600"
                    >
                        + New Campaign
                    </button>
                </div>
            </div>

            {/* Campaigns List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : campaigns.length > 0 ? (
                <div className="space-y-4">
                    {campaigns.map((campaign) => (
                        <div key={campaign.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                <div className="flex items-start gap-4 flex-1">
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">
                                        {getCampaignTypeIcon(campaign.campaign_type)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="font-semibold text-lg">{campaign.title}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                                                {campaign.status}
                                            </span>
                                        </div>
                                        <p className="text-text-secondary text-sm line-clamp-2 mb-3">{campaign.message}</p>
                                        <div className="flex flex-wrap gap-4 text-sm">
                                            <span className="text-text-secondary">
                                                📊 {campaign.recipient_count || 0} recipients
                                            </span>
                                            {campaign.sent_count > 0 && (
                                                <span className="text-green-400">
                                                    ✓ {campaign.sent_count} sent
                                                </span>
                                            )}
                                            {campaign.failed_count > 0 && (
                                                <span className="text-red-400">
                                                    ✗ {campaign.failed_count} failed
                                                </span>
                                            )}
                                            {campaign.scheduled_at && (
                                                <span className="text-blue-400">
                                                    📅 {new Date(campaign.scheduled_at).toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 lg:flex-col lg:min-w-[130px]">
                                    {(campaign.status === "DRAFT" || campaign.status === "SCHEDULED") && (
                                        <>
                                            <button
                                                onClick={() => sendCampaign(campaign)}
                                                disabled={sending === campaign.id}
                                                className="flex-1 lg:w-full px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 disabled:opacity-50"
                                            >
                                                {sending === campaign.id ? "Sending..." : "Send Now"}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditingCampaign(campaign);
                                                    setShowModal(true);
                                                }}
                                                className="flex-1 lg:w-full px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => deleteCampaign(campaign)}
                                                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30"
                                            >
                                                🗑
                                            </button>
                                        </>
                                    )}
                                    {campaign.status === "IN_PROGRESS" && (
                                        <>
                                            <button
                                                onClick={() => sendCampaign(campaign)}
                                                disabled={sending === campaign.id}
                                                className="flex-1 lg:w-full px-4 py-2 bg-yellow-500 text-white rounded-xl text-sm font-medium hover:bg-yellow-600 disabled:opacity-50"
                                            >
                                                {sending === campaign.id ? "Sending..." : "⟳ Retry Send"}
                                            </button>
                                        </>
                                    )}
                                    {campaign.status === "SENT" && (
                                        <>
                                            <div className="text-text-secondary text-xs mb-1">
                                                ✓ Sent {new Date(campaign.completed_at).toLocaleDateString()}
                                            </div>
                                            <button
                                                onClick={() => relaunchCampaign(campaign)}
                                                disabled={relaunching === campaign.id}
                                                className="flex-1 lg:w-full px-4 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 disabled:opacity-50"
                                            >
                                                {relaunching === campaign.id ? "Launching..." : "🚀 Relaunch"}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-surface rounded-2xl border border-white/10">
                    <div className="text-4xl mb-4">📢</div>
                    <h3 className="font-semibold text-lg mb-2">No Campaigns</h3>
                    <p className="text-text-secondary mb-4">Create your first campaign to reach your users</p>
                    <button
                        onClick={() => {
                            setEditingCampaign(null);
                            setShowModal(true);
                        }}
                        className="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600"
                    >
                        Create Campaign
                    </button>
                </div>
            )}

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.open}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmLabel={confirmModal.confirmLabel}
                variant={confirmModal.variant}
                loading={sending !== null || relaunching !== null}
                onConfirm={confirmModal.onConfirm}
                onCancel={confirmModal.onCancel}
            />

            {/* Result Modal */}
            <ResultModal
                isOpen={resultModal.open}
                result={resultModal.result}
                onClose={closeResult}
            />

            {/* Campaign create / edit Modal */}
            <CampaignModal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingCampaign(null);
                }}
                campaign={editingCampaign}
                onSave={() => {
                    fetchCampaigns();
                    fetchStats();
                }}
            />
        </div>
    );
}
