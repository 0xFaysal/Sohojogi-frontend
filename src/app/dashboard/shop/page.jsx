"use client";

import { useState, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRouter } from "next/navigation";
import dummyData from "@/data/dummyData.json";
import { FloatingChatButton } from "@/components/chat";
import { useChatStore } from "@/store/chatStore";
import { BellIcon, NotificationModal } from "@/components/dashboard/shared";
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
    NewBakiModal,
    AddItemModal
} from "@/components/dashboard/shop";

export default function ShopDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [showNewBakiModal, setShowNewBakiModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);
    
    // POS System State
    const [cart, setCart] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [paymentType, setPaymentType] = useState("paid");
    const [barcodeInput, setBarcodeInput] = useState("");
    const [inventory, setInventory] = useState([
        { id: 1, name: "Rice (5kg)", barcode: "8901234567890", price: 450, stock: 50, category: "grocery" },
        { id: 2, name: "Sugar (1kg)", barcode: "8901234567891", price: 85, stock: 100, category: "grocery" },
        { id: 3, name: "Cooking Oil (1L)", barcode: "8901234567892", price: 180, stock: 75, category: "grocery" },
        { id: 4, name: "Dal (1kg)", barcode: "8901234567893", price: 140, stock: 60, category: "grocery" },
        { id: 5, name: "Flour (2kg)", barcode: "8901234567894", price: 95, stock: 40, category: "grocery" },
        { id: 6, name: "Salt (1kg)", barcode: "8901234567895", price: 35, stock: 200, category: "grocery" },
        { id: 7, name: "Tea (250g)", barcode: "8901234567896", price: 120, stock: 80, category: "grocery" },
        { id: 8, name: "Soap", barcode: "8901234567897", price: 45, stock: 150, category: "grocery" },
    ]);
    const [orders, setOrders] = useState([]);
    const [newItem, setNewItem] = useState({ name: "", barcode: "", price: "", stock: "", category: "grocery" });
    
    // Chat store
    const { shopInitiateConversation } = useChatStore();

    // Get shop data from dummyData
    const shop = dummyData.shops[0];

    // Get shop's transactions and customers (they are nested inside the shop object)
    const shopTransactions = shop.recentTransactions || [];
    const customers = shop.customers || [];

    // Animation
    useGSAP(() => {
        gsap.fromTo(".dashboard-card", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 });
    }, [activeTab]);

    const getStatusColor = (status) => {
        switch (status) {
            case "paid": return "text-green-400 bg-green-500/20";
            case "pending": return "text-yellow-400 bg-yellow-500/20";
            case "overdue": return "text-red-400 bg-red-500/20";
            default: return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTrustColor = (score) => {
        if (score >= 80) return "text-green-400";
        if (score >= 60) return "text-yellow-400";
        return "text-red-400";
    };

    const getCategoryEmoji = (category) => {
        const emojis = { grocery: "🛒", pharmacy: "💊", electronics: "📱", clothing: "👕", restaurant: "🍜", hardware: "🔧" };
        return emojis[category] || "🏪";
    };

    // POS Functions
    const handleBarcodeSearch = () => {
        const item = inventory.find(i => i.barcode === barcodeInput);
        if (item) { handleAddToCart(item); setBarcodeInput(""); }
    };

    const handleAddToCart = (item) => {
        const existingItem = cart.find(i => i.id === item.id);
        if (existingItem) setCart(cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
        else setCart([...cart, { ...item, quantity: 1 }]);
    };

    const handleRemoveFromCart = (itemId) => setCart(cart.filter(i => i.id !== itemId));
    const handleRemoveItem = (itemId) => setInventory(inventory.filter(i => i.id !== itemId));

    const handleUpdateQuantity = (itemId, delta) => {
        setCart(cart.map(i => i.id === itemId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i).filter(i => i.quantity > 0));
    };

    const getCartTotal = () => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const handleCheckout = () => {
        if (cart.length === 0) return;
        const order = { id: `ORD-${Date.now()}`, items: cart, total: getCartTotal(), customer: selectedCustomer || { name: "Walk-in Customer" }, paymentType, status: paymentType === "paid" ? "completed" : "pending", date: new Date().toLocaleDateString() };
        setOrders([order, ...orders]); setCart([]); setSelectedCustomer(null); setPaymentType("paid");
    };

    const handleAddItem = () => {
        if (!newItem.name || !newItem.barcode || !newItem.price || !newItem.stock) return;
        setInventory([...inventory, { id: inventory.length + 1, ...newItem, price: parseFloat(newItem.price), stock: parseInt(newItem.stock) }]);
        setNewItem({ name: "", barcode: "", price: "", stock: "", category: "grocery" }); setShowAddItemModal(false);
    };

    const handleMessageCustomer = (customer) => {
        shopInitiateConversation(shop.id, shop.shopName, customer.userId, customer.name);
        router.push(`/dashboard/shop/chat?customer=${customer.userId}`);
    };

    return (
        <div ref={containerRef} className="min-h-screen bg-background text-text">
            <ShopSidebar activeTab={activeTab} setActiveTab={setActiveTab} shop={shop} getCategoryEmoji={getCategoryEmoji} setShowNewBakiModal={setShowNewBakiModal} />
            <ShopMobileHeader 
                shop={shop} 
                getCategoryEmoji={getCategoryEmoji} 
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                notificationCount={customers.filter(c => c.currentBaki > 0).length}
                router={router}
            />
            <ShopMobileTabBar activeTab={activeTab} setActiveTab={setActiveTab} router={router} />

            <main className="lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold">
                            {activeTab === "overview" && "Shop Dashboard"}
                            {activeTab === "pos" && "POS System"}
                            {activeTab === "customers" && "Customer Management"}
                            {activeTab === "transactions" && "Transaction History"}
                            {activeTab === "baki" && "Baki Management"}
                            {activeTab === "settings" && "Shop Settings"}
                        </h1>
                        <p className="text-text-secondary">
                            {activeTab === "overview" && "Monitor your shop's performance and pending bakis."}
                            {activeTab === "pos" && "Process sales and manage inventory."}
                            {activeTab === "customers" && "View and manage your customers."}
                            {activeTab === "transactions" && "View all your shop transactions."}
                            {activeTab === "baki" && "Track and collect pending payments."}
                            {activeTab === "settings" && "Manage your shop settings."}
                        </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-4">
                        <button 
                            onClick={() => setShowNotifications(true)}
                            className="relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors"
                        >
                            <BellIcon />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">{customers.filter(c => c.currentBaki > 0).length}</span>
                        </button>
                    </div>
                </div>

                {activeTab === "overview" && <ShopOverviewTab shop={shop} customers={customers} transactions={shopTransactions} setActiveTab={setActiveTab} getTrustColor={getTrustColor} getStatusColor={getStatusColor} />}
                {activeTab === "pos" && <ShopPOSTab inventory={inventory} cart={cart} orders={orders} customers={customers} selectedCustomer={selectedCustomer} setSelectedCustomer={setSelectedCustomer} paymentType={paymentType} setPaymentType={setPaymentType} barcodeInput={barcodeInput} setBarcodeInput={setBarcodeInput} handleBarcodeSearch={handleBarcodeSearch} handleAddToCart={handleAddToCart} handleRemoveFromCart={handleRemoveFromCart} handleRemoveItem={handleRemoveItem} handleUpdateQuantity={handleUpdateQuantity} handleCheckout={handleCheckout} getCartTotal={getCartTotal} setShowAddItemModal={setShowAddItemModal} getTrustColor={getTrustColor} />}
                {activeTab === "customers" && <ShopCustomersTab customers={customers} searchQuery={searchQuery} setSearchQuery={setSearchQuery} handleMessageCustomer={handleMessageCustomer} getTrustColor={getTrustColor} />}
                {activeTab === "transactions" && <ShopTransactionsTab transactions={shopTransactions} getStatusColor={getStatusColor} />}
                {activeTab === "baki" && <ShopBakiTab shop={shop} customers={customers} />}
                {activeTab === "settings" && <ShopSettingsTab shop={shop} getCategoryEmoji={getCategoryEmoji} />}
            </main>

            <NewBakiModal showModal={showNewBakiModal} setShowModal={setShowNewBakiModal} customers={customers} />
            <AddItemModal showModal={showAddItemModal} setShowModal={setShowAddItemModal} newItem={newItem} setNewItem={setNewItem} handleAddItem={handleAddItem} />
            <NotificationModal showModal={showNotifications} setShowModal={setShowNotifications} userType="shop" userData={shop} />
            <FloatingChatButton currentUserId={shop.id} userType="shop" />
        </div>
    );
}
