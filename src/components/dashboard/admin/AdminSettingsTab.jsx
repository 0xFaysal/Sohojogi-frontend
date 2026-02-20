"use client";

import {useState, useEffect, useCallback} from "react";
import api from "@/services/api";
import {XIcon} from "@/components/dashboard/shared";

// ── Sub-tab nav ─────────────────────────────────────────────
const SECTIONS = [
    {id: "general", label: "General", icon: "⚙️"},
    {id: "tiers", label: "Tiers", icon: "🏷️"},
    {id: "payments", label: "Payments", icon: "💳"},
    {id: "health", label: "System Health", icon: "🩺"},
];

// ── Shared bits ─────────────────────────────────────────────
function Modal({open, onClose, title, children, wide}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div
                className={`relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}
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
            className={`fixed top-6 right-6 z-[60] px-5 py-3 rounded-xl border ${bg} shadow-lg`}
        >
            {message}
        </div>
    );
}

const inputClass =
    "w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm";

function formatAmount(v) {
    return v == null ? "—" : `৳${Number(v).toLocaleString("en-BD")}`;
}

// ═══════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════
export function AdminSettingsTab() {
    const [section, setSection] = useState("general");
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

            {/* Sub-tab nav */}
            <div className='flex flex-wrap gap-2'>
                {SECTIONS.map((s) => (
                    <button
                        key={s.id}
                        onClick={() => setSection(s.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                            section === s.id
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                        }`}
                    >
                        <span>{s.icon}</span> {s.label}
                    </button>
                ))}
            </div>

            {section === "general" && <GeneralSettings setToast={setToast} />}
            {section === "tiers" && <TierSettings setToast={setToast} />}
            {section === "payments" && <PaymentSettings setToast={setToast} />}
            {section === "health" && <SystemHealth />}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// General Settings
