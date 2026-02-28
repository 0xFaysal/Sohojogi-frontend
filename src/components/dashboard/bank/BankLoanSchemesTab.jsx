"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { SearchIcon, EyeIcon, CheckIcon, XIcon } from "@/components/dashboard/shared";

// Modal for creating/editing loan product
const LoanProductModal = ({ isOpen, onClose, product, onSave }) => {
    const [formData, setFormData] = useState({
        product_name: "",
        product_code: "",
        description: "",
        min_amount: "",
        max_amount: "",
        interest_rate: "",
        interest_type: "FLAT",
        min_tenure_months: "",
        max_tenure_months: "",
        processing_fee_percent: 0,
        processing_fee_fixed: 0,
        min_credit_score: 500,
        min_age: 18,
        max_age: 60,
        required_documents: [],
        is_active: true
    });
    const [saving, setSaving] = useState(false);
    const [newDocument, setNewDocument] = useState("");

    useEffect(() => {
        if (product) {
            setFormData({
                product_name: product.product_name || "",
                product_code: product.product_code || "",
                description: product.description || "",
                min_amount: product.min_amount || "",
                max_amount: product.max_amount || "",
                interest_rate: product.interest_rate || "",
                interest_type: product.interest_type || "FLAT",
                min_tenure_months: product.min_tenure_months || "",
                max_tenure_months: product.max_tenure_months || "",
                processing_fee_percent: product.processing_fee_percent || 0,
                processing_fee_fixed: product.processing_fee_fixed || 0,
                min_credit_score: product.min_credit_score || 500,
                min_age: product.min_age || 18,
                max_age: product.max_age || 60,
                required_documents: product.required_documents || [],
                is_active: product.is_active !== undefined ? product.is_active : true
            });
        } else {
            setFormData({
                product_name: "",
                product_code: "",
                description: "",
                min_amount: "",
                max_amount: "",
                interest_rate: "",
                interest_type: "FLAT",
                min_tenure_months: "",
                max_tenure_months: "",
                processing_fee_percent: 0,
                processing_fee_fixed: 0,
                min_credit_score: 500,
                min_age: 18,
                max_age: 60,
                required_documents: [],
                is_active: true
            });
        }
    }, [product, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            if (product) {
                await api.put(`/bank/loan-products/${product.id}`, formData);
            } else {
                await api.post("/bank/loan-products", formData);
            }
            onSave();
            onClose();
        } catch (err) {
            console.error("Error saving loan product:", err);
            alert(err.response?.data?.message || "Failed to save loan product");
        } finally {
            setSaving(false);
        }
    };

    const addDocument = () => {
        if (newDocument.trim() && !formData.required_documents.includes(newDocument.trim())) {
            setFormData(prev => ({
                ...prev,
                required_documents: [...prev.required_documents, newDocument.trim()]
            }));
            setNewDocument("");
        }
    };

    const removeDocument = (doc) => {
        setFormData(prev => ({
            ...prev,
            required_documents: prev.required_documents.filter(d => d !== doc)
        }));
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
                        {product ? "Edit Loan Product" : "Create New Loan Product"}
                    </h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-lg bg-surface-light flex items-center justify-center hover:bg-white/10">
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Product Name *</label>
                            <input
                                type="text"
                                value={formData.product_name}
                                onChange={(e) => setFormData(prev => ({ ...prev, product_name: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Product Code *</label>
                            <input
                                type="text"
                                value={formData.product_code}
                                onChange={(e) => setFormData(prev => ({ ...prev, product_code: e.target.value.toUpperCase() }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                                disabled={!!product}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
                            rows={3}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Min Amount (৳) *</label>
                            <input
                                type="number"
                                value={formData.min_amount}
                                onChange={(e) => setFormData(prev => ({ ...prev, min_amount: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Max Amount (৳) *</label>
                            <input
                                type="number"
                                value={formData.max_amount}
                                onChange={(e) => setFormData(prev => ({ ...prev, max_amount: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Interest Rate (%) *</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.interest_rate}
                                onChange={(e) => setFormData(prev => ({ ...prev, interest_rate: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Interest Type *</label>
                            <select
                                value={formData.interest_type}
                                onChange={(e) => setFormData(prev => ({ ...prev, interest_type: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            >
                                <option value="FLAT">Flat Rate</option>
                                <option value="REDUCING">Reducing Balance</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Min Tenure (months) *</label>
                            <input
                                type="number"
                                value={formData.min_tenure_months}
                                onChange={(e) => setFormData(prev => ({ ...prev, min_tenure_months: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Max Tenure (months) *</label>
                            <input
                                type="number"
                                value={formData.max_tenure_months}
                                onChange={(e) => setFormData(prev => ({ ...prev, max_tenure_months: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Processing Fee (%)</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.processing_fee_percent}
                                onChange={(e) => setFormData(prev => ({ ...prev, processing_fee_percent: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Fixed Processing Fee (৳)</label>
                            <input
                                type="number"
                                value={formData.processing_fee_fixed}
                                onChange={(e) => setFormData(prev => ({ ...prev, processing_fee_fixed: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Min Credit Score *</label>
                            <input
                                type="number"
                                value={formData.min_credit_score}
                                onChange={(e) => setFormData(prev => ({ ...prev, min_credit_score: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                                min={300}
                                max={850}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Min Age</label>
                            <input
                                type="number"
                                value={formData.min_age}
                                onChange={(e) => setFormData(prev => ({ ...prev, min_age: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-text-secondary mb-1">Max Age</label>
                            <input
                                type="number"
                                value={formData.max_age}
                                onChange={(e) => setFormData(prev => ({ ...prev, max_age: e.target.value }))}
                                className="w-full px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-text-secondary mb-2">Required Documents</label>
                        <div className="flex gap-2 mb-3">
                            <input
                                type="text"
                                value={newDocument}
                                onChange={(e) => setNewDocument(e.target.value)}
                                placeholder="Add document requirement..."
                                className="flex-1 px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={addDocument}
                                className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                            >
                                Add
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {formData.required_documents.map((doc, idx) => (
                                <span key={idx} className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-sm flex items-center gap-2">
                                    {doc}
                                    <button
                                        type="button"
                                        onClick={() => removeDocument(doc)}
                                        className="hover:text-red-400"
                                    >
                                        ✕
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={formData.is_active}
                            onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                            className="w-4 h-4 rounded"
                        />
                        <label htmlFor="is_active" className="text-sm">Product is active and visible to users</label>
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
                            {saving ? "Saving..." : (product ? "Update Product" : "Create Product")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export function BankLoanSchemesTab() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [filter, setFilter] = useState("all"); // all, active, inactive

    useEffect(() => {
        fetchProducts();
    }, [filter]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filter !== "all") {
                params.append("is_active", filter === "active");
            }
            const response = await api.get(`/bank/loan-products?${params}`);
            setProducts(response.data?.data?.products || []);
        } catch (err) {
            console.error("Error fetching products:", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (product) => {
        try {
            await api.patch(`/bank/loan-products/${product.id}/toggle`);
            fetchProducts();
        } catch (err) {
            console.error("Error toggling status:", err);
            alert("Failed to change status");
        }
    };

    const deleteProduct = async (product) => {
        if (!confirm(`Are you sure you want to delete "${product.product_name}"?`)) return;
        
        try {
            await api.delete(`/bank/loan-products/${product.id}`);
            fetchProducts();
        } catch (err) {
            console.error("Error deleting product:", err);
            alert(err.response?.data?.message || "Failed to delete product");
        }
    };

    const formatCurrency = (amount) => {
        const num = parseFloat(amount || 0);
        if (num >= 100000) return `৳${(num / 100000).toFixed(0)}L`;
        if (num >= 1000) return `৳${(num / 1000).toFixed(0)}K`;
        return `৳${num}`;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold">Loan Products</h2>
                    <p className="text-text-secondary">Create and manage loan schemes that users can apply for</p>
                </div>
                <div className="flex gap-3">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                    >
                        <option value="all">All Products</option>
                        <option value="active">Active Only</option>
                        <option value="inactive">Inactive Only</option>
                    </select>
                    <button
                        onClick={() => {
                            setEditingProduct(null);
                            setShowModal(true);
                        }}
                        className="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600"
                    >
                        + New Product
                    </button>
                </div>
            </div>

            {/* Products Grid */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : products.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                        <div key={product.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-semibold text-lg">{product.product_name}</h3>
                                    <p className="text-text-secondary text-sm">{product.product_code}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    product.is_active 
                                        ? "bg-green-500/20 text-green-400" 
                                        : "bg-gray-500/20 text-gray-400"
                                }`}>
                                    {product.is_active ? "Active" : "Inactive"}
                                </span>
                            </div>

                            <p className="text-text-secondary text-sm mb-4 line-clamp-2">
                                {product.description || "No description provided"}
                            </p>

                            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                                <div className="p-3 bg-surface-light rounded-lg">
                                    <p className="text-text-secondary">Amount Range</p>
                                    <p className="font-medium">{formatCurrency(product.min_amount)} - {formatCurrency(product.max_amount)}</p>
                                </div>
                                <div className="p-3 bg-surface-light rounded-lg">
                                    <p className="text-text-secondary">Interest</p>
                                    <p className="font-medium">{product.interest_rate}% ({product.interest_type})</p>
                                </div>
                                <div className="p-3 bg-surface-light rounded-lg">
                                    <p className="text-text-secondary">Tenure</p>
                                    <p className="font-medium">{product.min_tenure_months}-{product.max_tenure_months} months</p>
                                </div>
                                <div className="p-3 bg-surface-light rounded-lg">
                                    <p className="text-text-secondary">Min Score</p>
                                    <p className="font-medium">{product.min_credit_score}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between text-sm text-text-secondary mb-4">
                                <span>{product.applications_count || 0} applications</span>
                                <span>{product.active_loans_count || 0} active loans</span>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        setEditingProduct(product);
                                        setShowModal(true);
                                    }}
                                    className="flex-1 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => toggleStatus(product)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium ${
                                        product.is_active
                                            ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                                            : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                                    }`}
                                >
                                    {product.is_active ? "Deactivate" : "Activate"}
                                </button>
                                <button
                                    onClick={() => deleteProduct(product)}
                                    className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30"
                                >
                                    🗑
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-surface rounded-2xl border border-white/10">
                    <div className="text-4xl mb-4">📋</div>
                    <h3 className="font-semibold text-lg mb-2">No Loan Products</h3>
                    <p className="text-text-secondary mb-4">Create your first loan scheme to get started</p>
                    <button
                        onClick={() => {
                            setEditingProduct(null);
                            setShowModal(true);
                        }}
                        className="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600"
                    >
                        Create Loan Product
                    </button>
                </div>
            )}

            {/* Modal */}
            <LoanProductModal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingProduct(null);
                }}
                product={editingProduct}
                onSave={fetchProducts}
            />
        </div>
    );
}
