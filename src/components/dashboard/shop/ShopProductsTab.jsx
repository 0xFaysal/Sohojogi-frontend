"use client";

import {useState, useCallback, useEffect, useRef} from "react";
import Image from "next/image";
import {SearchIcon, PlusIcon, TrashIcon} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";
import JsBarcode from "jsbarcode";
import {jsPDF} from "jspdf";
import {toast} from "react-toastify";

// ─── Icons ──────────────────────────────────────────────────
const EditIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
        />
    </svg>
);
const BarcodeIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M3 4h1v16H3V4zm3 0h1v16H6V4zm3 0h2v16H9V4zm4 0h1v16h-1V4zm3 0h2v16h-2V4zm4 0h1v16h-1V4z'
        />
    </svg>
);
const DownloadIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'
        />
    </svg>
);
const CloneIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
        />
    </svg>
);
const StockIcon = () => (
    <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
        />
    </svg>
);
const CloseIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);

// ─── Barcode utilities ──────────────────────────────────────
function generateBarcodeDataUrl(value, opts = {}) {
    try {
        const canvas = document.createElement("canvas");
        JsBarcode(canvas, String(value), {
            format: opts.format || "CODE128",
            width: opts.width || 2,
            height: opts.height || 60,
            displayValue: opts.displayValue !== false,
            fontSize: 14,
            margin: 10,
            background: "#ffffff",
        });
        return canvas.toDataURL("image/png");
    } catch {
        return null;
    }
}

function downloadBarcodeImage(value, productName) {
    const dataUrl = generateBarcodeDataUrl(value, {height: 80, width: 3});
    if (!dataUrl) return toast.error("Failed to generate barcode image");
    const link = document.createElement("a");
    link.download = `barcode_${productName || value}.png`;
    link.href = dataUrl;
    link.click();
}

function generateBarcodePDF(products, title = "Product Barcodes") {
    if (!products.length) return toast.error("No products selected");
    const doc = new jsPDF({orientation: "portrait", unit: "mm", format: "a4"});
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const colCount = 3;
    const labelW = 58;
    const labelH = 35;
    const marginX = (pageW - colCount * labelW) / 2;
    const startY = 18;
    const gapY = 5;
    let col = 0;
    let row = 0;

    doc.setFontSize(14);
    doc.text(title, pageW / 2, 10, {align: "center"});

    products.forEach((p) => {
        const x = marginX + col * labelW;
        const y = startY + row * (labelH + gapY);

        if (y + labelH > pageH - 10) {
            doc.addPage();
            doc.setFontSize(14);
            doc.text(title, pageW / 2, 10, {align: "center"});
            row = 0;
            col = 0;
        }

        const xNow = marginX + col * labelW;
        const yNow = startY + row * (labelH + gapY);

        doc.setFontSize(8);
        doc.text(
            (p.product_name || "").substring(0, 28),
            xNow + labelW / 2,
            yNow + 3,
            {align: "center"},
        );

        doc.setFontSize(7);
        const price = `Price: ${parseFloat(p.discount_price || p.selling_price || 0).toLocaleString()} BDT`;
        doc.text(price, xNow + labelW / 2, yNow + 7, {align: "center"});

        const barcodeVal = p.barcode || p.product_code || p.sku || `P${p.id}`;
        const dataUrl = generateBarcodeDataUrl(barcodeVal, {
            height: 50,
            width: 2,
        });
        if (dataUrl) {
            doc.addImage(dataUrl, "PNG", xNow + 4, yNow + 9, labelW - 8, 22);
        }

        col++;
        if (col >= colCount) {
            col = 0;
            row++;
        }
    });

    doc.save(`barcodes_${Date.now()}.pdf`);
    toast.success(`PDF generated with ${products.length} barcodes`);
}

// ─── Initial form state ─────────────────────────────────────
const emptyProduct = {
    product_name: "",
    category_id: "",
    sku: "",
    barcode: "",
    barcode_type: "EAN13",
    description: "",
    cost_price: "",
    selling_price: "",
    discount_price: "",
    discount_percent: "",
    unit: "piece",
    tax_rate: "0",
    is_taxable: false,
    track_inventory: true,
    low_stock_threshold: "10",
    initial_stock: "0",
    is_active: true,
};

