"use client";

import { CloseIcon } from "@/components/dashboard/shared";

export function NewBakiModal({ showModal, setShowModal, customers }) {
    if (!showModal) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Create New Baki</h3>
                    <button 
                        onClick={() => setShowModal(false)}
                        className="text-text-secondary hover:text-text transition-colors"
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Customer</label>
                        <select className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none">
                            <option value="">Select customer</option>
                            {customers.map((customer, index) => (
                                <option key={index} value={customer.userId}>{customer.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Amount (৳)</label>
                        <input
                            type="number"
                            placeholder="Enter amount"
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Due Date</label>
                        <input
                            type="date"
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Description (Optional)</label>
                        <textarea
                            placeholder="Add notes about this baki"
                            rows={3}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none"
                        />
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button 
                        onClick={() => setShowModal(false)}
                        className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors"
                    >
                        Cancel
                    </button>
                    <button className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                        Create Baki
                    </button>
                </div>
            </div>
        </div>
    );
}

export function AddItemModal({ showModal, setShowModal, newItem, setNewItem, handleAddItem }) {
    if (!showModal) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
            <div className="bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Add New Item</h3>
                    <button 
                        onClick={() => setShowModal(false)}
                        className="text-text-secondary hover:text-text transition-colors"
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Product Name</label>
                        <input
                            type="text"
                            placeholder="e.g., Rice (1kg)"
                            value={newItem.name}
                            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Barcode</label>
                        <input
                            type="text"
                            placeholder="e.g., 8901234567890"
                            value={newItem.barcode}
                            onChange={(e) => setNewItem({...newItem, barcode: e.target.value})}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Price (৳)</label>
                        <input
                            type="number"
                            placeholder="Enter price"
                            value={newItem.price}
                            onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Initial Stock</label>
                        <input
                            type="number"
                            placeholder="Enter stock quantity"
                            value={newItem.stock}
                            onChange={(e) => setNewItem({...newItem, stock: e.target.value})}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Category</label>
                        <select 
                            value={newItem.category}
                            onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                        >
                            <option value="grocery">Grocery</option>
                            <option value="pharmacy">Pharmacy</option>
                            <option value="electronics">Electronics</option>
                            <option value="clothing">Clothing</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button 
                        onClick={() => setShowModal(false)}
                        className="flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleAddItem}
                        className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        Add Item
                    </button>
                </div>
            </div>
        </div>
    );
}
