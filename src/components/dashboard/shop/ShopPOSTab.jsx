"use client";

import { BarcodeIcon, PlusIcon, TrashIcon, MinusIcon } from "@/components/dashboard/shared";

export function ShopPOSTab({
    inventory,
    cart,
    orders,
    customers,
    selectedCustomer,
    setSelectedCustomer,
    paymentType,
    setPaymentType,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeSearch,
    handleAddToCart,
    handleRemoveFromCart,
    handleRemoveItem,
    handleUpdateQuantity,
    handleCheckout,
    getCartTotal,
    setShowAddItemModal,
    getTrustColor
}) {
    return (
        <div className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Inventory Management - Left Column */}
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
                                onKeyPress={(e) => e.key === 'Enter' && handleBarcodeSearch()}
                                placeholder="Scan or enter barcode..."
                                className="flex-1 px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                            />
                            <button
                                onClick={handleBarcodeSearch}
                                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                            >
                                Scan
                            </button>
                        </div>
                    </div>

                    {/* Inventory List */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-semibold text-lg">Inventory</h3>
                            <button
                                onClick={() => setShowAddItemModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors"
                            >
                                <PlusIcon />
                                Add Item
                            </button>
                        </div>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                            {inventory.map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-4 bg-surface-light rounded-xl hover:bg-white/5 transition-colors">
                                    <div className="flex-1">
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-text-secondary text-sm">
                                            ৳{item.price} • Stock: {item.stock} • {item.barcode}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleAddToCart(item)}
                                            className="px-3 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-medium hover:bg-purple-500/30 transition-colors"
                                        >
                                            Add to Cart
                                        </button>
                                        <button
                                            onClick={() => handleRemoveItem(item.id)}
                                            className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                        >
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-6">Recent Orders</h3>
                        {orders.length === 0 ? (
                            <div className="text-center py-8 text-text-secondary">
                                No orders yet
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {orders.slice(0, 5).map((order) => (
                                    <div key={order.id} className="p-4 bg-surface-light rounded-xl">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-medium">{order.customer.name}</p>
                                                <p className="text-text-secondary text-sm">{order.date}</p>
                                            </div>
                                            <span className="px-3 py-1 rounded-full text-xs font-medium text-green-400 bg-green-500/20">
                                                {order.status}
                                            </span>
                                        </div>
                                        <div className="text-sm text-text-secondary">
                                            {order.items.length} items • Total: ৳{order.total.toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Cart - Right Column */}
                <div className="space-y-6">
                    {/* Customer Selection */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">Select Customer</h3>
                        <select
                            value={selectedCustomer?.userId || ""}
                            onChange={(e) => {
                                const customer = customers.find(c => c.userId === e.target.value);
                                setSelectedCustomer(customer || null);
                            }}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        >
                            <option value="">Walk-in Customer</option>
                            {customers.map((customer, index) => (
                                <option key={index} value={customer.userId}>
                                    {customer.name} ({customer.phone || "N/A"})
                                </option>
                            ))}
                        </select>
                        {selectedCustomer && (
                            <div className="mt-4 p-3 bg-purple-500/10 rounded-xl">
                                <p className="text-sm"><strong>Credit Limit:</strong> ৳{selectedCustomer.creditLimit.toLocaleString()}</p>
                                <p className="text-sm"><strong>Current Baki:</strong> ৳{selectedCustomer.currentBaki.toLocaleString()}</p>
                                <p className="text-sm"><strong>Trust Score:</strong> <span className={getTrustColor(selectedCustomer.trustScore)}>{selectedCustomer.trustScore}%</span></p>
                            </div>
                        )}
                    </div>

                    {/* Cart */}
                    <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <h3 className="font-semibold text-lg mb-4">Cart</h3>
                        {cart.length === 0 ? (
                            <div className="text-center py-8 text-text-secondary">
                                Cart is empty
                            </div>
                        ) : (
                            <>
                                <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
                                    {cart.map((item) => (
                                        <div key={item.id} className="p-3 bg-surface-light rounded-xl">
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="font-medium text-sm">{item.name}</p>
                                                <button
                                                    onClick={() => handleRemoveFromCart(item.id)}
                                                    className="text-red-400 hover:text-red-300"
                                                >
                                                    <TrashIcon />
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.id, -1)}
                                                        className="w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10"
                                                    >
                                                        <MinusIcon />
                                                    </button>
                                                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.id, 1)}
                                                        className="w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10"
                                                    >
                                                        <PlusIcon />
                                                    </button>
                                                </div>
                                                <p className="font-medium">৳{(item.price * item.quantity).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ))}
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
                                                💵 Paid
                                            </button>
                                            <button
                                                onClick={() => setPaymentType("pending")}
                                                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "pending"
                                                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                📝 Debt (Baki)
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-between text-lg font-bold mb-4">
                                        <span>Total:</span>
                                        <span>৳{getCartTotal().toLocaleString()}</span>
                                    </div>
                                    <button
                                        onClick={handleCheckout}
                                        className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                                    >
                                        Complete Sale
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