const SUB_TABS = [
    {key: "catalog", label: "Catalog"},
    {key: "categories", label: "Categories"},
    {key: "inventory", label: "Inventory"},
    {key: "barcodes", label: "Barcodes"},
];

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export function ShopProductsTab() {
    const {
        products: rawProducts,
        productsTotal,
        productsLoading,
        fetchProducts,
        productCategories,
        fetchProductCategories,
        createProduct,
        updateProduct,
        deleteProduct,
    } = useShopStore();

    const [subTab, setSubTab] = useState("catalog");
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [sortBy, setSortBy] = useState("created_at");
    const [sortOrder, setSortOrder] = useState("DESC");
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [showStockModal, setShowStockModal] = useState(null);
    const [showBarcodeModal, setShowBarcodeModal] = useState(null);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({...emptyProduct});
    const [stockAdjust, setStockAdjust] = useState({
        adjustment: "",
        reason: "MANUAL",
        notes: "",
    });
    const [categoryForm, setCategoryForm] = useState({
        category_name: "",
        description: "",
    });
    const [editingCategory, setEditingCategory] = useState(null);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [generatingBarcode, setGeneratingBarcode] = useState(false);

    const productList = rawProducts || [];
    const categories = productCategories || [];

    useEffect(() => {
        fetchProducts({page: 1});
        fetchProductCategories();
    }, [fetchProducts, fetchProductCategories]);

    const loadProducts = useCallback(
        (overrides = {}) => {
            fetchProducts({
                page: overrides.page ?? page,
                search: overrides.search ?? (search || undefined),
                categoryId:
                    overrides.categoryId ?? (categoryFilter || undefined),
                sortBy: overrides.sortBy ?? sortBy,
                sortOrder: overrides.sortOrder ?? sortOrder,
            });
        },
        [fetchProducts, page, search, categoryFilter, sortBy, sortOrder],
    );

    const handleSearch = useCallback(
        (q) => {
            setSearch(q);
            setPage(1);
            loadProducts({page: 1, search: q || undefined});
        },
        [loadProducts],
    );
    const handleCategoryFilter = (catId) => {
        setCategoryFilter(catId);
        setPage(1);
        loadProducts({page: 1, categoryId: catId || undefined});
    };
    const handleSort = (field) => {
        const newOrder =
            sortBy === field && sortOrder === "ASC" ? "DESC" : "ASC";
        setSortBy(field);
        setSortOrder(newOrder);
        loadProducts({sortBy: field, sortOrder: newOrder});
    };
    const handlePageChange = (p) => {
        setPage(p);
        loadProducts({page: p});
    };

    const toggleSelect = (id) =>
        setSelectedProducts((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    const toggleSelectAll = () =>
        setSelectedProducts(
            selectedProducts.length === productList.length
                ? []
                : productList.map((p) => p.id),
        );

    // Create
    const handleCreate = async () => {
        if (!formData.product_name || !formData.selling_price)
            return toast.error("Product name and selling price are required");
        setSaving(true);
        const payload = {
            product_name: formData.product_name,
            selling_price: parseFloat(formData.selling_price),
            ...(formData.category_id && {
                category_id: parseInt(formData.category_id),
            }),
            ...(formData.sku && {sku: formData.sku}),
            ...(formData.barcode && {barcode: formData.barcode}),
            ...(formData.barcode_type && {barcode_type: formData.barcode_type}),
            ...(formData.description && {description: formData.description}),
            ...(formData.cost_price && {
                cost_price: parseFloat(formData.cost_price),
            }),
            ...(formData.discount_price && {
                discount_price: parseFloat(formData.discount_price),
            }),
            ...(formData.discount_percent && {
                discount_percent: parseFloat(formData.discount_percent),
            }),
            unit: formData.unit || "piece",
            tax_rate: parseFloat(formData.tax_rate) || 0,
            is_taxable: formData.is_taxable,
            track_inventory: formData.track_inventory,
            low_stock_threshold: parseInt(formData.low_stock_threshold) || 10,
            initial_stock: parseInt(formData.initial_stock) || 0,
        };
        const result = await createProduct(payload);
        setSaving(false);
        if (result?.error) {
            toast.error(result.error?.message || "Failed to create product");
        } else {
            toast.success("Product created");
            setShowAddModal(false);
            setFormData({...emptyProduct});
            loadProducts({page: 1});
        }
    };

    // Update
    const handleUpdate = async () => {
        if (!editingProduct) return;
        setSaving(true);
        const payload = {
            product_name: editingProduct.product_name,
            selling_price: parseFloat(editingProduct.selling_price),
            cost_price: editingProduct.cost_price
                ? parseFloat(editingProduct.cost_price)
                : null,
            discount_price: editingProduct.discount_price
                ? parseFloat(editingProduct.discount_price)
                : null,
            discount_percent: editingProduct.discount_percent
                ? parseFloat(editingProduct.discount_percent)
                : null,
            description: editingProduct.description || null,
            sku: editingProduct.sku || null,
            barcode: editingProduct.barcode || null,
            unit: editingProduct.unit || "piece",
            tax_rate: parseFloat(editingProduct.tax_rate) || 0,
            is_taxable: !!editingProduct.is_taxable,
            track_inventory: editingProduct.track_inventory !== false,
            low_stock_threshold:
                parseInt(editingProduct.low_stock_threshold) || 10,
            is_active: !!editingProduct.is_active,
            ...(editingProduct.category_id && {
                category_id: parseInt(editingProduct.category_id),
            }),
        };
        const result = await updateProduct(editingProduct.id, payload);
        setSaving(false);
        if (result?.error) {
            toast.error(result.error?.message || "Failed to update product");
        } else {
            toast.success("Product updated");
            setEditingProduct(null);
            loadProducts();
        }
    };

    // Delete
    const handleDelete = async (id) => {
        const result = await deleteProduct(id);
        setShowDeleteConfirm(null);
        if (result?.error)
            toast.error(result.error?.message || "Failed to delete");
        else {
            toast.success("Product deleted");
            loadProducts();
        }
    };

    // Bulk delete
    const handleBulkDelete = async () => {
        if (
            !selectedProducts.length ||
            !confirm(`Delete ${selectedProducts.length} products?`)
        )
            return;
        for (const id of selectedProducts) await deleteProduct(id);
        setSelectedProducts([]);
        toast.success("Products deleted");
        loadProducts({page: 1});
    };

    // Stock adjust
    const handleStockAdjust = async () => {
        if (!showStockModal || !stockAdjust.adjustment) return;
        setSaving(true);
        const api = (await import("@/services/api")).default;
        const result = await api.post(
            `/shop/products/${showStockModal.id}/stock`,
            {
                adjustment: parseInt(stockAdjust.adjustment),
                reason: stockAdjust.reason,
                notes: stockAdjust.notes || undefined,
            },
        );
        setSaving(false);
        if (result.error) {
            toast.error(result.error?.message || "Failed to adjust stock");
        } else {
            toast.success("Stock adjusted");
            setShowStockModal(null);
            setStockAdjust({adjustment: "", reason: "MANUAL", notes: ""});
            loadProducts();
        }
    };

    // Auto-generate barcode
    const handleAutoBarcode = async () => {
        setGeneratingBarcode(true);
        const api = (await import("@/services/api")).default;
        const {data, error} = await api.get(
            "/shop/products/barcode/generate?withImage=false",
        );
        setGeneratingBarcode(false);
        if (error) return toast.error("Failed to generate barcode");
        const barcode = data?.data?.barcode || data?.barcode;
        if (barcode) {
            if (showAddModal) setFormData((f) => ({...f, barcode}));
            else if (editingProduct)
                setEditingProduct((p) => ({...p, barcode}));
            toast.success(`Barcode: ${barcode}`);
        }
    };

    // Category CRUD
    const handleCreateCategory = async () => {
        if (!categoryForm.category_name)
            return toast.error("Category name is required");
        setSaving(true);
        const api = (await import("@/services/api")).default;
        const {error} = await api.post(
            "/shop/products/categories",
            categoryForm,
        );
        setSaving(false);
        if (error) toast.error(error?.message || "Failed to create category");
        else {
            toast.success("Category created");
            setCategoryForm({category_name: "", description: ""});
            setShowCategoryForm(false);
            fetchProductCategories();
        }
    };
    const handleUpdateCategory = async () => {
        if (!editingCategory) return;
        setSaving(true);
        const api = (await import("@/services/api")).default;
        const {error} = await api.put(
            `/shop/products/categories/${editingCategory.id}`,
            {
                category_name: editingCategory.category_name,
                description: editingCategory.description,
                is_active: editingCategory.is_active,
            },
        );
        setSaving(false);
        if (error) toast.error(error?.message || "Failed to update category");
        else {
            toast.success("Category updated");
            setEditingCategory(null);
            fetchProductCategories();
        }
    };
    const handleDeleteCategory = async (catId) => {
        if (!confirm("Delete this category?")) return;
        const api = (await import("@/services/api")).default;
        const {error} = await api.delete(`/shop/products/categories/${catId}`);
        if (error) toast.error(error?.message || "Failed to delete");
        else {
            toast.success("Category deleted");
            fetchProductCategories();
        }
    };

    // Clone
    const handleClone = async (productId) => {
        const api = (await import("@/services/api")).default;
        const {error} = await api.post(`/shop/products/${productId}/clone`);
        if (error) toast.error(error?.message || "Failed to clone");
        else {
            toast.success("Product cloned");
            loadProducts();
        }
    };

    // ═══════════════════════════════════════════════
    return (
        <div className='space-y-6'>
            {/* Sub Tabs */}
            <div className='flex items-center gap-2 border-b border-white/10 pb-1 overflow-x-auto'>
                {SUB_TABS.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setSubTab(t.key)}
                        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap ${subTab === t.key ? "bg-purple-500/20 text-purple-400 border-b-2 border-purple-500" : "text-text-secondary hover:text-text hover:bg-white/5"}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ═══ CATALOG ═══ */}
            {subTab === "catalog" && (
                <>
                    {/* Search / Filter / Add */}
                    <div className='flex flex-col lg:flex-row gap-4'>
                        <div className='flex-1 relative'>
                            <input
                                type='text'
                                placeholder='Search products by name, SKU, barcode...'
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                            <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                                <SearchIcon />
                            </div>
                        </div>
                        <select
                            value={categoryFilter}
                            onChange={(e) =>
                                handleCategoryFilter(e.target.value)
                            }
                            className='px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        >
                            <option value=''>All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.category_name || cat.name}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={() => {
                                setFormData({...emptyProduct});
                                setShowAddModal(true);
                            }}
                            className='flex items-center gap-2 px-5 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity whitespace-nowrap'
                        >
                            <PlusIcon /> Add Product
                        </button>
                    </div>

                    {/* Stats */}
                    <div className='flex flex-wrap items-center gap-4 text-sm'>
                        <span className='text-text-secondary'>
                            Total:{" "}
                            <strong className='text-text'>
                                {productsTotal || productList.length}
                            </strong>
                        </span>
                        <span className='text-text-secondary'>
                            Low Stock:{" "}
                            <strong className='text-red-400'>
                                {
                                    productList.filter((p) => p.is_low_stock)
                                        .length
                                }
                            </strong>
                        </span>
                        <span className='text-text-secondary'>
                            Inactive:{" "}
                            <strong className='text-yellow-400'>
                                {productList.filter((p) => !p.is_active).length}
                            </strong>
                        </span>
                        {selectedProducts.length > 0 && (
                            <div className='ml-auto flex gap-2'>
                                <button
                                    onClick={() => {
                                        const sel = productList.filter((p) =>
                                            selectedProducts.includes(p.id),
                                        );
                                        generateBarcodePDF(sel);
                                    }}
                                    className='flex items-center gap-1 px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30'
                                >
                                    <BarcodeIcon /> PDF (
                                    {selectedProducts.length})
                                </button>
                                <button
                                    onClick={handleBulkDelete}
                                    className='flex items-center gap-1 px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30'
                                >
                                    <TrashIcon /> Delete (
                                    {selectedProducts.length})
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Loading */}
                    {productsLoading && productList.length === 0 && (
                        <div className='bg-surface rounded-2xl border border-white/10 p-6'>
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className='py-4 border-b border-white/5 animate-pulse flex items-center gap-4'
                                >
                                    <div className='w-12 h-12 bg-surface-light rounded-xl' />
                                    <div className='flex-1'>
                                        <div className='h-4 bg-surface-light rounded w-40 mb-2' />
                                        <div className='h-3 bg-surface-light rounded w-60' />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Products Table */}
                    {productList.length > 0 && (
                        <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                            <div className='overflow-x-auto'>
                                <table className='w-full'>
                                    <thead>
                                        <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                            <th className='p-4 font-medium w-10'>
                                                <input
                                                    type='checkbox'
                                                    checked={
                                                        selectedProducts.length ===
                                                            productList.length &&
                                                        productList.length > 0
                                                    }
                                                    onChange={toggleSelectAll}
                                                    className='rounded border-white/20 bg-surface-light accent-purple-500'
                                                />
                                            </th>
                                            <th
                                                className='p-4 font-medium cursor-pointer hover:text-text'
                                                onClick={() =>
                                                    handleSort("product_name")
                                                }
                                            >
                                                Product{" "}
                                                {sortBy === "product_name" &&
                                                    (sortOrder === "ASC"
                                                        ? "↑"
                                                        : "↓")}
                                            </th>
                                            <th className='p-4 font-medium'>
                                                SKU / Barcode
                                            </th>
                                            <th
                                                className='p-4 font-medium cursor-pointer hover:text-text'
                                                onClick={() =>
                                                    handleSort("selling_price")
                                                }
                                            >
                                                Price{" "}
                                                {sortBy === "selling_price" &&
                                                    (sortOrder === "ASC"
                                                        ? "↑"
                                                        : "↓")}
                                            </th>
                                            <th
                                                className='p-4 font-medium cursor-pointer hover:text-text'
                                                onClick={() =>
                                                    handleSort("stock_quantity")
                                                }
                                            >
                                                Stock{" "}
                                                {sortBy === "stock_quantity" &&
                                                    (sortOrder === "ASC"
                                                        ? "↑"
                                                        : "↓")}
                                            </th>
                                            <th className='p-4 font-medium'>
                                                Category
                                            </th>
                                            <th className='p-4 font-medium'>
                                                Status
                                            </th>
                                            <th className='p-4 font-medium'>
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productList.map((product) => {
                                            const price =
                                                parseFloat(
                                                    product.selling_price,
                                                ) || 0;
                                            const dp =
                                                parseFloat(
                                                    product.discount_price,
                                                ) || 0;
                                            const hasDiscount =
                                                dp > 0 && dp < price;
                                            return (
                                                <tr
                                                    key={product.id}
                                                    className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                                >
                                                    <td className='p-4'>
                                                        <input
                                                            type='checkbox'
                                                            checked={selectedProducts.includes(
                                                                product.id,
                                                            )}
                                                            onChange={() =>
                                                                toggleSelect(
                                                                    product.id,
                                                                )
                                                            }
                                                            className='rounded border-white/20 bg-surface-light accent-purple-500'
                                                        />
                                                    </td>
                                                    <td className='p-4'>
                                                        <div className='flex items-center gap-3'>
                                                            <div className='w-10 h-10 rounded-lg bg-surface-light flex items-center justify-center overflow-hidden shrink-0'>
                                                                {product.primary_image ? (
                                                                    <Image
                                                                        src={
                                                                            product.primary_image
                                                                        }
                                                                        alt=''
                                                                        width={
                                                                            40
                                                                        }
                                                                        height={
                                                                            40
                                                                        }
                                                                        className='w-full h-full object-cover'
                                                                    />
                                                                ) : (
                                                                    <span className='text-lg'>
                                                                        📦
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className='min-w-0'>
                                                                <p className='font-medium truncate'>
                                                                    {
                                                                        product.product_name
                                                                    }
                                                                </p>
                                                                <p className='text-text-secondary text-xs'>
                                                                    {
                                                                        product.product_code
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className='p-4 text-sm text-text-secondary'>
                                                        <p>
                                                            {product.sku || "—"}
                                                        </p>
                                                        <p className='text-xs font-mono'>
                                                            {product.barcode ||
                                                                "—"}
                                                        </p>
                                                    </td>
                                                    <td className='p-4'>
                                                        <p className='font-medium'>
                                                            ৳
                                                            {(hasDiscount
                                                                ? dp
                                                                : price
                                                            ).toLocaleString()}
                                                        </p>
                                                        {hasDiscount && (
                                                            <p className='text-text-secondary text-xs line-through'>
                                                                ৳
                                                                {price.toLocaleString()}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className='p-4'>
                                                        <span
                                                            className={`font-medium ${product.is_low_stock ? "text-red-400" : ""}`}
                                                        >
                                                            {product.stock_quantity ??
                                                                "—"}
                                                        </span>
                                                        {product.is_low_stock && (
                                                            <p className='text-red-400 text-xs'>
                                                                Low
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className='p-4 text-sm text-text-secondary'>
                                                        {product.category_name ||
                                                            "—"}
                                                    </td>
                                                    <td className='p-4'>
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${product.is_active ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                                        >
                                                            {product.is_active
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td className='p-4'>
                                                        <div className='flex gap-1'>
                                                            <button
                                                                onClick={() =>
                                                                    setEditingProduct(
                                                                        {
                                                                            ...product,
                                                                        },
                                                                    )
                                                                }
                                                                title='Edit'
                                                                className='p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors'
                                                            >
                                                                <EditIcon />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setShowStockModal(
                                                                        product,
                                                                    )
                                                                }
                                                                title='Stock'
                                                                className='p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors'
                                                            >
                                                                <StockIcon />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setShowBarcodeModal(
                                                                        product,
                                                                    )
                                                                }
                                                                title='Barcode'
                                                                className='p-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors'
                                                            >
                                                                <BarcodeIcon />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    handleClone(
                                                                        product.id,
                                                                    )
                                                                }
                                                                title='Clone'
                                                                className='p-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors'
                                                            >
                                                                <CloneIcon />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setShowDeleteConfirm(
                                                                        product,
                                                                    )
                                                                }
                                                                title='Delete'
                                                                className='p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors'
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
                        <div className='text-center py-16 bg-surface rounded-2xl border border-white/10'>
                            <p className='text-5xl mb-4'>📦</p>
                            <p className='text-xl font-semibold mb-2'>
                                No products yet
                            </p>
                            <p className='text-text-secondary mb-6'>
                                Add your first product to start selling
                            </p>
                            <button
                                onClick={() => {
                                    setFormData({...emptyProduct});
                                    setShowAddModal(true);
                                }}
                                className='inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity'
                            >
                                <PlusIcon /> Add Product
                            </button>
                        </div>
                    )}

                    {/* Pagination */}
                    {productList.length > 0 && (
                        <div className='flex justify-center items-center gap-2'>
                            <button
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page <= 1}
                                className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                            >
                                Previous
                            </button>
                            <span className='px-4 py-2 text-text-secondary text-sm'>
                                Page {page}
                            </span>
                            <button
                                onClick={() => handlePageChange(page + 1)}
                                disabled={productList.length < 20}
                                className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* ═══ CATEGORIES ═══ */}
            {subTab === "categories" && (
                <div className='space-y-6'>
                    <div className='flex items-center justify-between'>
                        <h3 className='text-lg font-semibold'>
                            Product Categories
                        </h3>
                        <button
                            onClick={() => {
                                setShowCategoryForm(true);
                                setEditingCategory(null);
                            }}
                            className='flex items-center gap-2 px-4 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity'
                        >
                            <PlusIcon /> Add Category
                        </button>
                    </div>

                    {(showCategoryForm || editingCategory) && (
                        <div className='bg-surface rounded-2xl border border-white/10 p-6'>
                            <h4 className='font-semibold mb-4'>
                                {editingCategory
                                    ? "Edit Category"
                                    : "New Category"}
                            </h4>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Category Name *
                                    </label>
                                    <input
                                        type='text'
                                        value={
                                            editingCategory
                                                ? editingCategory.category_name
                                                : categoryForm.category_name
                                        }
                                        onChange={(e) =>
                                            editingCategory
                                                ? setEditingCategory({
                                                      ...editingCategory,
                                                      category_name:
                                                          e.target.value,
                                                  })
                                                : setCategoryForm({
                                                      ...categoryForm,
                                                      category_name:
                                                          e.target.value,
                                                  })
                                        }
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                        placeholder='e.g. Electronics'
                                    />
                                </div>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Description
                                    </label>
                                    <input
                                        type='text'
                                        value={
                                            editingCategory
                                                ? editingCategory.description ||
                                                  ""
                                                : categoryForm.description
                                        }
                                        onChange={(e) =>
                                            editingCategory
                                                ? setEditingCategory({
                                                      ...editingCategory,
                                                      description:
                                                          e.target.value,
                                                  })
                                                : setCategoryForm({
                                                      ...categoryForm,
                                                      description:
                                                          e.target.value,
                                                  })
                                        }
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                        placeholder='Optional description'
                                    />
                                </div>
                            </div>
                            {editingCategory && (
                                <div className='mt-4 flex items-center gap-3'>
                                    <label className='text-sm text-text-secondary'>
                                        Active:
                                    </label>
                                    <ToggleSwitch
                                        checked={
                                            editingCategory.is_active !== false
                                        }
                                        onChange={() =>
                                            setEditingCategory({
                                                ...editingCategory,
                                                is_active:
                                                    !editingCategory.is_active,
                                            })
                                        }
                                    />
                                </div>
                            )}
                            <div className='flex gap-3 mt-6'>
                                <button
                                    onClick={() => {
                                        setShowCategoryForm(false);
                                        setEditingCategory(null);
                                    }}
                                    className='px-5 py-2.5 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={
                                        editingCategory
                                            ? handleUpdateCategory
                                            : handleCreateCategory
                                    }
                                    disabled={saving}
                                    className='px-5 py-2.5 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                          ? "Update"
                                          : "Create"}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className='bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                        {categories.length === 0 ? (
                            <div className='text-center py-12'>
                                <p className='text-3xl mb-2'>🏷️</p>
                                <p className='text-text-secondary'>
                                    No categories yet
                                </p>
                            </div>
                        ) : (
                            <table className='w-full'>
                                <thead>
                                    <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                        <th className='p-4 font-medium'>
                                            Category
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Description
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Status
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map((cat) => (
                                        <tr
                                            key={cat.id}
                                            className='border-t border-white/5 hover:bg-white/5'
                                        >
                                            <td className='p-4 font-medium'>
                                                {cat.category_name || cat.name}
                                            </td>
                                            <td className='p-4 text-sm text-text-secondary'>
                                                {cat.description || "—"}
                                            </td>
                                            <td className='p-4'>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${cat.is_active !== false ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                                >
                                                    {cat.is_active !== false
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>
                                            <td className='p-4'>
                                                <div className='flex gap-2'>
                                                    <button
                                                        onClick={() => {
                                                            setEditingCategory({
                                                                ...cat,
                                                            });
                                                            setShowCategoryForm(
                                                                false,
                                                            );
                                                        }}
                                                        className='px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/30'
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleDeleteCategory(
                                                                cat.id,
                                                            )
                                                        }
                                                        className='px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30'
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* ═══ INVENTORY ═══ */}
            {subTab === "inventory" && (
                <div className='space-y-6'>
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                        <div className='bg-surface rounded-2xl border border-white/10 p-5'>
                            <p className='text-text-secondary text-sm mb-1'>
                                Total Products
                            </p>
                            <p className='text-2xl font-bold'>
                                {productList.length}
                            </p>
                        </div>
                        <div className='bg-surface rounded-2xl border border-red-500/20 p-5'>
                            <p className='text-red-400 text-sm mb-1'>
                                Low Stock
                            </p>
                            <p className='text-2xl font-bold text-red-400'>
                                {
                                    productList.filter((p) => p.is_low_stock)
                                        .length
                                }
                            </p>
                        </div>
                        <div className='bg-surface rounded-2xl border border-yellow-500/20 p-5'>
                            <p className='text-yellow-400 text-sm mb-1'>
                                Out of Stock
                            </p>
                            <p className='text-2xl font-bold text-yellow-400'>
                                {
                                    productList.filter(
                                        (p) => (p.stock_quantity ?? 0) === 0,
                                    ).length
                                }
                            </p>
                        </div>
                    </div>

                    {productList.filter((p) => p.is_low_stock).length > 0 && (
                        <div className='bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                            <div className='p-4 border-b border-white/10'>
                                <h4 className='font-semibold text-red-400'>
                                    ⚠️ Low Stock Items
                                </h4>
                            </div>
                            <table className='w-full'>
                                <thead>
                                    <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                        <th className='p-4 font-medium'>
                                            Product
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Current
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Threshold
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productList
                                        .filter((p) => p.is_low_stock)
                                        .map((p) => (
                                            <tr
                                                key={p.id}
                                                className='border-t border-white/5 hover:bg-white/5'
                                            >
                                                <td className='p-4 font-medium'>
                                                    {p.product_name}
                                                </td>
                                                <td className='p-4 text-red-400 font-semibold'>
                                                    {p.stock_quantity ?? 0}
                                                </td>
                                                <td className='p-4 text-text-secondary'>
                                                    {p.low_stock_threshold ||
                                                        10}
                                                </td>
                                                <td className='p-4'>
                                                    <button
                                                        onClick={() =>
                                                            setShowStockModal(p)
                                                        }
                                                        className='flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium hover:bg-emerald-500/30'
                                                    >
                                                        <StockIcon /> Restock
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className='bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                        <div className='p-4 border-b border-white/10'>
                            <h4 className='font-semibold'>All Inventory</h4>
                        </div>
                        {productList.length === 0 ? (
                            <div className='p-8 text-center text-text-secondary'>
                                No products
                            </div>
                        ) : (
                            <table className='w-full'>
                                <thead>
                                    <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                        <th className='p-4 font-medium'>
                                            Product
                                        </th>
                                        <th className='p-4 font-medium'>SKU</th>
                                        <th className='p-4 font-medium'>
                                            Stock
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Unit
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Cost
                                        </th>
                                        <th className='p-4 font-medium'>
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productList.map((p) => (
                                        <tr
                                            key={p.id}
                                            className='border-t border-white/5 hover:bg-white/5'
                                        >
                                            <td className='p-4 font-medium'>
                                                {p.product_name}
                                            </td>
                                            <td className='p-4 text-sm text-text-secondary font-mono'>
                                                {p.sku || "—"}
                                            </td>
                                            <td className='p-4'>
                                                <span
                                                    className={`font-medium ${p.is_low_stock ? "text-red-400" : (p.stock_quantity ?? 0) === 0 ? "text-yellow-400" : "text-green-400"}`}
                                                >
                                                    {p.stock_quantity ?? "—"}
                                                </span>
                                            </td>
                                            <td className='p-4 text-sm text-text-secondary'>
                                                {p.unit || "piece"}
                                            </td>
                                            <td className='p-4 text-sm'>
                                                ৳
                                                {parseFloat(
                                                    p.cost_price || 0,
                                                ).toLocaleString()}
                                            </td>
                                            <td className='p-4'>
                                                <button
                                                    onClick={() =>
                                                        setShowStockModal(p)
                                                    }
                                                    className='flex items-center gap-1 px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium hover:bg-purple-500/30'
                                                >
                                                    <StockIcon /> Adjust
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* ═══ BARCODES ═══ */}
            {subTab === "barcodes" && (
                <div className='space-y-6'>
                    <div className='flex items-center justify-between'>
                        <h3 className='text-lg font-semibold'>
                            Product Barcodes
                        </h3>
                        <button
                            onClick={() => {
                                const sel = productList.filter((p) =>
                                    selectedProducts.includes(p.id),
                                );
                                generateBarcodePDF(
                                    sel.length ? sel : productList,
                                    sel.length
                                        ? "Selected Barcodes"
                                        : "All Product Barcodes",
                                );
                            }}
                            className='flex items-center gap-2 px-4 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity'
                        >
                            <DownloadIcon />{" "}
                            {selectedProducts.length > 0
                                ? `Export ${selectedProducts.length} as PDF`
                                : "Export All as PDF"}
                        </button>
                    </div>

                    {productList.length === 0 ? (
                        <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                            <p className='text-3xl mb-2'>📊</p>
                            <p className='text-text-secondary'>
                                No products with barcodes
                            </p>
                        </div>
                    ) : (
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {productList.map((p) => {
                                const barcodeVal =
                                    p.barcode ||
                                    p.product_code ||
                                    p.sku ||
                                    `P${p.id}`;
                                const dataUrl =
                                    generateBarcodeDataUrl(barcodeVal);
                                return (
                                    <div
                                        key={p.id}
                                        className='bg-surface rounded-2xl border border-white/10 p-4'
                                    >
                                        <div className='flex items-center gap-2 mb-3'>
                                            <input
                                                type='checkbox'
                                                checked={selectedProducts.includes(
                                                    p.id,
                                                )}
                                                onChange={() =>
                                                    toggleSelect(p.id)
                                                }
                                                className='rounded border-white/20 bg-surface-light accent-purple-500'
                                            />
                                            <p className='font-medium text-sm truncate flex-1'>
                                                {p.product_name}
                                            </p>
                                        </div>
                                        <div className='bg-white rounded-xl p-3 flex items-center justify-center min-h-20'>
                                            {dataUrl ? (
                                                <img
                                                    src={dataUrl}
                                                    alt={`Barcode`}
                                                    className='max-w-full h-auto'
                                                />
                                            ) : (
                                                <p className='text-gray-400 text-sm'>
                                                    No barcode
                                                </p>
                                            )}
                                        </div>
                                        <div className='flex items-center justify-between mt-3'>
                                            <p className='text-xs text-text-secondary font-mono'>
                                                {barcodeVal}
                                            </p>
                                            <div className='flex gap-2'>
                                                <button
                                                    onClick={() =>
                                                        downloadBarcodeImage(
                                                            barcodeVal,
                                                            p.product_name,
                                                        )
                                                    }
                                                    title='Download PNG'
                                                    className='p-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors'
                                                >
                                                    <DownloadIcon />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        generateBarcodePDF(
                                                            [p],
                                                            p.product_name,
                                                        )
                                                    }
                                                    title='Download PDF'
                                                    className='p-1.5 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors'
                                                >
                                                    <BarcodeIcon />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════ */}
            {/* MODALS                                    */}
            {/* ══════════════════════════════════════════ */}

            {/* Add Product Modal */}
            {showAddModal && (
                <ProductFormModal
                    title='Add New Product'
                    formData={formData}
                    setFormData={setFormData}
                    categories={categories}
                    saving={saving}
                    onSave={handleCreate}
                    onClose={() => setShowAddModal(false)}
                    onAutoBarcode={handleAutoBarcode}
                    generatingBarcode={generatingBarcode}
                />
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
                <ProductFormModal
                    title='Edit Product'
                    formData={editingProduct}
                    setFormData={setEditingProduct}
                    categories={categories}
                    saving={saving}
                    onSave={handleUpdate}
                    onClose={() => setEditingProduct(null)}
                    onAutoBarcode={handleAutoBarcode}
                    generatingBarcode={generatingBarcode}
                    isEdit
                />
            )}

            {/* Delete Confirm */}
            {showDeleteConfirm && (
                <div className='fixed inset-0 bg-black/60 flex items-center justify-center z-100 p-4'>
                    <div className='bg-surface rounded-2xl p-6 w-full max-w-sm border border-white/10'>
                        <h3 className='text-xl font-bold mb-4'>
                            Delete Product
                        </h3>
                        <p className='text-text-secondary mb-6'>
                            Delete{" "}
                            <strong className='text-text'>
                                {showDeleteConfirm.product_name}
                            </strong>
                            ? This cannot be undone.
                        </p>
                        <div className='flex gap-3'>
                            <button
                                onClick={() => setShowDeleteConfirm(null)}
                                className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() =>
                                    handleDelete(showDeleteConfirm.id)
                                }
                                className='flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors'
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Stock Adjust Modal */}
            {showStockModal && (
                <div className='fixed inset-0 bg-black/60 flex items-center justify-center z-100 p-4'>
                    <div className='bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10'>
                        <div className='flex items-center justify-between mb-6'>
                            <h3 className='text-xl font-bold'>Adjust Stock</h3>
                            <button
                                onClick={() => setShowStockModal(null)}
                                className='text-text-secondary hover:text-text'
                            >
                                <CloseIcon />
                            </button>
                        </div>
                        <p className='text-text-secondary text-sm mb-4'>
                            Product:{" "}
                            <strong className='text-text'>
                                {showStockModal.product_name}
                            </strong>
                            <br />
                            Current Stock:{" "}
                            <strong className='text-text'>
                                {showStockModal.stock_quantity ?? "N/A"}
                            </strong>
                        </p>
                        <div className='space-y-4'>
                            <div>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Adjustment (+ to add, - to remove)
                                </label>
                                <input
                                    type='number'
                                    value={stockAdjust.adjustment}
                                    onChange={(e) =>
                                        setStockAdjust({
                                            ...stockAdjust,
                                            adjustment: e.target.value,
                                        })
                                    }
                                    placeholder='e.g. 10 or -5'
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                />
                            </div>
                            <div>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Reason
                                </label>
                                <select
                                    value={stockAdjust.reason}
                                    onChange={(e) =>
                                        setStockAdjust({
                                            ...stockAdjust,
                                            reason: e.target.value,
                                        })
                                    }
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                >
                                    {[
                                        "MANUAL",
                                        "DAMAGE",
                                        "LOST",
                                        "RETURN",
                                        "RESTOCK",
                                        "CORRECTION",
                                        "EXPIRED",
                                    ].map((r) => (
                                        <option key={r} value={r}>
                                            {r}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Notes (optional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={stockAdjust.notes}
                                    onChange={(e) =>
                                        setStockAdjust({
                                            ...stockAdjust,
                                            notes: e.target.value,
                                        })
                                    }
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none'
                                />
                            </div>
                        </div>
                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={() => {
                                    setShowStockModal(null);
                                    setStockAdjust({
                                        adjustment: "",
                                        reason: "MANUAL",
                                        notes: "",
                                    });
                                }}
                                className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStockAdjust}
                                disabled={saving || !stockAdjust.adjustment}
                                className='flex-1 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                            >
                                {saving ? "Saving..." : "Adjust Stock"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Barcode Preview Modal */}
            {showBarcodeModal && (
                <BarcodePreviewModal
                    product={showBarcodeModal}
                    onClose={() => setShowBarcodeModal(null)}
                    onDownloadImage={() =>
                        downloadBarcodeImage(
                            showBarcodeModal.barcode ||
                                showBarcodeModal.product_code ||
                                `P${showBarcodeModal.id}`,
                            showBarcodeModal.product_name,
                        )
                    }
                    onDownloadPDF={() =>
                        generateBarcodePDF(
                            [showBarcodeModal],
                            showBarcodeModal.product_name,
                        )
                    }
                />
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════

function ProductFormModal({
    title,
    formData,
    setFormData,
    categories,
    saving,
    onSave,
    onClose,
    onAutoBarcode,
    generatingBarcode,
    isEdit,
}) {
    const updateField = (field, value) => {
        if (isEdit) setFormData({...formData, [field]: value});
        else setFormData((prev) => ({...prev, [field]: value}));
    };

    return (
        <div className='fixed inset-0 bg-black/60 flex items-center justify-center z-100 p-4'>
            <div className='bg-surface rounded-2xl p-6 w-full max-w-2xl border border-white/10 max-h-[90vh] overflow-y-auto'>
                <div className='flex items-center justify-between mb-6'>
                    <h3 className='text-xl font-bold'>{title}</h3>
                    <button
                        onClick={onClose}
                        className='text-text-secondary hover:text-text'
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className='space-y-5'>
                    {/* Name */}
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Product Name *
                        </label>
                        <input
                            type='text'
                            value={formData.product_name || ""}
                            onChange={(e) =>
                                updateField("product_name", e.target.value)
                            }
                            placeholder='Enter product name'
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        />
                    </div>
                    {/* Category & Unit */}
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Category
                            </label>
                            <select
                                value={formData.category_id || ""}
                                onChange={(e) =>
                                    updateField("category_id", e.target.value)
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            >
                                <option value=''>No Category</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.category_name || c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Unit
                            </label>
                            <select
                                value={formData.unit || "piece"}
                                onChange={(e) =>
                                    updateField("unit", e.target.value)
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            >
                                {[
                                    "piece",
                                    "kg",
                                    "gram",
                                    "liter",
                                    "ml",
                                    "meter",
                                    "cm",
                                    "box",
                                    "pack",
                                    "dozen",
                                    "pair",
                                    "set",
                                ].map((u) => (
                                    <option key={u} value={u}>
                                        {u}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {/* Prices */}
                    <div className='grid grid-cols-3 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Selling Price (৳) *
                            </label>
                            <input
                                type='number'
                                min='0'
                                step='0.01'
                                value={formData.selling_price || ""}
                                onChange={(e) =>
                                    updateField("selling_price", e.target.value)
                                }
                                placeholder='0.00'
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Cost Price (৳)
                            </label>
                            <input
                                type='number'
                                min='0'
                                step='0.01'
                                value={formData.cost_price || ""}
                                onChange={(e) =>
                                    updateField("cost_price", e.target.value)
                                }
                                placeholder='0.00'
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Discount Price (৳)
                            </label>
                            <input
                                type='number'
                                min='0'
                                step='0.01'
                                value={formData.discount_price || ""}
                                onChange={(e) =>
                                    updateField(
                                        "discount_price",
                                        e.target.value,
                                    )
                                }
                                placeholder='0.00'
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                    </div>
                    {/* SKU & Barcode */}
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                SKU
                            </label>
                            <input
                                type='text'
                                value={formData.sku || ""}
                                onChange={(e) =>
                                    updateField("sku", e.target.value)
                                }
                                placeholder='e.g. PRD-001'
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Barcode
                            </label>
                            <div className='flex gap-2'>
                                <input
                                    type='text'
                                    value={formData.barcode || ""}
                                    onChange={(e) =>
                                        updateField("barcode", e.target.value)
                                    }
                                    placeholder='Enter or generate'
                                    className='flex-1 px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                />
                                <button
                                    onClick={onAutoBarcode}
                                    disabled={generatingBarcode}
                                    title='Auto-generate barcode'
                                    className='px-3 py-3 bg-purple-500/20 text-purple-400 rounded-xl hover:bg-purple-500/30 transition-colors disabled:opacity-50'
                                >
                                    {generatingBarcode ? (
                                        "..."
                                    ) : (
                                        <BarcodeIcon />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                    {/* Barcode Preview */}
                    {formData.barcode && (
                        <div className='bg-white rounded-xl p-3 flex items-center justify-center'>
                            <BarcodePreview value={formData.barcode} />
                        </div>
                    )}
                    {/* Description */}
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Description
                        </label>
                        <textarea
                            rows={2}
                            value={formData.description || ""}
                            onChange={(e) =>
                                updateField("description", e.target.value)
                            }
                            placeholder='Product description'
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none'
                        />
                    </div>
                    {/* Tax & Threshold */}
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Tax Rate (%)
                            </label>
                            <input
                                type='number'
                                min='0'
                                max='100'
                                step='0.01'
                                value={formData.tax_rate || ""}
                                onChange={(e) =>
                                    updateField("tax_rate", e.target.value)
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Low Stock Threshold
                            </label>
                            <input
                                type='number'
                                min='0'
                                value={formData.low_stock_threshold || ""}
                                onChange={(e) =>
                                    updateField(
                                        "low_stock_threshold",
                                        e.target.value,
                                    )
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                    </div>
                    {/* Initial stock (create only) */}
                    {!isEdit && (
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Initial Stock
                            </label>
                            <input
                                type='number'
                                min='0'
                                value={formData.initial_stock || ""}
                                onChange={(e) =>
                                    updateField("initial_stock", e.target.value)
                                }
                                placeholder='0'
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                    )}
                    {/* Toggles */}
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                        <ToggleSwitch
                            label='Active'
                            checked={formData.is_active !== false}
                            onChange={() =>
                                updateField("is_active", !formData.is_active)
                            }
                        />
                        <ToggleSwitch
                            label='Track Inventory'
                            checked={formData.track_inventory !== false}
                            onChange={() =>
                                updateField(
                                    "track_inventory",
                                    !formData.track_inventory,
                                )
                            }
                        />
                        <ToggleSwitch
                            label='Taxable'
                            checked={!!formData.is_taxable}
                            onChange={() =>
                                updateField("is_taxable", !formData.is_taxable)
                            }
                        />
                    </div>
                </div>
                <div className='flex gap-3 mt-8'>
                    <button
                        onClick={onClose}
                        className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        disabled={saving}
                        className='flex-1 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {saving
                            ? "Saving..."
                            : isEdit
                              ? "Save Changes"
                              : "Create Product"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function BarcodePreview({value}) {
    const canvasRef = useRef(null);
    useEffect(() => {
        if (canvasRef.current && value) {
            try {
                JsBarcode(canvasRef.current, String(value), {
                    format: "CODE128",
                    width: 2,
                    height: 50,
                    displayValue: true,
                    fontSize: 14,
                    margin: 5,
                    background: "#ffffff",
                });
            } catch {
                /* invalid */
            }
        }
    }, [value]);
    return <canvas ref={canvasRef} />;
}

function BarcodePreviewModal({
    product,
    onClose,
    onDownloadImage,
    onDownloadPDF,
}) {
    const barcodeVal =
        product.barcode ||
        product.product_code ||
        product.sku ||
        `P${product.id}`;
    return (
        <div className='fixed inset-0 bg-black/60 flex items-center justify-center z-100 p-4'>
            <div className='bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10'>
                <div className='flex items-center justify-between mb-4'>
                    <h3 className='text-lg font-bold'>
                        Barcode: {product.product_name}
                    </h3>
                    <button
                        onClick={onClose}
                        className='text-text-secondary hover:text-text'
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className='bg-white rounded-xl p-4 flex items-center justify-center mb-4'>
                    <BarcodePreview value={barcodeVal} />
                </div>
                <p className='text-center text-text-secondary text-sm font-mono mb-4'>
                    {barcodeVal}
                </p>
                <div className='flex gap-3'>
                    <button
                        onClick={onDownloadImage}
                        className='flex-1 flex items-center justify-center gap-2 py-3 bg-blue-500/20 text-blue-400 rounded-xl font-medium hover:bg-blue-500/30 transition-colors'
                    >
                        <DownloadIcon /> PNG
                    </button>
                    <button
                        onClick={onDownloadPDF}
                        className='flex-1 flex items-center justify-center gap-2 py-3 bg-purple-500/20 text-purple-400 rounded-xl font-medium hover:bg-purple-500/30 transition-colors'
                    >
                        <DownloadIcon /> PDF
                    </button>
                </div>
            </div>
        </div>
    );
}

function ToggleSwitch({label, checked, onChange}) {
    return (
        <div className='flex items-center justify-between p-3 bg-surface-light rounded-xl'>
            <span className='text-sm'>{label}</span>
            <label className='relative inline-flex items-center cursor-pointer'>
                <input
                    type='checkbox'
                    className='sr-only peer'
                    checked={checked}
                    onChange={onChange}
                />
                <div className="w-9 h-5 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
            </label>
        </div>
    );
}
