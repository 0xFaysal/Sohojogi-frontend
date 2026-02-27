"use client";

import {useState, useEffect, useRef} from "react";
import {CloseIcon} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";

export function NewBakiModal({showModal, setShowModal}) {
    const {searchPOSCustomers, createDue} = useShopStore();
    const [form, setForm] = useState({
        customer_id: "",
        amount: "",
        due_date: "",
        description: "",
        items: [],
    });
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const searchTimer = useRef(null);
    const dropdownRef = useRef(null);

    // Reset state when modal closes
    useEffect(() => {
        if (!showModal) {
            setSearchQuery("");
            setSearchResults([]);
            setSelectedCustomer(null);
            setShowDropdown(false);
            setForm({
                customer_id: "",
                amount: "",
                due_date: "",
                description: "",
                items: [],
            });
        }
    }, [showModal]);

    // Debounced customer search
    useEffect(() => {
        if (!searchQuery.trim() || searchQuery.trim().length < 2) {
            setSearchResults([]);
            setShowDropdown(false);
            return;
        }
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(async () => {
            setSearching(true);
            const results = await searchPOSCustomers(searchQuery.trim());
            setSearchResults(
                Array.isArray(results)
                    ? results
                    : results?.customers || results?.data || [],
            );
            setShowDropdown(true);
            setSearching(false);
        }, 300);
        return () => clearTimeout(searchTimer.current);
    }, [searchQuery, searchPOSCustomers]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelectCustomer = (customer) => {
        const userId = customer.user_id || customer.id;
        setSelectedCustomer(customer);
        setForm((f) => ({...f, customer_id: userId}));
        setSearchQuery("");
        setSearchResults([]);
        setShowDropdown(false);
    };

    const handleClearCustomer = () => {
        setSelectedCustomer(null);
        setForm((f) => ({...f, customer_id: ""}));
        setSearchQuery("");
        setSearchResults([]);
    };

    const handleSubmit = async () => {
        if (!form.customer_id || !form.amount) return;
        setSubmitting(true);
        const result = await createDue({
            user_id: form.customer_id,
            amount: parseFloat(form.amount),
            ...(form.due_date ? {due_date: form.due_date} : {}),
            ...(form.description ? {description: form.description} : {}),
        });
        setSubmitting(false);
        if (!result.error) {
            setForm({
                customer_id: "",
                amount: "",
                due_date: "",
                description: "",
                items: [],
            });
            setSelectedCustomer(null);
            setSearchQuery("");
            setShowModal(false);
        }
    };

    if (!showModal) return null;

    return (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4'>
            <div className='bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10'>
                <div className='flex justify-between items-center mb-6'>
                    <h3 className='text-xl font-bold'>Create New Baki</h3>
                    <button
                        onClick={() => setShowModal(false)}
                        className='text-text-secondary hover:text-text transition-colors'
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className='space-y-4'>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Customer *
                        </label>

                        {/* Selected customer badge */}
                        {selectedCustomer ? (
                            <div className='flex items-center gap-3 px-4 py-3 bg-purple-500/10 border border-purple-500/30 rounded-xl'>
                                <div className='flex-1 min-w-0'>
                                    <p className='font-medium text-sm truncate'>
                                        {selectedCustomer.full_name ||
                                            selectedCustomer.name ||
                                            selectedCustomer.username}
                                    </p>
                                    <p className='text-text-secondary text-xs truncate'>
                                        {[
                                            selectedCustomer.phone,
                                            selectedCustomer.email,
                                            selectedCustomer.username,
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                                <button
                                    onClick={handleClearCustomer}
                                    className='text-text-secondary hover:text-white transition-colors shrink-0'
                                    title='Clear selection'
                                >
                                    <svg
                                        className='w-4 h-4'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M6 18L18 6M6 6l12 12'
                                        />
                                    </svg>
                                </button>
                            </div>
                        ) : (
                            /* Search input + dropdown */
                            <div className='relative' ref={dropdownRef}>
                                <div className='relative'>
                                    <svg
                                        className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                                        />
                                    </svg>
                                    <input
                                        type='text'
                                        placeholder='Search by username, email, or phone...'
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        onFocus={() =>
                                            searchResults.length > 0 &&
                                            setShowDropdown(true)
                                        }
                                        className='w-full pl-9 pr-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none text-sm'
                                    />
                                    {searching && (
                                        <div className='absolute right-3 top-1/2 -translate-y-1/2'>
                                            <div className='w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                                        </div>
                                    )}
                                </div>

                                {/* Dropdown results */}
                                {showDropdown && (
                                    <div className='absolute z-20 top-full left-0 right-0 mt-1 bg-surface border border-white/10 rounded-xl shadow-xl max-h-52 overflow-y-auto'>
                                        {searchResults.length > 0 ? (
                                            searchResults.map((customer) => {
                                                const uid =
                                                    customer.user_id ||
                                                    customer.id;
                                                return (
                                                    <button
                                                        key={uid}
                                                        onMouseDown={(e) =>
                                                            e.preventDefault()
                                                        }
                                                        onClick={() =>
                                                            handleSelectCustomer(
                                                                customer,
                                                            )
                                                        }
                                                        className='w-full px-4 py-3 text-left hover:bg-surface-light transition-colors border-b border-white/5 last:border-0 first:rounded-t-xl last:rounded-b-xl'
                                                    >
                                                        <p className='font-medium text-sm'>
                                                            {customer.full_name ||
                                                                customer.name ||
                                                                customer.username}
                                                        </p>
                                                        <p className='text-text-secondary text-xs mt-0.5'>
                                                            {[
                                                                customer.username,
                                                                customer.phone,
                                                                customer.email,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(" · ")}
                                                        </p>
                                                    </button>
                                                );
                                            })
                                        ) : (
                                            <div className='px-4 py-3 text-sm text-text-secondary text-center'>
                                                No users found
                                            </div>
                                        )}
                                    </div>
                                )}

                                {searchQuery.trim().length > 0 &&
                                    searchQuery.trim().length < 2 && (
                                        <p className='text-xs text-text-secondary mt-1'>
                                            Type at least 2 characters to search
                                        </p>
                                    )}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Amount (৳) *
                        </label>
                        <input
                            type='number'
                            placeholder='Enter amount'
                            value={form.amount}
                            onChange={(e) =>
                                setForm({...form, amount: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        />
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Due Date
                        </label>
                        <input
                            type='date'
                            value={form.due_date}
                            onChange={(e) =>
                                setForm({...form, due_date: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        />
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Description (Optional)
                        </label>
                        <textarea
                            placeholder='Add notes about this baki'
                            rows={3}
                            value={form.description}
                            onChange={(e) =>
                                setForm({...form, description: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none'
                        />
                    </div>
                </div>
                <div className='flex gap-3 mt-6'>
                    <button
                        onClick={() => setShowModal(false)}
                        className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={
                            submitting || !form.customer_id || !form.amount
                        }
                        className='flex-1 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {submitting ? "Creating..." : "Create Baki"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function AddItemModal({showModal, setShowModal}) {
    const {createProduct, productCategories, fetchProductCategories} =
        useShopStore();
    const [form, setForm] = useState({
        product_name: "",
        barcode: "",
        selling_price: "",
        cost_price: "",
        stock_quantity: "",
        category_id: "",
        sku: "",
        description: "",
        unit: "piece",
        track_inventory: true,
        low_stock_threshold: "10",
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (
            showModal &&
            (!productCategories || productCategories.length === 0)
        ) {
            fetchProductCategories();
        }
    }, [showModal, productCategories, fetchProductCategories]);

    const handleSubmit = async () => {
        if (!form.product_name || !form.selling_price) return;
        setSubmitting(true);
        const result = await createProduct({
            product_name: form.product_name,
            selling_price: parseFloat(form.selling_price),
            ...(form.cost_price
                ? {cost_price: parseFloat(form.cost_price)}
                : {}),
            ...(form.barcode ? {barcode: form.barcode} : {}),
            ...(form.sku ? {sku: form.sku} : {}),
            ...(form.description ? {description: form.description} : {}),
            ...(form.category_id ? {category_id: form.category_id} : {}),
            ...(form.stock_quantity
                ? {initial_stock: parseInt(form.stock_quantity)}
                : {}),
            unit: form.unit,
            track_inventory: form.track_inventory,
            low_stock_threshold: parseInt(form.low_stock_threshold) || 10,
        });
        setSubmitting(false);
        if (!result.error) {
            setForm({
                product_name: "",
                barcode: "",
                selling_price: "",
                cost_price: "",
                stock_quantity: "",
                category_id: "",
                sku: "",
                description: "",
                unit: "piece",
                track_inventory: true,
                low_stock_threshold: "10",
            });
            setShowModal(false);
        }
    };

    if (!showModal) return null;

    return (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-100 p-4'>
            <div className='bg-surface rounded-2xl p-6 w-full max-w-lg border border-white/10 max-h-[90vh] overflow-y-auto'>
                <div className='flex justify-between items-center mb-6'>
                    <h3 className='text-xl font-bold'>Add New Product</h3>
                    <button
                        onClick={() => setShowModal(false)}
                        className='text-text-secondary hover:text-text transition-colors'
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className='space-y-4'>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Product Name *
                        </label>
                        <input
                            type='text'
                            placeholder='e.g., Rice (5kg)'
                            value={form.product_name}
                            onChange={(e) =>
                                setForm({...form, product_name: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        />
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Selling Price (৳) *
                            </label>
                            <input
                                type='number'
                                placeholder='0.00'
                                value={form.selling_price}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        selling_price: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Cost Price (৳)
                            </label>
                            <input
                                type='number'
                                placeholder='0.00'
                                value={form.cost_price}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        cost_price: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Barcode
                            </label>
                            <input
                                type='text'
                                placeholder='e.g., 8901234567890'
                                value={form.barcode}
                                onChange={(e) =>
                                    setForm({...form, barcode: e.target.value})
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                SKU
                            </label>
                            <input
                                type='text'
                                placeholder='e.g., RICE-5KG'
                                value={form.sku}
                                onChange={(e) =>
                                    setForm({...form, sku: e.target.value})
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Initial Stock
                            </label>
                            <input
                                type='number'
                                placeholder='0'
                                value={form.stock_quantity}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        stock_quantity: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Unit
                            </label>
                            <select
                                value={form.unit}
                                onChange={(e) =>
                                    setForm({...form, unit: e.target.value})
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            >
                                <option value='piece'>Piece</option>
                                <option value='kg'>Kilogram</option>
                                <option value='g'>Gram</option>
                                <option value='liter'>Liter</option>
                                <option value='ml'>Milliliter</option>
                                <option value='dozen'>Dozen</option>
                                <option value='pack'>Pack</option>
                                <option value='box'>Box</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Category
                        </label>
                        <select
                            value={form.category_id}
                            onChange={(e) =>
                                setForm({...form, category_id: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        >
                            <option value=''>No category</option>
                            {(productCategories || []).map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Description
                        </label>
                        <textarea
                            placeholder='Product description'
                            rows={2}
                            value={form.description}
                            onChange={(e) =>
                                setForm({...form, description: e.target.value})
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none resize-none'
                        />
                    </div>
                    <div className='flex items-center justify-between p-3 bg-surface-light rounded-xl'>
                        <span className='text-sm'>Track Inventory</span>
                        <label className='relative inline-flex items-center cursor-pointer'>
                            <input
                                type='checkbox'
                                className='sr-only peer'
                                checked={form.track_inventory}
                                onChange={() =>
                                    setForm({
                                        ...form,
                                        track_inventory: !form.track_inventory,
                                    })
                                }
                            />
                            <div className="w-9 h-5 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                    </div>
                </div>
                <div className='flex gap-3 mt-6'>
                    <button
                        onClick={() => setShowModal(false)}
                        className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={
                            submitting ||
                            !form.product_name ||
                            !form.selling_price
                        }
                        className='flex-1 py-3 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {submitting ? "Adding..." : "Add Product"}
                    </button>
                </div>
            </div>
        </div>
    );
}
