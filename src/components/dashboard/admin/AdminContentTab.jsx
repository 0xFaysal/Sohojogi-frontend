"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {SearchIcon, XIcon} from "@/components/dashboard/shared";

function Modal({open, onClose, title, children, wide}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div
                className={`relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}
            >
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

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

const SUB_TABS = [
    "faqs",
    "help-articles",
    "legal",
    "banners",
    "shop-types",
    "feature-flags",
];

// ═══════════════════════════════════════════════════════════════
export function AdminContentTab() {
    const [subTab, setSubTab] = useState("faqs");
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
                        {t === "faqs"
                            ? "FAQs"
                            : t === "help-articles"
                              ? "Help Articles"
                              : t === "legal"
                                ? "Legal"
                                : t === "banners"
                                  ? "Banners"
                                  : t === "shop-types"
                                    ? "Shop Types"
                                    : "Feature Flags"}
                    </button>
                ))}
            </div>

            {subTab === "faqs" && <FAQsView setToast={setToast} />}
            {subTab === "help-articles" && (
                <HelpArticlesView setToast={setToast} />
            )}
            {subTab === "legal" && <LegalDocsView setToast={setToast} />}
            {subTab === "banners" && <BannersView setToast={setToast} />}
            {subTab === "shop-types" && <ShopTypesView setToast={setToast} />}
            {subTab === "feature-flags" && (
                <FeatureFlagsView setToast={setToast} />
            )}
        </div>
    );
}

// ── FAQs ────────────────────────────────────────────────────
function FAQsView({setToast}) {
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({
        question: "",
        answer: "",
        category: "GENERAL",
        isPublished: true,
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchFaqs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/app/faqs");
            setFaqs(res.data.faqs || []);
        } catch {
            setToast({message: "Failed to load FAQs", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchFaqs();
    }, [fetchFaqs]);

    const openEdit = (f) => {
        setEditItem(f);
        setFormData({
            question: f.question,
            answer: f.answer,
            category: f.category || "GENERAL",
            isPublished: f.isPublished ?? f.is_published ?? true,
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        setFormLoading(true);
        try {
            if (editItem) {
                await api.request(`/admin/app/faqs/${editItem.id}`, {
                    method: "PATCH",
                    data: formData,
                });
                setToast({message: "FAQ updated", type: "success"});
            } else {
                await api.post("/admin/app/faqs", formData);
                setToast({message: "FAQ created", type: "success"});
            }
            setShowForm(false);
            setEditItem(null);
            fetchFaqs();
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
        if (!confirm("Delete this FAQ?")) return;
        try {
            await api.request(`/admin/app/faqs/${id}`, {method: "DELETE"});
            setToast({message: "Deleted", type: "success"});
            fetchFaqs();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => {
                        setEditItem(null);
                        setFormData({
                            question: "",
                            answer: "",
                            category: "GENERAL",
                            isPublished: true,
                        });
                        setShowForm(true);
                    }}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New FAQ
                </button>
            </div>
            <div className='space-y-3'>
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div
                            key={i}
                            className='h-20 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : faqs.length === 0 ? (
                    <p className='text-center text-text-secondary py-12'>
                        No FAQs
                    </p>
                ) : (
                    faqs.map((f) => (
                        <div
                            key={f.id}
                            className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                        >
                            <div className='flex items-start justify-between gap-4'>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 mb-1'>
                                        <h4 className='font-bold text-sm'>
                                            {f.question}
                                        </h4>
                                        <span className='px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs'>
                                            {f.category}
                                        </span>
                                    </div>
                                    <p className='text-text-secondary text-sm line-clamp-2'>
                                        {f.answer}
                                    </p>
                                </div>
                                <div className='flex gap-2 shrink-0'>
                                    <button
                                        onClick={() => openEdit(f)}
                                        className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm'
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(f.id)}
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
                open={showForm}
                onClose={() => setShowForm(false)}
                title={editItem ? "Edit FAQ" : "New FAQ"}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Question
                        </label>
                        <input
                            value={formData.question}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    question: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Answer
                        </label>
                        <textarea
                            value={formData.answer}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    answer: e.target.value,
                                })
                            }
                            rows={4}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Category
                        </label>
                        <select
                            value={formData.category}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    category: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            {[
                                "GENERAL",
                                "PAYMENT",
                                "ACCOUNT",
                                "SHOP",
                                "DUE",
                                "CREDIT",
                            ].map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowForm(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={
                                !formData.question.trim() ||
                                !formData.answer.trim() ||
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

// ── Help Articles ───────────────────────────────────────────
function HelpArticlesView({setToast}) {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        category: "GETTING_STARTED",
        isPublished: true,
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchArticles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/app/help-articles");
            setArticles(res.data.articles || []);
        } catch {
            setToast({message: "Failed to load articles", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchArticles();
    }, [fetchArticles]);

    const openEdit = (a) => {
        setEditItem(a);
        setFormData({
            title: a.title,
            content: a.content,
            category: a.category || "GETTING_STARTED",
            isPublished: a.isPublished ?? a.is_published ?? true,
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        setFormLoading(true);
        try {
            if (editItem) {
                await api.request(`/admin/app/help-articles/${editItem.id}`, {
                    method: "PATCH",
                    data: formData,
                });
                setToast({message: "Article updated", type: "success"});
            } else {
                await api.post("/admin/app/help-articles", formData);
                setToast({message: "Article created", type: "success"});
            }
            setShowForm(false);
            setEditItem(null);
            fetchArticles();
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
        if (!confirm("Delete this article?")) return;
        try {
            await api.request(`/admin/app/help-articles/${id}`, {
                method: "DELETE",
            });
            setToast({message: "Deleted", type: "success"});
            fetchArticles();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => {
                        setEditItem(null);
                        setFormData({
                            title: "",
                            content: "",
                            category: "GETTING_STARTED",
                            isPublished: true,
                        });
                        setShowForm(true);
                    }}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New Article
                </button>
            </div>
            <div className='space-y-3'>
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div
                            key={i}
                            className='h-20 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : articles.length === 0 ? (
                    <p className='text-center text-text-secondary py-12'>
                        No help articles
                    </p>
                ) : (
                    articles.map((a) => (
                        <div
                            key={a.id}
                            className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                        >
                            <div className='flex items-start justify-between gap-4'>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 mb-1'>
                                        <h4 className='font-bold text-sm'>
                                            {a.title}
                                        </h4>
                                        <span className='px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs'>
                                            {a.category}
                                        </span>
                                    </div>
                                    <p className='text-text-secondary text-sm line-clamp-2'>
                                        {a.content}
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
                open={showForm}
                onClose={() => setShowForm(false)}
                title={editItem ? "Edit Article" : "New Article"}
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
                            rows={6}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Category
                        </label>
                        <select
                            value={formData.category}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    category: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            {[
                                "GETTING_STARTED",
                                "PAYMENT",
                                "ACCOUNT",
                                "SHOP_MANAGEMENT",
                                "DUE_MANAGEMENT",
                                "TROUBLESHOOTING",
                            ].map((c) => (
                                <option key={c} value={c}>
                                    {c.replace(/_/g, " ")}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowForm(false)}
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

// ── Legal Documents ─────────────────────────────────────────
function LegalDocsView({setToast}) {
    const [docType, setDocType] = useState("terms-and-conditions");
    const [doc, setDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [content, setContent] = useState("");
    const [saveLoading, setSaveLoading] = useState(false);

    const fetchDoc = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/app/legal/${docType}`);
            setDoc(res.data);
            setContent(res.data?.content || "");
        } catch {
            setToast({message: "Failed to load document", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [docType, setToast]);

    useEffect(() => {
        fetchDoc();
    }, [fetchDoc]);

    const handleSave = async () => {
        setSaveLoading(true);
        try {
            await api.put(`/admin/app/legal/${docType}`, {content});
            setToast({message: "Document updated", type: "success"});
            setEditing(false);
            fetchDoc();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setSaveLoading(false);
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex items-center gap-3'>
                <select
                    value={docType}
                    onChange={(e) => {
                        setDocType(e.target.value);
                        setEditing(false);
                    }}
                    className='px-4 py-2.5 bg-surface border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                >
                    <option value='terms-and-conditions'>
                        Terms & Conditions
                    </option>
                    <option value='privacy-policy'>Privacy Policy</option>
                </select>
                {!editing && (
                    <button
                        onClick={() => setEditing(true)}
                        className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                    >
                        Edit
                    </button>
                )}
            </div>
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                {loading ? (
                    <div className='h-40 bg-white/5 rounded animate-pulse' />
                ) : editing ? (
                    <div className='space-y-4'>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            rows={20}
                            className={inputClass}
                        />
                        <div className='flex justify-end gap-3'>
                            <button
                                onClick={() => {
                                    setEditing(false);
                                    setContent(doc?.content || "");
                                }}
                                className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saveLoading}
                                className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                            >
                                {saveLoading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className='prose prose-invert max-w-none'>
                        <div className='whitespace-pre-wrap text-sm'>
                            {doc?.content || "No content yet."}
                        </div>
                        {doc?.lastUpdated && (
                            <p className='text-text-secondary text-xs mt-4'>
                                Last updated:{" "}
                                {new Date(doc.lastUpdated).toLocaleString()}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Banners ─────────────────────────────────────────────────
function BannersView({setToast}) {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        imageUrl: "",
        linkUrl: "",
        position: "HOME",
        isActive: true,
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchBanners = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/app/banners");
            setBanners(res.data.banners || []);
        } catch {
            setToast({message: "Failed to load banners", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    const openEdit = (b) => {
        setEditItem(b);
        setFormData({
            title: b.title,
            imageUrl: b.imageUrl || b.image_url || "",
            linkUrl: b.linkUrl || b.link_url || "",
            position: b.position || "HOME",
            isActive: b.isActive ?? b.is_active ?? true,
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        setFormLoading(true);
        try {
            if (editItem) {
                await api.request(`/admin/app/banners/${editItem.id}`, {
                    method: "PATCH",
                    data: formData,
                });
                setToast({message: "Banner updated", type: "success"});
            } else {
                await api.post("/admin/app/banners", formData);
                setToast({message: "Banner created", type: "success"});
            }
            setShowForm(false);
            setEditItem(null);
            fetchBanners();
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
        if (!confirm("Delete banner?")) return;
        try {
            await api.request(`/admin/app/banners/${id}`, {method: "DELETE"});
            setToast({message: "Deleted", type: "success"});
            fetchBanners();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => {
                        setEditItem(null);
                        setFormData({
                            title: "",
                            imageUrl: "",
                            linkUrl: "",
                            position: "HOME",
                            isActive: true,
                        });
                        setShowForm(true);
                    }}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New Banner
                </button>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {loading ? (
                    [...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className='h-40 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : banners.length === 0 ? (
                    <p className='col-span-full text-center text-text-secondary py-12'>
                        No banners
                    </p>
                ) : (
                    banners.map((b) => (
                        <div
                            key={b.id}
                            className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'
                        >
                            {(b.imageUrl || b.image_url) && (
                                <div className='h-32 bg-background flex items-center justify-center text-text-secondary relative'>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={b.imageUrl || b.image_url}
                                        alt={b.title}
                                        className='w-full h-full object-cover'
                                        onError={(e) => {
                                            e.target.style.display = "none";
                                        }}
                                    />
                                </div>
                            )}
                            <div className='p-4'>
                                <div className='flex items-center justify-between mb-2'>
                                    <h4 className='font-bold text-sm'>
                                        {b.title}
                                    </h4>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs ${b.isActive || b.is_active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}
                                    >
                                        {b.isActive || b.is_active
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </div>
                                <p className='text-text-secondary text-xs mb-3'>
                                    Position: {b.position}
                                </p>
                                <div className='flex gap-2'>
                                    <button
                                        onClick={() => openEdit(b)}
                                        className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-sm'
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(b.id)}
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
                open={showForm}
                onClose={() => setShowForm(false)}
                title={editItem ? "Edit Banner" : "New Banner"}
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
                            Image URL
                        </label>
                        <input
                            value={formData.imageUrl}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    imageUrl: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Link URL
                        </label>
                        <input
                            value={formData.linkUrl}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    linkUrl: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Position
                        </label>
                        <select
                            value={formData.position}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    position: e.target.value,
                                })
                            }
                            className={inputClass}
                        >
                            {["HOME", "SHOP_LIST", "DASHBOARD", "SIDEBAR"].map(
                                (p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowForm(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!formData.title.trim() || formLoading}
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

// ── Shop Types ──────────────────────────────────────────────
function ShopTypesView({setToast}) {
    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        namebn: "",
        icon: "",
        description: "",
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchTypes = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/app/shop-types");
            setTypes(res.data.shopTypes || res.data.types || []);
        } catch {
            setToast({message: "Failed to load shop types", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchTypes();
    }, [fetchTypes]);

    const openEdit = (t) => {
        setEditItem(t);
        setFormData({
            name: t.name,
            namebn: t.namebn || t.name_bn || "",
            icon: t.icon || "",
            description: t.description || "",
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        setFormLoading(true);
        try {
            if (editItem) {
                await api.request(`/admin/app/shop-types/${editItem.id}`, {
                    method: "PATCH",
                    data: formData,
                });
                setToast({message: "Updated", type: "success"});
            } else {
                await api.post("/admin/app/shop-types", formData);
                setToast({message: "Created", type: "success"});
            }
            setShowForm(false);
            setEditItem(null);
            fetchTypes();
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
        if (!confirm("Delete this shop type?")) return;
        try {
            await api.request(`/admin/app/shop-types/${id}`, {
                method: "DELETE",
            });
            setToast({message: "Deleted", type: "success"});
            fetchTypes();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => {
                        setEditItem(null);
                        setFormData({
                            name: "",
                            namebn: "",
                            icon: "",
                            description: "",
                        });
                        setShowForm(true);
                    }}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New Shop Type
                </button>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                {loading ? (
                    [...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className='h-24 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : types.length === 0 ? (
                    <p className='col-span-full text-center text-text-secondary py-12'>
                        No shop types
                    </p>
                ) : (
                    types.map((t) => (
                        <div
                            key={t.id}
                            className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10'
                        >
                            <div className='flex items-center gap-3 mb-2'>
                                <span className='text-2xl'>
                                    {t.icon || "🏪"}
                                </span>
                                <div>
                                    <h4 className='font-bold text-sm'>
                                        {t.name}
                                    </h4>
                                    {(t.namebn || t.name_bn) && (
                                        <p className='text-text-secondary text-xs'>
                                            {t.namebn || t.name_bn}
                                        </p>
                                    )}
                                </div>
                            </div>
                            {t.description && (
                                <p className='text-text-secondary text-xs mb-3'>
                                    {t.description}
                                </p>
                            )}
                            <div className='flex gap-2'>
                                <button
                                    onClick={() => openEdit(t)}
                                    className='px-3 py-1.5 rounded-lg bg-surface-light hover:bg-white/10 text-xs'
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(t.id)}
                                    className='px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs'
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <Modal
                open={showForm}
                onClose={() => setShowForm(false)}
                title={editItem ? "Edit Shop Type" : "New Shop Type"}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Name
                        </label>
                        <input
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({...formData, name: e.target.value})
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Name (Bengali)
                        </label>
                        <input
                            value={formData.namebn}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    namebn: e.target.value,
                                })
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Icon (emoji)
                        </label>
                        <input
                            value={formData.icon}
                            onChange={(e) =>
                                setFormData({...formData, icon: e.target.value})
                            }
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value,
                                })
                            }
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowForm(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!formData.name.trim() || formLoading}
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

// ── Feature Flags ───────────────────────────────────────────
function FeatureFlagsView({setToast}) {
    const [flags, setFlags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        isEnabled: false,
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchFlags = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/app/feature-flags");
            setFlags(res.data.flags || res.data.featureFlags || []);
        } catch {
            setToast({message: "Failed to load feature flags", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetchFlags();
    }, [fetchFlags]);

    const toggleFlag = async (flagId) => {
        try {
            await api.post(`/admin/app/feature-flags/${flagId}/toggle`);
            setToast({message: "Flag toggled", type: "success"});
            fetchFlags();
        } catch {
            setToast({message: "Failed to toggle", type: "error"});
        }
    };

    const handleCreate = async () => {
        setFormLoading(true);
        try {
            await api.post("/admin/app/feature-flags", formData);
            setToast({message: "Flag created", type: "success"});
            setShowForm(false);
            setFormData({name: "", description: "", isEnabled: false});
            fetchFlags();
        } catch (e) {
            setToast({
                message: e.response?.data?.message || "Failed",
                type: "error",
            });
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (flagId) => {
        if (!confirm("Delete flag?")) return;
        try {
            await api.request(`/admin/app/feature-flags/${flagId}`, {
                method: "DELETE",
            });
            setToast({message: "Deleted", type: "success"});
            fetchFlags();
        } catch {
            setToast({message: "Failed to delete", type: "error"});
        }
    };

    return (
        <div className='space-y-4'>
            <div className='flex justify-end'>
                <button
                    onClick={() => setShowForm(true)}
                    className='px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium'
                >
                    + New Flag
                </button>
            </div>
            <div className='space-y-3'>
                {loading ? (
                    [...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className='h-16 bg-surface border border-white/10 rounded-2xl animate-pulse'
                        />
                    ))
                ) : flags.length === 0 ? (
                    <p className='text-center text-text-secondary py-12'>
                        No feature flags
                    </p>
                ) : (
                    flags.map((f) => (
                        <div
                            key={f.id}
                            className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10 flex items-center justify-between'
                        >
                            <div>
                                <h4 className='font-bold text-sm'>{f.name}</h4>
                                {f.description && (
                                    <p className='text-text-secondary text-xs'>
                                        {f.description}
                                    </p>
                                )}
                            </div>
                            <div className='flex items-center gap-3'>
                                <button
                                    onClick={() => toggleFlag(f.id)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${f.isEnabled || f.is_enabled ? "bg-green-500" : "bg-gray-600"}`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${f.isEnabled || f.is_enabled ? "translate-x-6" : "translate-x-1"}`}
                                    />
                                </button>
                                <button
                                    onClick={() => handleDelete(f.id)}
                                    className='text-red-400 hover:underline text-xs'
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <Modal
                open={showForm}
                onClose={() => setShowForm(false)}
                title='New Feature Flag'
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Name
                        </label>
                        <input
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({...formData, name: e.target.value})
                            }
                            placeholder='e.g. ENABLE_NEW_CHECKOUT'
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value,
                                })
                            }
                            rows={2}
                            className={inputClass}
                        />
                    </div>
                    <div className='flex justify-end gap-3'>
                        <button
                            onClick={() => setShowForm(false)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreate}
                            disabled={!formData.name.trim() || formLoading}
                            className='px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50'
                        >
                            {formLoading ? "Creating..." : "Create"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