// ═══════════════════════════════════════════════════════════════
function GeneralSettings({setToast}) {
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [edits, setEdits] = useState({});

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/settings");
            setSettings(res.data);
        } catch {
            setToast({message: "Failed to load settings", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetch();
    }, [fetch]);

    const handleEdit = (key, value) => {
        setEdits((prev) => ({...prev, [key]: value}));
    };

    const handleSave = async () => {
        if (Object.keys(edits).length === 0) return;
        setSaving(true);
        try {
            const payload = Object.entries(edits).map(([key, value]) => ({
                key,
                value,
            }));
            await api.put("/admin/settings", {settings: payload});
            setToast({message: "Settings updated", type: "success"});
            setEdits({});
            fetch();
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Save failed",
                type: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10 space-y-4'>
                {[...Array(5)].map((_, i) => (
                    <div
                        key={i}
                        className='h-14 bg-white/5 rounded-xl animate-pulse'
                    />
                ))}
            </div>
        );
    }

    if (!settings || Object.keys(settings).length === 0) {
        return (
            <div className='dashboard-card bg-surface rounded-2xl p-12 border border-white/10 text-center text-text-secondary'>
                No system settings configured yet.
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            {Object.entries(settings).map(([category, items]) => (
                <div
                    key={category}
                    className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'
                >
                    <h3 className='font-semibold text-lg mb-4 capitalize'>
                        {category.replace(/_/g, " ")} Settings
                    </h3>
                    <div className='space-y-3'>
                        {items.map((item) => {
                            const editedValue = edits[item.key];
                            const currentValue =
                                editedValue !== undefined
                                    ? editedValue
                                    : item.value;
                            return (
                                <div
                                    key={item.key}
                                    className='flex items-center justify-between p-4 bg-surface-light rounded-xl gap-4'
                                >
                                    <div className='flex-1 min-w-0'>
                                        <p className='font-medium text-sm'>
                                            {item.key
                                                .split(".")
                                                .slice(1)
                                                .join(" ")
                                                .replace(/_/g, " ")}
                                        </p>
                                        {item.description && (
                                            <p className='text-text-secondary text-xs mt-0.5'>
                                                {item.description}
                                            </p>
                                        )}
                                    </div>
                                    {item.type === "boolean" ? (
                                        <label className='relative inline-flex items-center cursor-pointer shrink-0'>
                                            <input
                                                type='checkbox'
                                                className='sr-only peer'
                                                checked={!!currentValue}
                                                onChange={(e) =>
                                                    handleEdit(
                                                        item.key,
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500" />
                                        </label>
                                    ) : item.type === "number" ||
                                      item.type === "integer" ? (
                                        <input
                                            type='number'
                                            value={currentValue ?? ""}
                                            onChange={(e) =>
                                                handleEdit(
                                                    item.key,
                                                    Number(e.target.value),
                                                )
                                            }
                                            className='w-32 px-3 py-2 bg-background border border-white/10 rounded-xl text-right text-sm focus:border-red-500 focus:outline-none'
                                        />
                                    ) : (
                                        <input
                                            type='text'
                                            value={currentValue ?? ""}
                                            onChange={(e) =>
                                                handleEdit(
                                                    item.key,
                                                    e.target.value,
                                                )
                                            }
                                            className='w-48 px-3 py-2 bg-background border border-white/10 rounded-xl text-sm focus:border-red-500 focus:outline-none'
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}

            {Object.keys(edits).length > 0 && (
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={() => setEdits({})}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                    >
                        Discard Changes
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className='px-6 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50 transition-colors'
                    >
                        {saving
                            ? "Saving..."
                            : `Save ${Object.keys(edits).length} Change(s)`}
                    </button>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// Tier Configuration
// ═══════════════════════════════════════════════════════════════
function TierSettings({setToast}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editTier, setEditTier] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({});

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/settings/tiers");
            setData(res.data);
        } catch {
            setToast({message: "Failed to load tier config", type: "error"});
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetch();
    }, [fetch]);

    const openEdit = (tier) => {
        setEditTier(tier);
        setForm({
            name: tier.name,
            priceMonthly: tier.pricing?.monthly ?? 0,
            priceYearly: tier.pricing?.yearly ?? 0,
            isActive: tier.isActive,
        });
    };

    const handleSave = async () => {
        if (!editTier) return;
        setSaving(true);
        try {
            await api.put(`/admin/settings/tiers/${editTier.type}`, form);
            setToast({
                message: `Tier ${editTier.type} updated`,
                type: "success",
            });
            setEditTier(null);
            fetch();
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Update failed",
                type: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className='h-44 bg-white/5 rounded-2xl animate-pulse'
                    />
                ))}
            </div>
        );
    }

    const tiers = data?.tiers || [];

    return (
        <>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {tiers.map((tier) => (
                    <div
                        key={tier.type}
                        className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                    >
                        <div className='flex items-center justify-between mb-3'>
                            <div className='flex items-center gap-3'>
                                <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold ${
                                        tier.isActive
                                            ? "bg-green-500/20 text-green-400"
                                            : "bg-gray-500/20 text-gray-400"
                                    }`}
                                >
                                    {tier.type?.charAt(0) || "?"}
                                </div>
                                <div>
                                    <h4 className='font-semibold'>
                                        {tier.name}
                                    </h4>
                                    <span
                                        className={`text-xs ${tier.isActive ? "text-green-400" : "text-gray-500"}`}
                                    >
                                        {tier.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => openEdit(tier)}
                                className='px-3 py-1.5 text-xs bg-surface-light hover:bg-white/10 rounded-lg transition-colors'
                            >
                                Edit
                            </button>
                        </div>
                        <div className='grid grid-cols-2 gap-3 text-sm'>
                            <div className='bg-background rounded-lg p-2.5'>
                                <p className='text-text-secondary text-xs'>
                                    Monthly
                                </p>
                                <p className='font-medium'>
                                    {formatAmount(tier.pricing?.monthly)}
                                </p>
                            </div>
                            <div className='bg-background rounded-lg p-2.5'>
                                <p className='text-text-secondary text-xs'>
                                    Yearly
                                </p>
                                <p className='font-medium'>
                                    {formatAmount(tier.pricing?.yearly)}
                                </p>
                            </div>
                        </div>
                        <div className='mt-3 flex items-center gap-2 text-sm text-text-secondary'>
                            <span>🏪</span> {tier.activeShops || 0} active shops
                        </div>
                        {tier.features && typeof tier.features === "object" && (
                            <div className='mt-3 flex flex-wrap gap-1.5'>
                                {Object.entries(tier.features)
                                    .filter(([, v]) => v)
                                    .map(([k]) => (
                                        <span
                                            key={k}
                                            className='px-2 py-0.5 bg-blue-500/10 text-blue-400 text-xs rounded-full'
                                        >
                                            {k.replace(/_/g, " ")}
                                        </span>
                                    ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Edit Tier Modal */}
            <Modal
                open={!!editTier}
                onClose={() => setEditTier(null)}
                title={`Edit Tier — ${editTier?.name}`}
            >
                <div className='space-y-4'>
                    <div>
                        <label className='block text-sm text-text-secondary mb-1'>
                            Tier Name
                        </label>
                        <input
                            value={form.name || ""}
                            onChange={(e) =>
                                setForm({...form, name: e.target.value})
                            }
                            className={inputClass}
                        />
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-sm text-text-secondary mb-1'>
                                Monthly Price
                            </label>
                            <input
                                type='number'
                                value={form.priceMonthly ?? ""}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        priceMonthly: Number(e.target.value),
                                    })
                                }
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className='block text-sm text-text-secondary mb-1'>
                                Yearly Price
                            </label>
                            <input
                                type='number'
                                value={form.priceYearly ?? ""}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        priceYearly: Number(e.target.value),
                                    })
                                }
                                className={inputClass}
                            />
                        </div>
                    </div>
                    <div className='flex items-center gap-3'>
                        <label className='relative inline-flex items-center cursor-pointer'>
                            <input
                                type='checkbox'
                                className='sr-only peer'
                                checked={!!form.isActive}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        isActive: e.target.checked,
                                    })
                                }
                            />
                            <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500" />
                        </label>
                        <span className='text-sm'>Active</span>
                    </div>
                    <div className='flex justify-end gap-3 pt-2'>
                        <button
                            onClick={() => setEditTier(null)}
                            className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className='px-6 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50 transition-colors'
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

// ═══════════════════════════════════════════════════════════════
// Payment Settings
// ═══════════════════════════════════════════════════════════════
function PaymentSettings({setToast}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [edits, setEdits] = useState({});
    const [methodEdits, setMethodEdits] = useState({});

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/settings/payments");
            setData(res.data);
        } catch {
            setToast({
                message: "Failed to load payment settings",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    }, [setToast]);

    useEffect(() => {
        fetch();
    }, [fetch]);

    const handleSave = async () => {
        if (
            Object.keys(edits).length === 0 &&
            Object.keys(methodEdits).length === 0
        )
            return;
        setSaving(true);
        try {
            const payload = {};
            if (Object.keys(edits).length > 0) {
                payload.paymentSettings = Object.entries(edits).map(
                    ([key, value]) => ({key, value}),
                );
            }
            if (Object.keys(methodEdits).length > 0) {
                payload.methodUpdates = Object.entries(methodEdits).map(
                    ([id, isActive]) => ({id, isActive}),
                );
            }
            await api.put("/admin/settings/payments", payload);
            setToast({message: "Payment settings updated", type: "success"});
            setEdits({});
            setMethodEdits({});
            fetch();
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Save failed",
                type: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10 space-y-4'>
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className='h-14 bg-white/5 rounded-xl animate-pulse'
                    />
                ))}
            </div>
        );
    }

    const hasEdits =
        Object.keys(edits).length > 0 || Object.keys(methodEdits).length > 0;

    return (
        <div className='space-y-6'>
            {/* Payment Settings */}
            {data?.settings?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-4'>
                        Payment Configuration
                    </h3>
                    <div className='space-y-3'>
                        {data.settings.map((s) => {
                            const v =
                                edits[s.key] !== undefined
                                    ? edits[s.key]
                                    : s.value;
                            return (
                                <div
                                    key={s.key}
                                    className='flex items-center justify-between p-4 bg-surface-light rounded-xl gap-4'
                                >
                                    <div className='flex-1 min-w-0'>
                                        <p className='font-medium text-sm'>
                                            {s.key
                                                .split(".")
                                                .slice(1)
                                                .join(" ")
                                                .replace(/_/g, " ")}
                                        </p>
                                        {s.description && (
                                            <p className='text-text-secondary text-xs mt-0.5'>
                                                {s.description}
                                            </p>
                                        )}
                                    </div>
                                    {s.type === "boolean" ? (
                                        <label className='relative inline-flex items-center cursor-pointer shrink-0'>
                                            <input
                                                type='checkbox'
                                                className='sr-only peer'
                                                checked={!!v}
                                                onChange={(e) =>
                                                    setEdits({
                                                        ...edits,
                                                        [s.key]:
                                                            e.target.checked,
                                                    })
                                                }
                                            />
                                            <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500" />
                                        </label>
                                    ) : (
                                        <input
                                            type={
                                                s.type === "number" ||
                                                s.type === "integer"
                                                    ? "number"
                                                    : "text"
                                            }
                                            value={v ?? ""}
                                            onChange={(e) =>
                                                setEdits({
                                                    ...edits,
                                                    [s.key]:
                                                        s.type === "number"
                                                            ? Number(
                                                                  e.target
                                                                      .value,
                                                              )
                                                            : e.target.value,
                                                })
                                            }
                                            className='w-40 px-3 py-2 bg-background border border-white/10 rounded-xl text-right text-sm focus:border-red-500 focus:outline-none'
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Payment Methods */}
            {data?.methods?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-4'>
                        Payment Methods
                    </h3>
                    <div className='space-y-3'>
                        {data.methods.map((m) => {
                            const isActive =
                                methodEdits[m.id] !== undefined
                                    ? methodEdits[m.id]
                                    : m.isActive;
                            return (
                                <div
                                    key={m.id}
                                    className='flex items-center justify-between p-4 bg-surface-light rounded-xl'
                                >
                                    <div className='flex items-center gap-3'>
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${isActive ? "bg-green-500/20" : "bg-gray-500/20"}`}
                                        >
                                            💳
                                        </div>
                                        <div>
                                            <p className='font-medium'>
                                                {m.name}
                                            </p>
                                            <p className='text-text-secondary text-xs'>
                                                {m.code}
                                            </p>
                                        </div>
                                    </div>
                                    <label className='relative inline-flex items-center cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            className='sr-only peer'
                                            checked={!!isActive}
                                            onChange={(e) =>
                                                setMethodEdits({
                                                    ...methodEdits,
                                                    [m.id]: e.target.checked,
                                                })
                                            }
                                        />
                                        <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500" />
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {hasEdits && (
                <div className='flex justify-end gap-3'>
                    <button
                        onClick={() => {
                            setEdits({});
                            setMethodEdits({});
                        }}
                        className='px-4 py-2 rounded-xl bg-surface-light hover:bg-white/10 text-sm transition-colors'
                    >
                        Discard
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className='px-6 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium disabled:opacity-50 transition-colors'
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// System Health
// ═══════════════════════════════════════════════════════════════
function SystemHealth() {
    const [health, setHealth] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/settings/health");
            setHealth(res.data);
        } catch {
            /* silent */
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetch();
    }, [fetch]);

    if (loading) {
        return (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className='h-40 bg-white/5 rounded-2xl animate-pulse'
                    />
                ))}
            </div>
        );
    }

    if (!health) {
        return (
            <div className='text-center text-text-secondary py-12'>
                Unable to retrieve system health.
            </div>
        );
    }

    const statusColor =
        health.status === "healthy"
            ? "text-green-400 bg-green-500/20"
            : "text-red-400 bg-red-500/20";

    return (
        <div className='space-y-6'>
            {/* Status banner */}
            <div
                className={`dashboard-card rounded-2xl p-5 border border-white/10 flex items-center gap-4 ${statusColor}`}
            >
                <span className='text-3xl'>
                    {health.status === "healthy" ? "✅" : "⚠️"}
                </span>
                <div>
                    <h3 className='font-bold text-lg capitalize'>
                        {health.status}
                    </h3>
                    <p className='text-sm opacity-80'>
                        DB response:{" "}
                        {health.checks?.database?.responseTime ?? "?"}ms
                    </p>
                </div>
                <button
                    onClick={fetch}
                    className='ml-auto px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors'
                >
                    Refresh
                </button>
            </div>

            {/* Stats grid */}
            <div className='grid grid-cols-2 lg:grid-cols-5 gap-4'>
                {[
                    {
                        label: "Users",
                        value: health.statistics?.users,
                        icon: "👤",
                    },
                    {
                        label: "Shops",
                        value: health.statistics?.shops,
                        icon: "🏪",
                    },
                    {label: "Dues", value: health.statistics?.dues, icon: "📋"},
                    {
                        label: "Payments",
                        value: health.statistics?.payments,
                        icon: "💰",
                    },
                    {
                        label: "Disputes",
                        value: health.statistics?.disputes,
                        icon: "⚖️",
                    },
                ].map((s) => (
                    <div
                        key={s.label}
                        className='dashboard-card bg-surface rounded-2xl p-4 border border-white/10 text-center'
                    >
                        <span className='text-2xl'>{s.icon}</span>
                        <p className='text-xl font-bold mt-1'>
                            {(s.value ?? 0).toLocaleString()}
                        </p>
                        <p className='text-text-secondary text-xs'>{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Active sessions & 24h activity */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-3'>Active Sessions</h4>
                    <div className='space-y-2'>
                        {[
                            {
                                label: "Admin sessions",
                                value: health.activeSessions?.admins,
                            },
                            {
                                label: "Shop sessions",
                                value: health.activeSessions?.shops,
                            },
                            {
                                label: "User sessions",
                                value: health.activeSessions?.users,
                            },
                        ].map((s) => (
                            <div
                                key={s.label}
                                className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                            >
                                <span className='text-sm'>{s.label}</span>
                                <span className='font-bold'>
                                    {s.value ?? 0}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-3'>Last 24 Hours</h4>
                    <div className='space-y-2'>
                        {[
                            {
                                label: "New Users",
                                value: health.last24Hours?.newUsers,
                            },
                            {
                                label: "New Shops",
                                value: health.last24Hours?.newShops,
                            },
                            {
                                label: "New Dues",
                                value: health.last24Hours?.newDues,
                            },
                            {
                                label: "New Payments",
                                value: health.last24Hours?.newPayments,
                            },
                            {
                                label: "New Disputes",
                                value: health.last24Hours?.newDisputes,
                            },
                        ].map((s) => (
                            <div
                                key={s.label}
                                className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                            >
                                <span className='text-sm'>{s.label}</span>
                                <span className='font-bold'>
                                    {s.value ?? 0}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {health.alerts?.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <h4 className='font-semibold mb-3'>System Alerts</h4>
                    <div className='space-y-2'>
                        {health.alerts.map((a, i) => (
                            <div
                                key={i}
                                className={`flex items-center gap-3 p-3 rounded-xl ${
                                    a.type === "warning"
                                        ? "bg-yellow-500/10 text-yellow-400"
                                        : "bg-blue-500/10 text-blue-400"
                                }`}
                            >
                                <span>
                                    {a.type === "warning" ? "⚠️" : "ℹ️"}
                                </span>
                                <span className='text-sm'>{a.message}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
