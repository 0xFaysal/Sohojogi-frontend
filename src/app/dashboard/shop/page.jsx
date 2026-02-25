"use client";

import {useState, useRef, useEffect, useCallback} from "react";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {useRouter} from "next/navigation";
import {FloatingChatButton} from "@/components/chat";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import {toast} from "react-toastify";
import {useShopStore} from "@/store/shopStore";
import {useAuthStore} from "@/store/authStore";
import useNotificationSocket from "@/hooks/useNotificationSocket";
import {
    ShopSidebar,
    ShopMobileHeader,
    ShopMobileTabBar,
    ShopOverviewTab,
    ShopPOSTab,
    ShopCustomersTab,
    ShopTransactionsTab,
    ShopBakiTab,
    ShopSettingsTab,
    ShopProductsTab,
    ShopReportsTab,
    NewBakiModal,
    AddItemModal,
} from "@/components/dashboard/shop";

export default function ShopDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [showNewBakiModal, setShowNewBakiModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);
    const authUser = useAuthStore((s) => s.user);

    // Real-time socket notifications
    const {unreadCount} = useNotificationSocket("shop");

    // Shop store
    const {
        shop,
        shopLoading,
        fetchShopProfile,
        dashboard,
        dashboardLoading,
        fetchDashboard,
        customers,
        customersLoading,
        fetchCustomers,
        dues,
        duesLoading,
        fetchDues,
        duesDashboard,
        fetchDuesDashboard,
        products,
        productsLoading,
        fetchProducts,
        productCategories,
        fetchProductCategories,
        payments,
        paymentsLoading,
        fetchPayments,
        customersTotal,
    } = useShopStore();

    // POS local state (cart is client-side, sale completion is API)
    const [cart, setCart] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [paymentType, setPaymentType] = useState("paid");
    const [cashAmount, setCashAmount] = useState("");
    const [dueDays, setDueDays] = useState(30);
    const [barcodeInput, setBarcodeInput] = useState("");

    // Initial data load
    useEffect(() => {
        fetchShopProfile();
        fetchDashboard();
    }, [fetchShopProfile, fetchDashboard]);

    // Load tab-specific data when tab changes
    useEffect(() => {
        switch (activeTab) {
            case "customers":
                fetchCustomers({page: 1});
                break;
            case "baki":
                fetchDues({page: 1});
                fetchDuesDashboard();
                break;
            case "products":
                fetchProducts({page: 1});
                fetchProductCategories();
                break;
            case "transactions":
                // ShopTransactionsTab loads its own data
                break;
            case "pos":
                fetchProducts({page: 1, limit: 100});
                break;
        }
    }, [
        activeTab,
        fetchCustomers,
        fetchDues,
        fetchDuesDashboard,
        fetchProducts,
        fetchProductCategories,
        fetchPayments,
    ]);

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            {opacity: 0, y: 20},
            {opacity: 1, y: 0, duration: 0.5, stagger: 0.1},
        );
    }, [activeTab]);

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "paid":
            case "completed":
                return "text-green-400 bg-green-500/20";
            case "pending":
            case "pending_approval":
                return "text-yellow-400 bg-yellow-500/20";
            case "overdue":
            case "defaulted":
                return "text-red-400 bg-red-500/20";
            case "active":
            case "partially_paid":
                return "text-blue-400 bg-blue-500/20";
            default:
                return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTrustColor = (score) => {
        if (score >= 700) return "text-green-400";
        if (score >= 550) return "text-yellow-400";
        return "text-red-400";
    };

    const getCategoryEmoji = (category) => {
        const emojis = {
            grocery: "🛒",
            pharmacy: "💊",
            electronics: "📱",
            clothing: "👕",
            restaurant: "🍜",
            hardware: "🔧",
            vegetables: "🥬",
        };
        return emojis[category?.toLowerCase()] || "🏪";
    };

    // POS Functions
    const handleAddToCart = useCallback((item) => {
        setCart((prev) => {
            const existing = prev.find((i) => i.id === item.id);
            if (existing)
                return prev.map((i) =>
                    i.id === item.id ? {...i, quantity: i.quantity + 1} : i,
                );
            return [...prev, {...item, quantity: 1}];
        });
    }, []);

    const handleBarcodeSearch = useCallback(async () => {
        if (!barcodeInput) return;
        const product = await useShopStore
            .getState()
            .lookupBarcode(barcodeInput);
        if (product) {
            const price =
                parseFloat(product.discount_price || product.selling_price) ||
                0;
            handleAddToCart({...product, price, name: product.product_name});
            setBarcodeInput("");
        }
    }, [barcodeInput, handleAddToCart]);

    const handleRemoveFromCart = (itemId) =>
        setCart((prev) => prev.filter((i) => i.id !== itemId));

    const handleUpdateQuantity = (itemId, delta) => {
        setCart((prev) =>
            prev.map((i) =>
                i.id === itemId
                    ? {...i, quantity: Math.max(1, i.quantity + delta)}
                    : i,
            ),
        );
    };

    const getCartTotal = () =>
        cart.reduce(
            (acc, item) =>
                acc + (item.price || item.selling_price || 0) * item.quantity,
            0,
        );

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        const total = getCartTotal();

        // Build payments array based on payment type
        let paymentsArr = [];
        if (paymentType === "paid") {
            paymentsArr = [{method: "CASH", amount: total}];
        } else if (paymentType === "due") {
            if (!selectedCustomer) {
                toast.error("Please select a customer for due payment");
                return;
            }
            paymentsArr = [{method: "DUE", amount: total}];
        } else if (paymentType === "partial") {
            if (!selectedCustomer) {
                toast.error("Please select a customer for partial due");
                return;
            }
            const cash = parseFloat(cashAmount) || 0;
            if (cash <= 0 || cash >= total) {
                toast.error("Cash amount must be between 0 and the total");
                return;
            }
            paymentsArr = [
                {method: "CASH", amount: cash},
                {method: "DUE", amount: total - cash},
            ];
        } else if (paymentType === "ssl") {
            if (!selectedCustomer) {
                toast.error("Please select a customer for SSL payment request");
                return;
            }
            // For SSL, send as SSL_COMMERZ so backend auto-approves the due and sends payment request
            paymentsArr = [{method: "SSL_COMMERZ", amount: total}];
        }

        const saleData = {
            items: cart.map((item) => ({
                product_id: item.id,
                variant_id: item.variant_id || null,
                quantity: item.quantity,
                discount_amount: 0,
            })),
            payments: paymentsArr,
            ...(selectedCustomer && {
                customer_id: selectedCustomer.id || selectedCustomer.user_id,
            }),
            ...(paymentType !== "paid" && {due_days: dueDays}),
        };
        const result = await useShopStore.getState().completeSale(saleData);
        if (!result.error) {
            setCart([]);
            setSelectedCustomer(null);
            setPaymentType("paid");
            setCashAmount("");
            setDueDays(30);
            // Refresh data after successful sale
            fetchCustomers({page: 1});
            fetchProducts({page: 1, limit: 100});
            fetchDashboard();
        }
        return result;
    };

    const handleMessageCustomer = (customer) => {
        router.push(
            `/dashboard/shop/chat?target_type=USER&target_id=${customer.user_id || customer.userId}`,
        );
    };

    // Compute overdue count for notification badge
    const overdueCount =
        dashboard?.overdue?.count || duesDashboard?.overdue_count || 0;

    // Build shop display object from API data
    const shopDisplay = shop
        ? {
              id: shop.id,
              shopName: shop.shop_name || shop.shopName || "My Shop",
              category: shop.shop_type || shop.category || "grocery",
              rating: shop.rating || 0,
              logo_url: shop.logo_url,
              shop_code: shop.shop_code,
          }
        : {id: authUser?.id, shopName: "Loading...", category: "grocery"};

    if (shopLoading && !shop) {
        return (
            <div className='min-h-screen bg-background text-text flex items-center justify-center'>
                <div className='text-center'>
                    <div className='w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4' />
                    <p className='text-text-secondary'>
                        Loading shop dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className='min-h-screen bg-background text-text'
        >
            <ShopSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                shop={shopDisplay}
                getCategoryEmoji={getCategoryEmoji}
                setShowNewBakiModal={setShowNewBakiModal}
            />
            <ShopMobileHeader
                shop={shopDisplay}
                getCategoryEmoji={getCategoryEmoji}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                notificationCount={unreadCount}
                router={router}
            />
            <ShopMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                router={router}
            />

            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Shop Dashboard"}
                            {activeTab === "pos" && "POS System"}
                            {activeTab === "customers" && "Customer Management"}
                            {activeTab === "transactions" &&
                                "Transaction History"}
                            {activeTab === "baki" && "Baki Management"}
                            {activeTab === "products" && "Product Management"}
                            {activeTab === "reports" && "Reports & Analytics"}
                            {activeTab === "settings" && "Shop Settings"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                "Monitor your shop's performance and pending bakis."}
                            {activeTab === "pos" &&
                                "Process sales and manage inventory."}
                            {activeTab === "customers" &&
                                "View and manage your customers."}
                            {activeTab === "transactions" &&
                                "View all your shop transactions."}
                            {activeTab === "baki" &&
                                "Track and collect pending payments."}
                            {activeTab === "products" &&
                                "Manage your product catalog and inventory."}
                            {activeTab === "reports" &&
                                "View analytics and business insights."}
                            {activeTab === "settings" &&
                                "Manage your shop settings."}
                        </p>
                    </div>
                    <div className='hidden lg:flex items-center gap-4'>
                        <button
                            onClick={() => setShowNotifications(true)}
                            className='relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors'
                        >
                            <BellIcon />
                            {unreadCount > 0 && (
                                <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center animate-pulse'>
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {activeTab === "overview" && (
                    <ShopOverviewTab
                        dashboard={dashboard}
                        loading={dashboardLoading}
                        setActiveTab={setActiveTab}
                        getTrustColor={getTrustColor}
                        getStatusColor={getStatusColor}
                    />
                )}
                {activeTab === "pos" && (
                    <ShopPOSTab
                        products={products}
                        cart={cart}
                        selectedCustomer={selectedCustomer}
                        setSelectedCustomer={setSelectedCustomer}
                        paymentType={paymentType}
                        setPaymentType={setPaymentType}
                        cashAmount={cashAmount}
                        setCashAmount={setCashAmount}
                        dueDays={dueDays}
                        setDueDays={setDueDays}
                        barcodeInput={barcodeInput}
                        setBarcodeInput={setBarcodeInput}
                        handleBarcodeSearch={handleBarcodeSearch}
                        handleAddToCart={handleAddToCart}
                        handleRemoveFromCart={handleRemoveFromCart}
                        handleUpdateQuantity={handleUpdateQuantity}
                        handleCheckout={handleCheckout}
                        getCartTotal={getCartTotal}
                        setShowAddItemModal={setShowAddItemModal}
                        getTrustColor={getTrustColor}
                    />
                )}
                {activeTab === "customers" && (
                    <ShopCustomersTab
                        customers={customers}
                        total={customersTotal}
                        loading={customersLoading}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        handleMessageCustomer={handleMessageCustomer}
                        getTrustColor={getTrustColor}
                    />
                )}
                {activeTab === "transactions" && (
                    <ShopTransactionsTab getStatusColor={getStatusColor} />
                )}
                {activeTab === "baki" && (
                    <ShopBakiTab
                        dues={dues}
                        duesDashboard={duesDashboard}
                        loading={duesLoading}
                        getStatusColor={getStatusColor}
                    />
                )}
                {activeTab === "products" && <ShopProductsTab />}
                {activeTab === "reports" && <ShopReportsTab />}
                {activeTab === "settings" && (
                    <ShopSettingsTab
                        shop={shop}
                        getCategoryEmoji={getCategoryEmoji}
                    />
                )}
            </main>

            <NewBakiModal
                showModal={showNewBakiModal}
                setShowModal={setShowNewBakiModal}
            />
            <AddItemModal
                showModal={showAddItemModal}
                setShowModal={setShowAddItemModal}
            />
            <NotificationModal
                showModal={showNotifications}
                setShowModal={setShowNotifications}
                userType='shop'
                userData={shopDisplay}
                onNavigate={(target) => {
                    if (target?.tab === "transactions") {
                        setActiveTab("dues");
                    } else if (target?.tab) {
                        setActiveTab(target.tab);
                    }
                }}
            />
            <FloatingChatButton
                currentUserId={shopDisplay.id}
                userType='shop'
            />
        </div>
    );
}
