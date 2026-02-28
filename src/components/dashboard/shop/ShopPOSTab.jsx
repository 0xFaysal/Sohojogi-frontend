"use client";

import {useState, useMemo, useRef, useEffect, useCallback} from "react";
import {
    BarcodeIcon,
    PlusIcon,
    TrashIcon,
    MinusIcon,
} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";
import {toast} from "react-toastify";

// Icons
const CameraIcon = () => (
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
            d='M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
        />
    </svg>
);
const SearchIcon = () => (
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
            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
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
const UserIcon = () => (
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
            d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        />
    </svg>
);

export function ShopPOSTab({
    products,
    cart,
    selectedCustomer,
    setSelectedCustomer,
    paymentType,
    setPaymentType,
    cashAmount,
    setCashAmount,
    dueDays,
    setDueDays,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeSearch,
    handleAddToCart,
    handleRemoveFromCart,
    handleUpdateQuantity,
    handleCheckout,
    getCartTotal,
    setShowAddItemModal,
    getTrustColor,
}) {
    const {customers, fetchCustomers, searchPOSCustomers} = useShopStore();
    const [productSearch, setProductSearch] = useState("");
    const [checkingOut, setCheckingOut] = useState(false);
    const [lastSale, setLastSale] = useState(null);
    const [cashTendered, setCashTendered] = useState("");

    // Customer search state
    const [customerSearch, setCustomerSearch] = useState("");
    const [customerResults, setCustomerResults] = useState([]);
    const [searchingCustomers, setSearchingCustomers] = useState(false);
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
    const customerSearchRef = useRef(null);
    const searchTimeoutRef = useRef(null);

    // Camera scanner state
    const [showCameraScanner, setShowCameraScanner] = useState(false);
    const scannerRef = useRef(null);
    const html5QrCodeRef = useRef(null);

    const productList = useMemo(() => products || [], [products]);
    const customerList = customers || [];

    // Filter products by search
    const filteredProducts = useMemo(() => {
        if (!productSearch) return productList;
        const q = productSearch.toLowerCase();
        return productList.filter(
            (p) =>
                p.product_name?.toLowerCase().includes(q) ||
                p.sku?.toLowerCase().includes(q) ||
                p.barcode?.includes(q),
        );
    }, [productList, productSearch]);

    // Customer search with debounce
    const handleCustomerSearch = useCallback(
        async (query) => {
            setCustomerSearch(query);
            if (searchTimeoutRef.current)
                clearTimeout(searchTimeoutRef.current);

            if (!query || query.length < 2) {
                setCustomerResults([]);
                setShowCustomerDropdown(false);
                return;
            }

            searchTimeoutRef.current = setTimeout(async () => {
                setSearchingCustomers(true);
                const results = await searchPOSCustomers(query);
                setCustomerResults(results || []);
                setShowCustomerDropdown(true);
                setSearchingCustomers(false);
            }, 400);
        },
        [searchPOSCustomers],
    );

    const handleSelectCustomer = (customer) => {
        setSelectedCustomer({
            id: customer.id,
            user_id: customer.id,
            full_name: customer.name,
            username: customer.username,
            email: customer.email,
            phone: customer.phone,
            profile_photo: customer.profile_photo,
            custom_credit_limit: customer.credit_limit,
            current_due_balance: customer.current_due,
            credit_score: customer.credit_score,
            tier: customer.tier,
            is_blocked: customer.is_blocked,
        });
        setCustomerSearch(customer.name || customer.phone || "");
        setShowCustomerDropdown(false);
    };

    const handleClearCustomer = () => {
        setSelectedCustomer(null);
        setCustomerSearch("");
        setCustomerResults([]);
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                customerSearchRef.current &&
                !customerSearchRef.current.contains(e.target)
            ) {
                setShowCustomerDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Camera barcode scanner
    const stopCameraScanner = useCallback(() => {
        if (html5QrCodeRef.current) {
            html5QrCodeRef.current
                .stop()
                .then(() => html5QrCodeRef.current.clear())
                .catch(() => {});
            html5QrCodeRef.current = null;
        }
        setShowCameraScanner(false);
    }, []);

    const startCameraScanner = useCallback(async () => {
        setShowCameraScanner(true);
        // Wait for DOM to render the scanner div
        setTimeout(async () => {
            try {
                const {Html5Qrcode} = await import("html5-qrcode");
                const scanner = new Html5Qrcode("pos-barcode-scanner");
                html5QrCodeRef.current = scanner;

                await scanner.start(
                    {facingMode: "environment"},
                    {
                        fps: 10,
                        qrbox: {width: 280, height: 150},
                        aspectRatio: 1.7778,
                    },
                    (decodedText) => {
                        // Barcode detected
                        setBarcodeInput(decodedText);
                        toast.success(`Scanned: ${decodedText}`);
                        stopCameraScanner();
                        // Auto-search after scan
                        setTimeout(() => handleBarcodeSearch(), 100);
                    },
                    () => {
                        // ignore scan errors (no barcode in frame)
                    },
                );
            } catch (err) {
                console.error("Camera error:", err);
                toast.error(
                    "Could not access camera. Please check permissions.",
                );
                setShowCameraScanner(false);
            }
        }, 200);
    }, [setBarcodeInput, handleBarcodeSearch, stopCameraScanner]);

    // Cleanup camera on unmount
    useEffect(() => {
        return () => {
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().catch(() => {});
            }
        };
    }, []);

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
        <div className='space-y-6'>
            <div className='grid lg:grid-cols-3 gap-6'>
                {/* Product Catalog - Left Column */}
                <div className='lg:col-span-2 space-y-6'>
                    {/* Barcode Scanner */}
                    <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                        <h3 className='font-semibold text-lg mb-4 flex items-center gap-2'>
                            <BarcodeIcon />
                            Scan Barcode
                        </h3>
                        <div className='flex gap-3'>
                            <input
                                type='text'
                                value={barcodeInput}
                                onChange={(e) =>
                                    setBarcodeInput(e.target.value)
                                }
                                onKeyDown={(e) =>
                                    e.key === "Enter" && handleBarcodeSearch()
                                }
                                placeholder='Scan or enter barcode...'
                                className='flex-1 px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                autoFocus
                            />
                            <button
                                onClick={handleBarcodeSearch}
                                className='px-6 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity'
                            >
                                Scan
                            </button>
                            <button
                                onClick={
                                    showCameraScanner
                                        ? stopCameraScanner
                                        : startCameraScanner
                                }
                                title={
                                    showCameraScanner
                                        ? "Stop Camera"
                                        : "Scan with Camera"
                                }
                                className={`px-4 py-3 rounded-xl font-medium transition-all ${
                                    showCameraScanner
                                        ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
                                        : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
                                }`}
                            >
                                <CameraIcon />
                            </button>
                        </div>

                        {/* Camera Scanner View */}
                        {showCameraScanner && (
                            <div className='mt-4'>
                                <div className='relative rounded-xl overflow-hidden border border-white/10 bg-black'>
                                    <div
                                        id='pos-barcode-scanner'
                                        className='w-full'
                                        style={{minHeight: 280}}
                                    />
                                    <div className='absolute top-3 right-3'>
                                        <button
                                            onClick={stopCameraScanner}
                                            className='p-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors'
                                        >
                                            <CloseIcon />
                                        </button>
                                    </div>
                                </div>
                                <p className='text-text-secondary text-xs mt-2 text-center'>
                                    Point your camera at a barcode to scan
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Product Search & List */}
                    <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                        <div className='flex justify-between items-center mb-4'>
                            <h3 className='font-semibold text-lg'>Products</h3>
                            <button
                                onClick={() => setShowAddItemModal(true)}
                                className='flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors'
                            >
                                <PlusIcon />
                                Add Product
                            </button>
                        </div>
                        <input
                            type='text'
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                            placeholder='Search products by name, SKU, barcode...'
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none mb-4'
                        />
                        <div className='space-y-3 max-h-[500px] overflow-y-auto'>
                            {filteredProducts.length === 0 ? (
                                <p className='text-text-secondary text-center py-6'>
                                    No products found
                                </p>
                            ) : (
                                filteredProducts.map((item) => {
                                    const price =
                                        parseFloat(
                                            item.discount_price ||
                                                item.selling_price,
                                        ) || 0;
                                    const stock = item.stock_quantity ?? "N/A";
                                    const isLow = item.is_low_stock;

                                    return (
                                        <div
                                            key={item.id}
                                            className='flex items-center justify-between p-4 bg-surface-light rounded-xl hover:bg-white/5 transition-colors'
                                        >
                                            <div className='flex-1'>
                                                <p className='font-medium'>
                                                    {item.product_name}
                                                </p>
                                                <p className='text-text-secondary text-sm'>
                                                    ৳{price.toLocaleString()}
                                                    {item.discount_price &&
                                                        item.selling_price &&
                                                        parseFloat(
                                                            item.discount_price,
                                                        ) <
                                                            parseFloat(
                                                                item.selling_price,
                                                            ) && (
                                                            <span className='line-through ml-2 text-xs'>
                                                                ৳
                                                                {parseFloat(
                                                                    item.selling_price,
                                                                ).toLocaleString()}
                                                            </span>
                                                        )}
                                                    {" • "}Stock:{" "}
                                                    <span
                                                        className={
                                                            isLow
                                                                ? "text-red-400"
                                                                : ""
                                                        }
                                                    >
                                                        {stock}
                                                    </span>
                                                    {item.sku &&
                                                        ` • ${item.sku}`}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    handleAddToCart({
                                                        ...item,
                                                        price,
                                                        name: item.product_name,
                                                    })
                                                }
                                                disabled={stock === 0}
                                                className='px-3 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-medium hover:bg-purple-500/30 transition-colors disabled:opacity-50'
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
                        <div className='bg-green-500/10 border border-green-500/20 rounded-2xl p-4'>
                            <div className='flex items-center gap-2 mb-2'>
                                <span className='text-green-400 text-lg'>
                                    ✅
                                </span>
                                <p className='text-green-400 font-medium'>
                                    Sale completed successfully!
                                </p>
                            </div>
                            <p className='text-text-secondary text-sm'>
                                {lastSale.sale_code || "Sale recorded"} • Total
                                items: {lastSale.total_items || cart.length}
                            </p>
                        </div>
                    )}
                </div>

                {/* Cart - Right Column */}
                <div className='space-y-6'>
                    {/* Customer Selection with Search */}
                    <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                        <h3 className='font-semibold text-lg mb-4 flex items-center gap-2'>
                            <UserIcon /> Select Customer
                        </h3>

                        {selectedCustomer ? (
                            /* Selected Customer Card */
                            <div>
                                <div className='flex items-center justify-between p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl'>
                                    <div className='flex items-center gap-3 min-w-0'>
                                        <div className='w-9 h-9 rounded-full bg-purple-500/30 flex items-center justify-center shrink-0 text-sm'>
                                            {selectedCustomer.full_name?.[0]?.toUpperCase() ||
                                                "?"}
                                        </div>
                                        <div className='min-w-0'>
                                            <p className='font-medium text-sm truncate'>
                                                {selectedCustomer.full_name}
                                            </p>
                                            <p className='text-text-secondary text-xs truncate'>
                                                {selectedCustomer.phone ||
                                                    selectedCustomer.email ||
                                                    "—"}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleClearCustomer}
                                        className='p-1.5 text-text-secondary hover:text-red-400 transition-colors shrink-0'
                                        title='Remove customer'
                                    >
                                        <CloseIcon />
                                    </button>
                                </div>

                                {/* Customer Details */}
                                <div className='mt-3 p-3 bg-surface-light rounded-xl space-y-1.5 text-sm'>
                                    <div className='flex justify-between'>
                                        <span className='text-text-secondary'>
                                            Credit Limit
                                        </span>
                                        <span>
                                            ৳
                                            {(
                                                parseFloat(
                                                    selectedCustomer.custom_credit_limit ||
                                                        selectedCustomer.platform_credit_limit,
                                                ) || 0
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-text-secondary'>
                                            Current Due
                                        </span>
                                        <span
                                            className={
                                                parseFloat(
                                                    selectedCustomer.current_due_balance,
                                                ) > 0
                                                    ? "text-red-400"
                                                    : ""
                                            }
                                        >
                                            ৳
                                            {(
                                                parseFloat(
                                                    selectedCustomer.current_due_balance,
                                                ) || 0
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    {selectedCustomer.credit_score > 0 && (
                                        <div className='flex justify-between'>
                                            <span className='text-text-secondary'>
                                                Credit Score
                                            </span>
                                            <span
                                                className={getTrustColor(
                                                    selectedCustomer.credit_score,
                                                )}
                                            >
                                                {selectedCustomer.credit_score}
                                            </span>
                                        </div>
                                    )}
                                    {selectedCustomer.is_blocked && (
                                        <p className='text-red-400 text-xs font-medium mt-1'>
                                            ⚠️ This customer is blocked
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            /* Customer Search */
                            <div className='relative' ref={customerSearchRef}>
                                <div className='relative'>
                                    <input
                                        type='text'
                                        value={customerSearch}
                                        onChange={(e) =>
                                            handleCustomerSearch(e.target.value)
                                        }
                                        onFocus={() =>
                                            customerResults.length > 0 &&
                                            setShowCustomerDropdown(true)
                                        }
                                        placeholder='Search by name, phone, email, username...'
                                        className='w-full pl-10 pr-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                    />
                                    <div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
                                        {searchingCustomers ? (
                                            <div className='w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin' />
                                        ) : (
                                            <SearchIcon />
                                        )}
                                    </div>
                                </div>

                                {/* Search Results Dropdown */}
                                {showCustomerDropdown && (
                                    <div className='absolute z-50 top-full left-0 right-0 mt-2 bg-surface border border-white/10 rounded-xl shadow-2xl max-h-64 overflow-y-auto'>
                                        {customerResults.length === 0 ? (
                                            <div className='p-4 text-center text-text-secondary text-sm'>
                                                {customerSearch.length >= 2
                                                    ? "No customers found"
                                                    : "Type at least 2 characters"}
                                            </div>
                                        ) : (
                                            customerResults.map((c) => (
                                                <button
                                                    key={c.id}
                                                    onClick={() =>
                                                        handleSelectCustomer(c)
                                                    }
                                                    className='w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0'
                                                >
                                                    <div className='w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 text-purple-400 text-sm font-medium'>
                                                        {c.name?.[0]?.toUpperCase() ||
                                                            "?"}
                                                    </div>
                                                    <div className='min-w-0 flex-1'>
                                                        <p className='font-medium text-sm truncate'>
                                                            {c.name}
                                                            {c.is_blocked && (
                                                                <span className='text-red-400 text-xs ml-2'>
                                                                    (Blocked)
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className='text-text-secondary text-xs truncate'>
                                                            {c.phone && (
                                                                <span>
                                                                    {c.phone}
                                                                </span>
                                                            )}
                                                            {c.email && (
                                                                <span className='ml-2'>
                                                                    • {c.email}
                                                                </span>
                                                            )}
                                                            {c.username && (
                                                                <span className='ml-2'>
                                                                    • @
                                                                    {c.username}
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>
                                                    {c.credit_score > 0 && (
                                                        <span
                                                            className={`text-xs font-medium ${getTrustColor(c.credit_score)}`}
                                                        >
                                                            {c.credit_score}
                                                        </span>
                                                    )}
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}

                                <p className='text-text-secondary text-xs mt-2'>
                                    Or continue as{" "}
                                    <strong className='text-text'>
                                        Walk-in Customer
                                    </strong>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Cart */}
                    <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                        <h3 className='font-semibold text-lg mb-4'>
                            Cart{" "}
                            {cart.length > 0 && (
                                <span className='text-text-secondary text-sm font-normal'>
                                    ({cart.length} items)
                                </span>
                            )}
                        </h3>
                        {cart.length === 0 ? (
                            <div className='text-center py-8 text-text-secondary'>
                                <p className='text-3xl mb-2'>🛒</p>
                                <p>Cart is empty</p>
                                <p className='text-xs mt-1'>
                                    Scan a barcode or add products
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className='space-y-3 mb-6 max-h-[300px] overflow-y-auto'>
                                    {cart.map((item) => {
                                        const unitPrice =
                                            item.price ||
                                            parseFloat(item.selling_price) ||
                                            0;
                                        return (
                                            <div
                                                key={item.id}
                                                className='p-3 bg-surface-light rounded-xl'
                                            >
                                                <div className='flex justify-between items-start mb-2'>
                                                    <p className='font-medium text-sm'>
                                                        {item.name ||
                                                            item.product_name}
                                                    </p>
                                                    <button
                                                        onClick={() =>
                                                            handleRemoveFromCart(
                                                                item.id,
                                                            )
                                                        }
                                                        className='text-red-400 hover:text-red-300'
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </div>
                                                <div className='flex items-center justify-between'>
                                                    <div className='flex items-center gap-2'>
                                                        <button
                                                            onClick={() =>
                                                                handleUpdateQuantity(
                                                                    item.id,
                                                                    -1,
                                                                )
                                                            }
                                                            className='w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10'
                                                        >
                                                            <MinusIcon />
                                                        </button>
                                                        <span className='w-8 text-center font-medium'>
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() =>
                                                                handleUpdateQuantity(
                                                                    item.id,
                                                                    1,
                                                                )
                                                            }
                                                            className='w-7 h-7 flex items-center justify-center bg-surface rounded-lg hover:bg-white/10'
                                                        >
                                                            <PlusIcon />
                                                        </button>
                                                    </div>
                                                    <p className='font-medium'>
                                                        ৳
                                                        {(
                                                            unitPrice *
                                                            item.quantity
                                                        ).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className='pt-4 border-t border-white/10'>
                                    {/* Payment Type Selector */}
                                    <div className='mb-4'>
                                        <label className='text-text-secondary text-sm block mb-2'>
                                            Payment Type
                                        </label>
                                        <div className='grid grid-cols-2 gap-2'>
                                            <button
                                                onClick={() =>
                                                    setPaymentType("paid")
                                                }
                                                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "paid"
                                                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                💵 Cash
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setPaymentType("due")
                                                }
                                                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "due"
                                                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                📝 Full Due
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setPaymentType("partial")
                                                }
                                                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "partial"
                                                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                💳 Partial Due
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setPaymentType("ssl")
                                                }
                                                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                                                    paymentType === "ssl"
                                                        ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                }`}
                                            >
                                                🔒 SSL Pay
                                            </button>
                                        </div>
                                    </div>

                                    {/* Cash Change Calculator */}
                                    {paymentType === "paid" &&
                                        cart.length > 0 && (
                                            <div className='mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl'>
                                                <label className='text-green-300 text-sm block mb-2'>
                                                    💵 Cash Tendered
                                                </label>
                                                <input
                                                    type='number'
                                                    min='0'
                                                    step='any'
                                                    value={cashTendered}
                                                    onChange={(e) =>
                                                        setCashTendered(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={`Min ৳${getCartTotal().toLocaleString()}`}
                                                    className='w-full px-3 py-2 bg-surface border border-white/10 rounded-lg text-white text-lg focus:border-green-500 focus:outline-none'
                                                    autoComplete='off'
                                                />
                                                {/* Quick amount buttons */}
                                                <div className='flex gap-2 mt-2 flex-wrap'>
                                                    {[
                                                        getCartTotal(),
                                                        ...[
                                                            50, 100, 500, 1000,
                                                            2000,
                                                        ].filter(
                                                            (v) =>
                                                                v >=
                                                                getCartTotal(),
                                                        ),
                                                    ]
                                                        .filter(
                                                            (v, i, a) =>
                                                                a.indexOf(v) ===
                                                                i,
                                                        )
                                                        .slice(0, 5)
                                                        .map((amt) => (
                                                            <button
                                                                key={amt}
                                                                type='button'
                                                                onClick={() =>
                                                                    setCashTendered(
                                                                        String(
                                                                            amt,
                                                                        ),
                                                                    )
                                                                }
                                                                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                                                                    parseFloat(
                                                                        cashTendered,
                                                                    ) === amt
                                                                        ? "bg-green-500 text-white"
                                                                        : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                                }`}
                                                            >
                                                                ৳
                                                                {amt.toLocaleString()}
                                                            </button>
                                                        ))}
                                                </div>
                                                {cashTendered &&
                                                    parseFloat(cashTendered) >
                                                        0 && (
                                                        <div className='mt-3 pt-2 border-t border-green-500/20'>
                                                            <div className='flex justify-between text-sm'>
                                                                <span className='text-text-secondary'>
                                                                    Total:
                                                                </span>
                                                                <span className='text-white'>
                                                                    ৳
                                                                    {getCartTotal().toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div className='flex justify-between text-sm mt-1'>
                                                                <span className='text-text-secondary'>
                                                                    Tendered:
                                                                </span>
                                                                <span className='text-green-400'>
                                                                    ৳
                                                                    {parseFloat(
                                                                        cashTendered,
                                                                    ).toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div
                                                                className={`flex justify-between text-lg font-bold mt-2 ${
                                                                    parseFloat(
                                                                        cashTendered,
                                                                    ) >=
                                                                    getCartTotal()
                                                                        ? "text-green-400"
                                                                        : "text-red-400"
                                                                }`}
                                                            >
                                                                <span>
                                                                    {parseFloat(
                                                                        cashTendered,
                                                                    ) >=
                                                                    getCartTotal()
                                                                        ? "Change:"
                                                                        : "Short:"}
                                                                </span>
                                                                <span>
                                                                    ৳
                                                                    {Math.abs(
                                                                        parseFloat(
                                                                            cashTendered,
                                                                        ) -
                                                                            getCartTotal(),
                                                                    ).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                            </div>
                                        )}

                                    {/* Partial Due: Cash amount input */}
                                    {paymentType === "partial" && (
                                        <div className='mb-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl'>
                                            <label className='text-orange-300 text-sm block mb-2'>
                                                Cash Amount
                                            </label>
                                            <input
                                                type='number'
                                                min='1'
                                                max={getCartTotal() - 1}
                                                value={cashAmount}
                                                onChange={(e) =>
                                                    setCashAmount(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder='Enter cash amount...'
                                                className='w-full px-3 py-2 bg-surface border border-white/10 rounded-lg text-white focus:border-orange-500 focus:outline-none'
                                            />
                                            {cashAmount &&
                                                parseFloat(cashAmount) > 0 && (
                                                    <div className='mt-2 text-sm space-y-1'>
                                                        <div className='flex justify-between text-green-400'>
                                                            <span>Cash:</span>
                                                            <span>
                                                                ৳
                                                                {parseFloat(
                                                                    cashAmount,
                                                                ).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <div className='flex justify-between text-yellow-400'>
                                                            <span>
                                                                Due (Baki):
                                                            </span>
                                                            <span>
                                                                ৳
                                                                {(
                                                                    getCartTotal() -
                                                                    parseFloat(
                                                                        cashAmount,
                                                                    )
                                                                ).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    )}

                                    {/* SSL Payment info */}
                                    {paymentType === "ssl" && (
                                        <div className='mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl'>
                                            <p className='text-blue-300 text-sm'>
                                                A payment request will be sent
                                                to the customer. They can pay
                                                via SSLCommerz from their
                                                dashboard.
                                            </p>
                                        </div>
                                    )}

                                    {/* Due Date Picker — shown for due, partial, and ssl */}
                                    {(paymentType === "due" ||
                                        paymentType === "partial") && (
                                        <div className='mb-4 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl'>
                                            <label className='text-purple-300 text-sm block mb-2'>
                                                📅 Due Date
                                            </label>
                                            <div className='flex gap-2 flex-wrap'>
                                                {[7, 15, 30, 60].map((d) => (
                                                    <button
                                                        key={d}
                                                        type='button'
                                                        onClick={() =>
                                                            setDueDays(d)
                                                        }
                                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                                                            dueDays === d
                                                                ? "bg-purple-500 text-white"
                                                                : "bg-surface-light text-text-secondary hover:bg-white/10"
                                                        }`}
                                                    >
                                                        {d} days
                                                    </button>
                                                ))}
                                                <input
                                                    type='number'
                                                    min='1'
                                                    max='90'
                                                    value={
                                                        ![
                                                            7, 15, 30, 60,
                                                        ].includes(dueDays)
                                                            ? dueDays
                                                            : ""
                                                    }
                                                    onChange={(e) =>
                                                        setDueDays(
                                                            parseInt(
                                                                e.target.value,
                                                            ) || 30,
                                                        )
                                                    }
                                                    placeholder='Custom'
                                                    className='w-20 px-2 py-1.5 bg-surface border border-white/10 rounded-lg text-white text-sm focus:border-purple-500 focus:outline-none'
                                                />
                                            </div>
                                            <p className='text-purple-400/60 text-xs mt-1.5'>
                                                Due on:{" "}
                                                {new Date(
                                                    Date.now() +
                                                        dueDays * 86400000,
                                                ).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                })}
                                            </p>
                                        </div>
                                    )}

                                    {/* Due/Partial/SSL warning if no customer selected */}
                                    {paymentType !== "paid" &&
                                        !selectedCustomer && (
                                            <div className='mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl'>
                                                <p className='text-red-400 text-sm'>
                                                    ⚠️ Please select a customer
                                                    for{" "}
                                                    {paymentType === "due"
                                                        ? "due"
                                                        : paymentType ===
                                                            "partial"
                                                          ? "partial due"
                                                          : "SSL"}{" "}
                                                    payment.
                                                </p>
                                            </div>
                                        )}

                                    <div className='flex justify-between text-lg font-bold mb-4'>
                                        <span>Total:</span>
                                        <span>
                                            ৳{getCartTotal().toLocaleString()}
                                        </span>
                                    </div>
                                    <button
                                        onClick={handleDoCheckout}
                                        disabled={
                                            checkingOut ||
                                            (paymentType !== "paid" &&
                                                !selectedCustomer)
                                        }
                                        className='w-full py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                                    >
                                        {checkingOut
                                            ? "Processing..."
                                            : paymentType === "ssl"
                                              ? "Send Payment Request"
                                              : "Complete Sale"}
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
