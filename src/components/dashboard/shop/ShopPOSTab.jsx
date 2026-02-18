"use client";

import { useState, useMemo } from "react";
import { BarcodeIcon, PlusIcon, TrashIcon, MinusIcon } from "@/components/dashboard/shared";
import { useShopStore } from "@/store/shopStore";

export function ShopPOSTab({
    products,
    cart,
    selectedCustomer,
    setSelectedCustomer,
    paymentType,
    setPaymentType,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeSearch,
    handleAddToCart,
    handleRemoveFromCart,
    handleUpdateQuantity,
    handleCheckout,
    getCartTotal,
    setShowAddItemModal,
    getTrustColor
}) {
    const { customers, fetchCustomers } = useShopStore();
    const [productSearch, setProductSearch] = useState("");
    const [checkingOut, setCheckingOut] = useState(false);
    const [lastSale, setLastSale] = useState(null);

    const productList = products || [];
    const customerList = customers || [];

    // Filter products by search
    const filteredProducts = useMemo(() => {
        if (!productSearch) return productList;
        const q = productSearch.toLowerCase();
        return productList.filter(
            (p) =>
                p.product_name?.toLowerCase().includes(q) ||
                p.sku?.toLowerCase().includes(q) ||
                p.barcode?.includes(q)
        );
    }, [productList, productSearch]);

    const handleDoCheckout = async () => {
        setCheckingOut(true);
        const result = await handleCheckout();
        setCheckingOut(false);
        if (result && !result.error) {
            setLastSale(result);
            setTimeout(() => setLastSale(null), 5000);
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Product Catalog - Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Barcode Scanner */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                            <BarcodeIcon />
                            Scan Barcode
                        </h3>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={barcodeInput}
                                onChange={(e) => setBarcodeInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleBarcodeSearch()}
                                placeholder="Scan or enter barcode..."
                                className="flex-1 px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                autoFocus
                            />
                            <button
                                onClick={handleBarcodeSearch}
                                className="px-6 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                            >
                                Scan
                            </button>
                        </div>
                    </div>

                    {/* Product Search & List */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-lg">Products</h3>
                            <button
                                onClick={() => setShowAddItemModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors"
                            >
                                <PlusIcon />
                                Add Product
                            </button>
                        </div>
                        <input
                            type="text"
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                            placeholder="Search products by name, SKU, barcode..."
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none mb-4"
                        />
                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                            {filteredProducts.length === 0 ? (
                                <p className="text-text-secondary text-center py-6">No products found</p>
                            ) : (
                                filteredProducts.map((item) => {
                                    const price = parseFloat(item.discount_price || item.selling_price) || 0;
                                    const stock = item.stock_quantity ?? "N/A";
                                    const isLow = item.is_low_stock;

                                    return (
                                        <div key={item.id} className="flex items-center justify-between p-4 bg-surface-light rounded-xl hover:bg-white/5 transition-colors">
                                            <div className="flex-1">
                                                <p className="font-medium">{item.product_name}</p>
                                                <p className="text-text-secondary text-sm">
                                                    ৳{price.toLocaleString()}
                                                    {item.discount_price && item.selling_price && parseFloat(item.discount_price) < parseFloat(item.selling_price) && (
                                                        <span className="line-through ml-2 text-xs">৳{parseFloat(item.selling_price).toLocaleString()}</span>
                                                    )}
                                                    {" • "}Stock: <span className={isLow ? "text-red-400" : ""}>{stock}</span>
                                                    {item.sku && ` • ${item.sku}`}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleAddToCart({ ...item, price, name: item.product_name })}
                                                disabled={stock === 0}
                                                className="px-3 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-medium hover:bg-purple-500/30 transition-colors disabled:opacity-50"
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Last Sale Receipt */}
                    {lastSale && (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-green-400 text-lg">✅</span>
                                <p className="text-green-400 font-medium">Sale completed successfully!</p>
                            </div>
                            <p className="text-text-secondary text-sm">
                                {lastSale.sale_code || "Sale recorded"} • Total items: {lastSale.total_items || cart.length}
                            </p>
                        </div>
                    )}
                </div>

                {/* Cart - Right Column */}
                <div className="space-y-6">
                    {/* Customer Selection */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">Select Customer</h3>
                        <select
                            value={selectedCustomer?.id || selectedCustomer?.user_id || ""}
                            onChange={(e) => {
                                const customer = customerList.find((c) => String(c.id) === e.target.value || String(c.user_id) === e.target.value);
                                setSelectedCustomer(customer || null);
                            }}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        >
                            <option value="">Walk-in Customer</option>
                            {customerList.map((customer) => (
                                <option key={customer.id} value={customer.user_id || customer.id}>
                                    {customer.full_name || customer.username} ({customer.phone || "N/A"})
                                </option>
                            ))}
                        </select>
                        {selectedCustomer && (
                            <div className="mt-4 p-3 bg-purple-500/10 rounded-xl space-y-1">
                                <p className="text-sm"><strong>Credit Limit:</strong> ৳{(parseFloat(selectedCustomer.custom_credit_limit || selectedCustomer.platform_credit_limit) || 0).toLocaleString()}</p>
                                <p className="text-sm"><strong>Current Due:</strong> ৳{(parseFloat(selectedCustomer.current_due_balance) || 0).toLocaleString()}</p>
                                {selectedCustomer.credit_score > 0 && (
                                    <p className="text-sm"><strong>Credit Score:</strong> <span className={getTrustColor(selectedCustomer.credit_score)}>{selectedCustomer.credit_score}</span></p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Cart */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">
                            Cart {cart.length > 0 && <span className="text-text-secondary text-sm font-normal">({cart.length} items)</span>}
                        </h3>
                        {cart.length === 0 ? (
                            <div className="text-center py-8 text-text-secondary">
                                <p className="text-3xl mb-2">🛒</p>
                                <p>Cart is empty</p>
                                <p className="text-xs mt-1">Scan a barcode or add products</p>
                            </div>
                        ) : (
                            <>
                                <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
                                    {cart.map((item) => {
                                        const unitPrice = item.price || parseFloat(item.selling_price) || 0;
                                        return (
                                            <div key={item.id} className="p-3 bg-surface-light rounded-xl">
                                                <div className="flex justify-between items-start mb-2">
                                                    <p className="font-medium text-sm">{item.name || item.product_name}</p>
                                                    <button onClick={() => handleRemoveFromCart(item.id)} className="text-red-400 hover:text-red-300">
                                                        <TrashIcon />
                                                    </button>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={() => handleUpdateQuantity(item.id, -1)} className="w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10">
                                                            <MinusIcon />
                                                        </button>
                                                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                                                        <button onClick={() => handleUpdateQuantity(item.id, 1)} className="w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10">
                                                            <PlusIcon />
                                                        </button>
                                                    </div>
                                                    <p className="font-medium">৳{(unitPrice * item.quantity).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="pt-4 border-t border-white/10">
                                    {/* Payment Type Selector */}
                                    <div className="mb-4">
                                        <label className="text-text-secondary text-sm block mb-2">Payment Type</label>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setPaymentType("paid")}
                                                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "paid"
                                                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                💵 Cash
                                            </button>
                                            <button
                                                onClick={() => setPaymentType("due")}
                                                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "due"
                                                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                📝 Due (Baki)
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex justify-between text-lg font-bold mb-4">
                                        <span>Total:</span>
                                        <span>৳{getCartTotal().toLocaleString()}</span>
                                    </div>
                                    <button
                                        onClick={handleDoCheckout}
                                        disabled={checkingOut}
                                        className="w-full py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                                    >
                                        {checkingOut ? "Processing..." : "Complete Sale"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
