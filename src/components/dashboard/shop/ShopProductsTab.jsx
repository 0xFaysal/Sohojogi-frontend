"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { SearchIcon, PlusIcon, TrashIcon } from "@/components/dashboard/shared";
import { useShopStore } from "@/store/shopStore";

export function ShopProductsTab() {
    const {
        products, productsLoading, fetchProducts,
        productCategories, fetchProductCategories,
        createProduct, updateProduct, deleteProduct,
    } = useShopStore();

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [editingProduct, setEditingProduct] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProducts({ page: 1 });
        fetchProductCategories();
    }, [fetchProducts, fetchProductCategories]);

    const productList = products || [];
    const categories = productCategories || [];

    const handleSearch = useCallback((q) => {
        setSearch(q);
        setPage(1);
        fetchProducts({ page: 1, search: q || undefined, category_id: categoryFilter || undefined });
    }, [fetchProducts, categoryFilter]);

    const handleCategoryFilter = (catId) => {
        setCategoryFilter(catId);
        setPage(1);
        fetchProducts({ page: 1, search: search || undefined, category_id: catId || undefined });
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchProducts({ page: newPage, search: search || undefined, category_id: categoryFilter || undefined });
    };

    const handleDelete = async (productId) => {
        await deleteProduct(productId);
        setShowDeleteConfirm(null);
        fetchProducts({ page, search: search || undefined, category_id: categoryFilter || undefined });
    };

    const handleSaveEdit = async () => {
        if (!editingProduct) return;
        setSaving(true);
        await updateProduct(editingProduct.id, {
            product_name: editingProduct.product_name,
            selling_price: parseFloat(editingProduct.selling_price),
            cost_price: editingProduct.cost_price ? parseFloat(editingProduct.cost_price) : undefined,
            discount_price: editingProduct.discount_price ? parseFloat(editingProduct.discount_price) : undefined,
            description: editingProduct.description,
            is_active: editingProduct.is_active,
            low_stock_threshold: parseInt(editingProduct.low_stock_threshold) || 10,
        });
        setSaving(false);
        setEditingProduct(null);
        fetchProducts({ page, search: search || undefined, category_id: categoryFilter || undefined });
    };

    return (
        <div className="space-y-6">
            {/* Search & Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        placeholder="Search products by name, SKU, barcode..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                        <SearchIcon />
                    </div>
                </div>
                <select
                    value={categoryFilter}
                    onChange={(e) => handleCategoryFilter(e.target.value)}
                    className="px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
            </div>

            {/* Stats Bar */}
            <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-text-secondary">
                    Total: <strong className="text-text">{productList.length}</strong> products
                </span>
                <span className="text-text-secondary">
                    Low Stock: <strong className="text-red-400">{productList.filter(p => p.is_low_stock).length}</strong>
                </span>
                <span className="text-text-secondary">
                    Inactive: <strong className="text-yellow-400">{productList.filter(p => !p.is_active).length}</strong>
                </span>
            </div>

            {/* Loading */}
            {productsLoading && productList.length === 0 && (
                <div className="bg-surface rounded-2xl border border-white/10 p-6">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="py-4 border-b border-white/5 animate-pulse flex items-center gap-4">
                            <div className="w-12 h-12 bg-surface-light rounded-xl" />
                            <div className="flex-1">
                                <div className="h-4 bg-surface-light rounded w-40 mb-2" />
                                <div className="h-3 bg-surface-light rounded w-60" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Products Table */}
            {productList.length > 0 && (
                <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                    <th className="p-4 font-medium">Product</th>
                                    <th className="p-4 font-medium">SKU / Barcode</th>
                                    <th className="p-4 font-medium">Price</th>
                                    <th className="p-4 font-medium">Stock</th>
                                    <th className="p-4 font-medium">Category</th>
                                    <th className="p-4 font-medium">Status</th>
                                    <th className="p-4 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productList.map((product) => {
                                    const price = parseFloat(product.selling_price) || 0;
                                    const discountPrice = parseFloat(product.discount_price) || 0;
                                    const hasDiscount = discountPrice > 0 && discountPrice < price;

                                    return (
                                        <tr key={product.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-surface-light flex items-center justify-center overflow-hidden">
                                                        {product.primary_image ? (
                                                            <Image src={product.primary_image} alt="" width={40} height={40} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-lg">📦</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{product.product_name}</p>
                                                        <p className="text-text-secondary text-xs">{product.product_code}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-text-secondary">
                                                <p>{product.sku || "—"}</p>
                                                <p className="text-xs">{product.barcode || "—"}</p>
                                            </td>
                                            <td className="p-4">
                                                <p className="font-medium">৳{(hasDiscount ? discountPrice : price).toLocaleString()}</p>
                                                {hasDiscount && <p className="text-text-secondary text-xs line-through">৳{price.toLocaleString()}</p>}
                                            </td>
                                            <td className="p-4">
                                                <span className={`font-medium ${product.is_low_stock ? "text-red-400" : ""}`}>
                                                    {product.stock_quantity ?? "—"}
                                                </span>
                                                {product.is_low_stock && <p className="text-red-400 text-xs">Low stock</p>}
                                            </td>
                                            <td className="p-4 text-sm text-text-secondary">{product.category_name || "—"}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${product.is_active ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                                                    {product.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setEditingProduct({ ...product })}
                                                        className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30 transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => setShowDeleteConfirm(product)}
                                                        className="p-1 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Empty */}
            {!productsLoading && productList.length === 0 && (
                <div className="text-center py-12 bg-surface rounded-2xl border border-white/10">
                    <p className="text-4xl mb-3">📦</p>
                    <p className="text-text-secondary mb-4">No products found</p>
                    <p className="text-text-secondary text-sm">Add your first product to get started with POS</p>
                </div>
            )}

            {/* Pagination */}
            {productList.length > 0 && (
                <div className="flex justify-center gap-2">
                    <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1} className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors">Previous</button>
                    <span className="px-4 py-2 text-text-secondary text-sm">Page {page}</span>
                    <button onClick={() => handlePageChange(page + 1)} disabled={productList.length < 20} className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors">Next</button>
                </div>
            )}

            {/* Edit Modal */}
            {editingProduct && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4">
                    <div className="bg-surface rounded-2xl p-6 w-full max-w-lg border border-white/10 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold mb-6">Edit Product</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-text-secondary text-sm block mb-2">Product Name</label>
                                <input type="text" value={editingProduct.product_name} onChange={(e) => setEditingProduct({ ...editingProduct, product_name: e.target.value })} className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">Selling Price (৳)</label>
                                    <input type="number" value={editingProduct.selling_price || ""} onChange={(e) => setEditingProduct({ ...editingProduct, selling_price: e.target.value })} className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">Discount Price (৳)</label>
                                    <input type="number" value={editingProduct.discount_price || ""} onChange={(e) => setEditingProduct({ ...editingProduct, discount_price: e.target.value })} className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-text-secondary text-sm block mb-2">Description</label>
                                <textarea rows={2} value={editingProduct.description || ""} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none" />
                            </div>
                            <div className="flex items-center justify-between p-3 bg-surface-light rounded-xl">
                                <span className="text-sm">Active</span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" checked={editingProduct.is_active} onChange={() => setEditingProduct({ ...editingProduct, is_active: !editingProduct.is_active })} />
                                    <div className="w-9 h-5 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                                </label>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setEditingProduct(null)} className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors">Cancel</button>
                            <button onClick={handleSaveEdit} disabled={saving} className="flex-1 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4">
                    <div className="bg-surface rounded-2xl p-6 w-full max-w-sm border border-white/10">
                        <h3 className="text-xl font-bold mb-4">Delete Product</h3>
                        <p className="text-text-secondary mb-6">
                            Are you sure you want to delete <strong>{showDeleteConfirm.product_name}</strong>? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors">Cancel</button>
                            <button onClick={() => handleDelete(showDeleteConfirm.id)} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
