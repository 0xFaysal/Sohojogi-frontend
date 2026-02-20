"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {XIcon} from "@/components/dashboard/shared";

function Modal({open, onClose, title, children}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto'>
                <div className='sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface rounded-t-2xl'>
                    <h2 className='text-xl font-bold'>{title}</h2>
                    <button
                        onClick={onClose}
                        className='p-1 rounded-lg hover:bg-white/10 transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>
                <div className='p-6'>{children}</div>
            </div>
        </div>
    );
}

function Toast({message, type, onClose}) {
    useEffect(() => {
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, [onClose]);
    const bg =
        type === "success"
            ? "bg-green-500/20 border-green-500/30 text-green-400"
            : "bg-red-500/20 border-red-500/30 text-red-400";
    return (
        <div
            className={`fixed top-6 right-6 z-60 px-5 py-3 rounded-xl border ${bg} shadow-lg`}
        >
            {message}
        </div>
    );
}

function formatDateTime(d) {
    if (!d) return "—";
    return new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

const SUB_TABS = ["announcements", "broadcast", "email", "sms", "messages"];

// ═══════════════════════════════════════════════════════════════
export function AdminCommunicationTab() {
    const [subTab, setSubTab] = useState("announcements");
    const [toast, setToast] = useState(null);

    return (
        <div className='space-y-6'>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
            <div className='flex flex-wrap gap-2'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t}
                        onClick={() => setSubTab(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${subTab === t ? "bg-red-500 text-white" : "bg-surface border border-white/10 hover:bg-white/10"}`}
                    >
                        {t === "announcements"
                            ? "Announcements"
                            : t === "broadcast"
                              ? "Broadcast"
                              : t === "email"
                                ? "Email"
                                : t === "sms"
                                  ? "SMS"
                                  : "Messages"}
                    </button>
                ))}
            </div>

            {subTab === "announcements" && (
                <AnnouncementsView setToast={setToast} />
            )}
            {subTab === "broadcast" && <BroadcastView setToast={setToast} />}
            {subTab === "email" && <EmailView setToast={setToast} />}
            {subTab === "sms" && <SMSView setToast={setToast} />}
            {subTab === "messages" && <MessagesView setToast={setToast} />}
        </div>
    );
}

// ── Announcements ───────────────────────────────────────────
function AnnouncementsView({setToast}) {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        type: "INFO",
        targetAudience: "ALL",
        isActive: true,
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchAnnouncements = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/communication/announcements");
            setAnnouncements(res.data.announcements || []);
        } catch {
            setToast({message: "Failed to load announcements", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const openEdit = (a) => {
        setEditItem(a);
        setFormData({
            title: a.title,
            content: a.content,
            type: a.type || "INFO",
            targetAudience: a.targetAudience || a.target_audience || "ALL",
            isActive: a.isActive ?? a.is_active ?? true,
        });
    };

    const handleSave = async () => {
        setFormLoading(true);
        try {
            if (editItem) {
                await api.put(
                    `/admin/communication/announcements/${editItem.id}`,
                    formData,
                );
                setToast({message: "Announcement updated", type: "success"});
            } else {
                await api.post("/admin/communication/announcements", formData);
                setToast({message: "Announcement created", type: "success"});
            }
            setShowCreate(false);
            setEditItem(null);
            setFormData({
                title: "",
                content: "",
                type: "INFO",
                targetAudience: "ALL",
                isActive: true,
            });
            fetchAnnouncements();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this announcement?")) return;
        try {
            await api.request(`/admin/communication/announcements/${id}`, {
                method: "DELETE",
            });
            setToast({message: "Deleted", type: "success"});
            fetchAnnouncements();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    const showForm = showCreate || editItem;
    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => {
                        setFormData({
                            title: "",
                            content: "",
                            type: "INFO",
                            targetAudience: "ALL",
                            isActive: true,
                        });
                        setEditItem(null);
                        setShowCreate(true);
                    }}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New Announcement
                </button>
            </div>
            <div className='space-y-3'>
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div
                            key={i}
                            className='h-24 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : announcements.length === 0 ? (
                    <p className='text-center text-text-secondary py-12'>
                        No announcements
                    </p>
                ) : (
                    announcements.map((a) => (
                        <div
                            key={a.id}
                            className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                        >
                            <div className='flex items-start justify-between gap-4'>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 mb-1'>
                                        <h4 className='font-bold truncate'>
                                            {a.title}
                                        </h4>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-xs ${a.type === "WARNING" ? "bg-yellow-500/20 text-yellow-400" : a.type === "MAINTENANCE" ? "bg-orange-500/20 text-orange-400" : a.type === "UPDATE" ? "bg-purple-500/20 text-purple-400" : a.type === "PROMOTION" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"}`}
                                        >
                                            {a.type}
                                        </span>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-xs ${a.isActive || a.is_active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}
                                        >
                                            {a.isActive || a.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </div>
                                    <p className='text-text-secondary text-sm line-clamp-2'>
                                        {a.content}
                                    </p>
                                    <p className='text-text-secondary text-xs mt-2'>
                                        {formatDateTime(
                                            a.createdAt || a.created_at,
                                        )}
                                    </p>
                                </div>
                                <div className='flex gap-2 shrink-0'>
                                    <button
                                        onClick={() => openEdit(a)}
                                        className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm'
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(a.id)}
                                        className='px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm'
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <Modal
                open={!!showForm}
                onClose={() => {
                    setShowCreate(false);
                    setEditItem(null);
                }}
                title={editItem ? "Edit Announcement" : "New Announcement"}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Title
                        </label>
                        <input
                            value={formData.title}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    title: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Content
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    content: e.target.value,
                                })
                            }
                            rows={4}
                            className={inputClass}
                        />
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-sm text-text-secondary mb-1'>
                                Type
                            </label>
                            <select
                                value={formData.type}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        type: e.target.value,
                                    })
                                }
                                className={inputClass}
                            >
                                <option value='INFO'>Info</option>
                                <option value='WARNING'>Warning</option>
                                <option value='MAINTENANCE'>Maintenance</option>
                                <option value='UPDATE'>Update</option>
                                <option value='PROMOTION'>Promotion</option>
                            </select>
                        </div>
                        <div>
                            <label className='block text-sm text-text-secondary mb-1'>
                                Audience
                            </label>
                            <select
                                value={formData.targetAudience}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        targetAudience: e.target.value,
                                    })
                                }
                                className={inputClass}
                            >
                                <option value='ALL'>All</option>
                                <option value='USERS'>Users</option>
                                <option value='SHOPS'>Shops</option>
                                <option value='BANKS'>Banks</option>
                            </select>
                        </div>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => {
                                setShowCreate(false);
                                setEditItem(null);
                            }}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={
                                !formData.title.trim() ||
                                !formData.content.trim() ||
                                formLoading
                            }
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {formLoading
                                ? "Saving..."
                                : editItem
                                  ? "Update"
                                  : "Create"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── Broadcast ───────────────────────────────────────────────
function BroadcastView({setToast}) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSend, setShowSend] = useState(false);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [sendLoading, setSendLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const res = await api.get(
                    "/admin/communication/broadcast/history",
                );
                setHistory(res.data.broadcasts || res.data.history || []);
            } catch {
                /* */
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleBroadcast = async () => {
        setSendLoading(true);
        try {
            await api.post("/admin/communication/broadcast", {title, message});
            setToast({message: "Broadcast sent", type: "success"});
            setShowSend(false);
            setTitle("");
            setMessage("");
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setSendLoading(false);
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => setShowSend(true)}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    Send Broadcast
                </button>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='p-4 border-b border-white/5'>
                    <h3 className='font-semibold'>Broadcast History</h3>
                </div>
                <div className='divide-y divide-white/5'>
                    {loading ? (
                        [...Array(3)].map((_, i) => (
                            <div key={i} className='p-4'>
                                <div className='h-8 bg-white/5 rounded animate-pulse' />
                            </div>
                        ))
                    ) : history.length === 0 ? (
                        <p className='p-12 text-center text-text-secondary'>
                            No broadcasts yet
                        </p>
                    ) : (
                        history.map((b, i) => (
                            <div key={b.id || i} className='p-4'>
                                <div className='flex items-center justify-between mb-1'>
                                    <h4 className='font-medium text-sm'>
                                        {b.title}
                                    </h4>
                                    <span className='text-text-secondary text-xs'>
                                        {formatDateTime(
                                            b.createdAt ||
                                                b.created_at ||
                                                b.sentAt ||
                                                b.sent_at,
                                        )}
                                    </span>
                                </div>
                                <p className='text-text-secondary text-sm'>
                                    {b.message || b.content}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <Modal
                open={showSend}
                onClose={() => setShowSend(false)}
                title='Send Broadcast Notification'
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Title
                        </label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder='Notification title'
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Message
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder='Message to all users'
                            rows={4}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowSend(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleBroadcast}
                            disabled={
                                !title.trim() || !message.trim() || sendLoading
                            }
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {sendLoading ? "Sending..." : "Send Broadcast"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── Email ───────────────────────────────────────────────────
function EmailView({setToast}) {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSend, setShowSend] = useState(false);
    const [formData, setFormData] = useState({
        subject: "",
        body: "",
        targetAudience: "ALL",
    });
    const [sendLoading, setSendLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const res = await api.get(
                    "/admin/communication/email/campaigns",
                );
                setCampaigns(res.data.campaigns || []);
            } catch {
                /* */
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleSend = async () => {
        setSendLoading(true);
        try {
            await api.post("/admin/communication/email", formData);
            setToast({message: "Email campaign sent", type: "success"});
            setShowSend(false);
            setFormData({subject: "", body: "", targetAudience: "ALL"});
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setSendLoading(false);
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => setShowSend(true)}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    Send Email
                </button>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='p-4 border-b border-white/5'>
                    <h3 className='font-semibold'>Email Campaigns</h3>
                </div>
                <div className='divide-y divide-white/5'>
                    {loading ? (
                        [...Array(3)].map((_, i) => (
                            <div key={i} className='p-4'>
                                <div className='h-8 bg-white/5 rounded animate-pulse' />
                            </div>
                        ))
                    ) : campaigns.length === 0 ? (
                        <p className='p-12 text-center text-text-secondary'>
                            No email campaigns yet
                        </p>
                    ) : (
                        campaigns.map((c, i) => (
                            <div key={c.id || i} className='p-4'>
                                <div className='flex items-center justify-between mb-1'>
                                    <h4 className='font-medium text-sm'>
                                        {c.subject}
                                    </h4>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs ${c.status === "SENT" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                    >
                                        {c.status || "SENT"}
                                    </span>
                                </div>
                                <p className='text-text-secondary text-xs'>
                                    {c.recipientCount || c.recipient_count || 0}{" "}
                                    recipients —{" "}
                                    {formatDateTime(
                                        c.createdAt || c.created_at,
                                    )}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <Modal
                open={showSend}
                onClose={() => setShowSend(false)}
                title='Send Mass Email'
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Subject
                        </label>
                        <input
                            value={formData.subject}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    subject: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Body
                        </label>
                        <textarea
                            value={formData.body}
                            onChange={(e) =>
                                setFormData({...formData, body: e.target.value})
                            }
                            rows={6}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Target Audience
                        </label>
                        <select
                            value={formData.targetAudience}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    targetAudience: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            <option value='ALL'>All</option>
                            <option value='USERS'>Users</option>
                            <option value='SHOPS'>Shops</option>
                        </select>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowSend(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={
                                !formData.subject.trim() ||
                                !formData.body.trim() ||
                                sendLoading
                            }
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {sendLoading ? "Sending..." : "Send Email"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── SMS ─────────────────────────────────────────────────────
function SMSView({setToast}) {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSend, setShowSend] = useState(false);
    const [formData, setFormData] = useState({
        message: "",
        targetAudience: "ALL",
    });
    const [sendLoading, setSendLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const res = await api.get("/admin/communication/sms/campaigns");
                setCampaigns(res.data.campaigns || []);
            } catch {
                /* */
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleSend = async () => {
        setSendLoading(true);
        try {
            await api.post("/admin/communication/sms", formData);
            setToast({message: "SMS blast sent", type: "success"});
            setShowSend(false);
            setFormData({message: "", targetAudience: "ALL"});
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setSendLoading(false);
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => setShowSend(true)}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    Send SMS Blast
                </button>
            </div>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='p-4 border-b border-white/5'>
                    <h3 className='font-semibold'>SMS Campaigns</h3>
                </div>
                <div className='divide-y divide-white/5'>
                    {loading ? (
                        [...Array(3)].map((_, i) => (
                            <div key={i} className='p-4'>
                                <div className='h-8 bg-white/5 rounded animate-pulse' />
                            </div>
                        ))
                    ) : campaigns.length === 0 ? (
                        <p className='p-12 text-center text-text-secondary'>
                            No SMS campaigns yet
                        </p>
                    ) : (
                        campaigns.map((c, i) => (
                            <div key={c.id || i} className='p-4'>
                                <p className='text-sm'>{c.message}</p>
                                <p className='text-text-secondary text-xs mt-1'>
                                    {c.recipientCount || c.recipient_count || 0}{" "}
                                    recipients —{" "}
                                    {formatDateTime(
                                        c.createdAt || c.created_at,
                                    )}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <Modal
                open={showSend}
                onClose={() => setShowSend(false)}
                title='Send SMS Blast'
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Message
                        </label>
                        <textarea
                            value={formData.message}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    message: e.target.value,
                                })
                            }
                            rows={3}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Target
                        </label>
                        <select
                            value={formData.targetAudience}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    targetAudience: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            <option value='ALL'>All</option>
                            <option value='USERS'>Users</option>
                            <option value='SHOPS'>Shops</option>
                        </select>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowSend(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={!formData.message.trim() || sendLoading}
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {sendLoading ? "Sending..." : "Send SMS"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── Message History ─────────────────────────────────────────
function MessagesView({setToast}) {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });

    const fetchConvos = useCallback(
        async (page = 1) => {
            setLoading(true);
            try {
                const res = await api.get(
                    `/admin/communication/conversations?page=${page}&limit=20`,
                );
                setConversations(res.data.conversations || []);
                setPagination(
                    res.data.pagination || {page, totalPages: 1, total: 0},
                );
            } catch {
                setToast({
                    message: "Failed to load conversations",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        },
        [setToast],
    );

    useEffect(() => {
        fetchConvos(1);
    }, [fetchConvos]);

    const {page, totalPages, total} = pagination;
    return (
        <div className='space-y-4'>
            <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                <div className='p-4 border-b border-white/5'>
                    <h3 className='font-semibold'>Platform Conversations</h3>
                </div>
                <div className='divide-y divide-white/5'>
                    {loading ? (
                        [...Array(5)].map((_, i) => (
                            <div key={i} className='p-4'>
                                <div className='h-12 bg-white/5 rounded animate-pulse' />
                            </div>
                        ))
                    ) : conversations.length === 0 ? (
                        <p className='p-12 text-center text-text-secondary'>
                            No conversations found
                        </p>
                    ) : (
                        conversations.map((c) => (
                            <div
                                key={c.id}
                                className='p-4 flex items-center justify-between'
                            >
                                <div>
                                    <p className='font-medium text-sm'>
                                        {c.participant1Name ||
                                            c.participant1_name ||
                                            "User"}{" "}
                                        ↔{" "}
                                        {c.participant2Name ||
                                            c.participant2_name ||
                                            "Shop"}
                                    </p>
                                    <p className='text-text-secondary text-xs'>
                                        {c.messageCount || c.message_count || 0}{" "}
                                        messages — Last:{" "}
                                        {formatDateTime(
                                            c.lastMessageAt ||
                                                c.last_message_at ||
                                                c.updatedAt ||
                                                c.updated_at,
                                        )}
                                    </p>
                                </div>
                                <span
                                    className={`px-2 py-0.5 rounded-full text-xs ${c.status === "ACTIVE" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}
                                >
                                    {c.status || "ACTIVE"}
                                </span>
                            </div>
                        ))
                    )}
                </div>
                {totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 border-t border-white/5'>
                        <p className='text-text-secondary text-sm'>
                            {(page - 1) * 20 + 1}–{Math.min(page * 20, total)}{" "}
                            of {total}
                        </p>
                        <div className='flex gap-2'>
                            <button
                                onClick={() => fetchConvos(page - 1)}
                                disabled={page <= 1}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => fetchConvos(page + 1)}
                                disabled={page >= totalPages}
                                className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 disabled:opacity-30 text-sm'
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
