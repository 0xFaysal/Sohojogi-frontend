"use client";

import { useState, useRef, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dummyData from "@/data/dummyData.json";
import { FloatingChatButton } from "@/components/chat";
import { useChatStore } from "@/store/chatStore";

// Icons
const DashboardIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const CustomersIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const TransactionsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
);

const BakiIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const SettingsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const LogoutIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const BellIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const PhoneIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
);

const ChatIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

const POSIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const BarcodeIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
    </svg>
);

const TrashIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const MinusIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
);

export default function ShopDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [showNewBakiModal, setShowNewBakiModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [barcodeInput, setBarcodeInput] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [paymentType, setPaymentType] = useState("paid"); // "paid" or "baki" (debt)
    const containerRef = useRef(null);

    // Chat store
    const { shopMessageCustomer } = useChatStore();

    // Get shop data (first shop for demo)
    const shop = dummyData.shops[0];

    // Handle messaging a customer - redirect to chat page
    const handleMessageCustomer = (customer) => {
        shopMessageCustomer(
            shop.id,
            shop.shopName,
            customer.userId,
            customer.name,
            '' // Empty - don't auto-send message, let user type in chat page
        );
        router.push(`/dashboard/shop/chat?customer=${customer.userId}`);
    };

    // POS State
    const [inventory, setInventory] = useState([
        { id: "prod_001", name: "Rice (1kg)", barcode: "8901234567890", price: 85, stock: 150, category: "grocery" },
        { id: "prod_002", name: "Dal (500g)", barcode: "8901234567891", price: 120, stock: 80, category: "grocery" },
        { id: "prod_003", name: "Cooking Oil (1L)", barcode: "8901234567892", price: 185, stock: 50, category: "grocery" },
        { id: "prod_004", name: "Bread", barcode: "8901234567893", price: 40, stock: 30, category: "grocery" },
        { id: "prod_005", name: "Milk (1L)", barcode: "8901234567894", price: 65, stock: 25, category: "grocery" },
        { id: "prod_006", name: "Eggs (12 pcs)", barcode: "8901234567895", price: 140, stock: 40, category: "grocery" },
        { id: "prod_007", name: "Sugar (1kg)", barcode: "8901234567896", price: 95, stock: 60, category: "grocery" },
        { id: "prod_008", name: "Salt (1kg)", barcode: "8901234567897", price: 30, stock: 100, category: "grocery" },
    ]);

    const [cart, setCart] = useState([]);
    const [orders, setOrders] = useState([]);
    const [newItem, setNewItem] = useState({
        name: "",
        barcode: "",
        price: "",
        stock: "",
        category: "grocery"
    });

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }
        );
    }, [activeTab]);

    const tabs = [
        { id: "overview", label: "Overview", icon: DashboardIcon },
        { id: "pos", label: "POS System", icon: POSIcon },
        { id: "customers", label: "Customers", icon: CustomersIcon },
        { id: "transactions", label: "Transactions", icon: TransactionsIcon },
        { id: "baki", label: "Baki Management", icon: BakiIcon },
        { id: "settings", label: "Settings", icon: SettingsIcon },
    ];

    const getCategoryEmoji = (category) => {
        const emojis = {
            grocery: "🛒",
            pharmacy: "💊",
            electronics: "📱",
            clothing: "👕",
            restaurant: "🍽️",
            other: "🏪"
        };
        return emojis[category] || "🏪";
    };

    // All customers from all users for demo
    const allCustomers = [
        ...shop.customers,
        {
            userId: "user_003",
            name: "Kamal Hossain",
            creditLimit: 4000,
            currentBaki: 2500,
            trustScore: 82,
            lastTransaction: "2024-12-25",
            phone: "01812345678"
        },
        {
            userId: "user_004",
            name: "Salma Akter",
            creditLimit: 2500,
            currentBaki: 800,
            trustScore: 90,
            lastTransaction: "2024-12-26",
            phone: "01923456789"
        }
    ];

    const filteredCustomers = allCustomers.filter(customer =>
        customer.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Transactions state - now managed as state to support POS transactions
    const [allTransactions, setAllTransactions] = useState([
        { id: "txn_001", customerName: "Rahim Uddin", amount: 1500, type: "baki", status: "paid", date: "2024-12-20" },
        { id: "txn_002", customerName: "Fatima Begum", amount: 850, type: "baki", status: "pending", date: "2024-12-22" },
        { id: "txn_003", customerName: "Kamal Hossain", amount: 2500, type: "baki", status: "pending", date: "2024-12-25" },
        { id: "txn_004", customerName: "Salma Akter", amount: 800, type: "baki", status: "pending", date: "2024-12-26" },
        { id: "txn_005", customerName: "Rahim Uddin", amount: 2200, type: "baki", status: "paid", date: "2024-12-15" },
        { id: "txn_006", customerName: "Fatima Begum", amount: 1200, type: "baki", status: "paid", date: "2024-12-10" },
    ]);

    const getStatusColor = (status) => {
        switch (status) {
            case "paid": return "text-green-400 bg-green-500/20";
            case "pending": return "text-yellow-400 bg-yellow-500/20";
            case "overdue": return "text-red-400 bg-red-500/20";
            default: return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTrustColor = (score) => {
        if (score >= 90) return "text-green-400";
        if (score >= 70) return "text-yellow-400";
        return "text-red-400";
    };

    // POS Functions
    const handleAddItem = () => {
        if (!newItem.name || !newItem.barcode || !newItem.price || !newItem.stock) {
            alert("Please fill all fields");
            return;
        }
        const item = {
            id: `prod_${Date.now()}`,
            ...newItem,
            price: parseFloat(newItem.price),
            stock: parseInt(newItem.stock)
        };
        setInventory([...inventory, item]);
        setNewItem({ name: "", barcode: "", price: "", stock: "", category: "grocery" });
        setShowAddItemModal(false);
    };

    const handleRemoveItem = (itemId) => {
        setInventory(inventory.filter(item => item.id !== itemId));
    };

    const handleBarcodeSearch = () => {
        if (!barcodeInput) return;
        const item = inventory.find(i => i.barcode === barcodeInput);
        if (item) {
            handleAddToCart(item);
            setBarcodeInput("");
        } else {
            alert("Product not found with this barcode");
        }
    };

    const handleAddToCart = (item) => {
        const existing = cart.find(c => c.id === item.id);
        if (existing) {
            if (existing.quantity >= item.stock) {
                alert("Not enough stock");
                return;
            }
            setCart(cart.map(c => 
                c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
            ));
        } else {
            setCart([...cart, { ...item, quantity: 1 }]);
        }
    };

    const handleRemoveFromCart = (itemId) => {
        setCart(cart.filter(c => c.id !== itemId));
    };

    const handleUpdateQuantity = (itemId, delta) => {
        setCart(cart.map(c => {
            if (c.id === itemId) {
                const newQty = c.quantity + delta;
                if (newQty < 1) return c;
                if (newQty > c.stock) {
                    alert("Not enough stock");
                    return c;
                }
                return { ...c, quantity: newQty };
            }
            return c;
        }));
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            alert("Cart is empty");
            return;
        }
        if (!selectedCustomer) {
            alert("Please select a customer");
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const currentDate = new Date().toISOString().split('T')[0];
        
        const order = {
            id: `order_${Date.now()}`,
            customer: selectedCustomer,
            items: cart,
            total,
            date: currentDate,
            status: "completed"
        };
        
        setOrders([order, ...orders]);
        
        // Add transaction to transactions list
        const newTransaction = {
            id: `txn_${Date.now()}`,
            customerName: selectedCustomer.name,
            amount: total,
            type: paymentType === "paid" ? "sale" : "baki",
            status: paymentType,
            date: currentDate
        };
        setAllTransactions([newTransaction, ...allTransactions]);
        
        // Update inventory - fix race condition by using single state update
        setInventory(prevInventory => {
            const updatedInventory = [...prevInventory];
            cart.forEach(cartItem => {
                const itemIndex = updatedInventory.findIndex(item => item.id === cartItem.id);
                if (itemIndex !== -1) {
                    updatedInventory[itemIndex] = {
                        ...updatedInventory[itemIndex],
                        stock: updatedInventory[itemIndex].stock - cartItem.quantity
                    };
                }
            });
            return updatedInventory;
        });
        
        setCart([]);
        setSelectedCustomer(null);
        setPaymentType("paid"); // Reset to default
        alert(`Order completed successfully! Transaction added as ${paymentType === "paid" ? "Paid" : "Debt (Baki)"}.`);
    };

    const getCartTotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    return (
        <div ref={containerRef} className="min-h-screen bg-background text-text">
            {/* Sidebar - Desktop */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50">
                {/* Shop Logo & Name */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                            {getCategoryEmoji(shop.category)}
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">{shop.shopName}</h2>
                            <p className="text-text-secondary text-sm capitalize">{shop.category}</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                activeTab === tab.id
                                    ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30"
                                    : "text-text-secondary hover:bg-white/5 hover:text-text"
                            }`}
                        >
                            <tab.icon />
                            <span className="font-medium">{tab.label}</span>
                        </button>
                    ))}
                    
                    {/* Messages Link */}
                    <Link
                        href="/dashboard/shop/chat"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-text-secondary hover:bg-white/5 hover:text-text"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span className="font-medium">Messages</span>
                    </Link>
                </nav>

                {/* Quick Actions */}
                <div className="p-4 border-t border-white/10">
                    <button 
                        onClick={() => setShowNewBakiModal(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        <PlusIcon />
                        <span>New Baki</span>
                    </button>
                </div>

                {/* Logout */}
                <div className="p-4 border-t border-white/10">
                    <Link
                        href="/"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-200"
                    >
                        <LogoutIcon />
                        <span className="font-medium">Logout</span>
                    </Link>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
                        {getCategoryEmoji(shop.category)}
                    </div>
                    <span className="font-bold">{shop.shopName}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button className="relative">
                        <BellIcon />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                            3
                        </span>
                    </button>
                </div>
            </header>

            {/* Mobile Tab Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50">
                {tabs.slice(0, 3).map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                            activeTab === tab.id
                                ? "text-purple-400"
                                : "text-text-secondary"
                        }`}
                    >
                        <tab.icon />
                        <span className="text-xs">{tab.label.split(" ")[0]}</span>
                    </button>
                ))}
                {/* Messages Button */}
                <button
                    onClick={() => router.push('/dashboard/shop/chat')}
                    className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-purple-400"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="text-xs">Messages</span>
                </button>
                <button
                    onClick={() => setActiveTab("settings")}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                        activeTab === "settings"
                            ? "text-purple-400"
                            : "text-text-secondary"
                    }`}
                >
                    <SettingsIcon />
                    <span className="text-xs">Settings</span>
                </button>
            </div>

            {/* Main Content */}
            <main className="lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold">
                            {activeTab === "overview" && "Dashboard Overview"}
                            {activeTab === "pos" && "POS System"}
                            {activeTab === "customers" && "Customer Management"}
                            {activeTab === "transactions" && "Transaction History"}
                            {activeTab === "baki" && "Baki Management"}
                            {activeTab === "settings" && "Shop Settings"}
                        </h1>
                        <p className="text-text-secondary">
                            {activeTab === "pos" && "Manage inventory, process sales, and handle orders."}
                            {activeTab !== "pos" && "Manage your shop's credit system efficiently."}
                        </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-4">
                        <button className="relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors">
                            <BellIcon />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                                3
                            </span>
                        </button>
                        <button 
                            onClick={() => setShowNewBakiModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                        >
                            <PlusIcon />
                            <span>New Baki</span>
                        </button>
                    </div>
                </div>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                        <span className="text-green-400 text-lg">৳</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Monthly Revenue</span>
                                </div>
                                <p className="text-2xl font-bold">৳{shop.monthlyRevenue.toLocaleString()}</p>
                                <p className="text-green-400 text-sm mt-1">+12% from last month</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                                        <span className="text-yellow-400 text-lg">⏳</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Pending Baki</span>
                                </div>
                                <p className="text-2xl font-bold">৳{shop.pendingBaki.toLocaleString()}</p>
                                <p className="text-yellow-400 text-sm mt-1">From {shop.activeCustomers} customers</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                        <span className="text-blue-400 text-lg">👥</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Total Customers</span>
                                </div>
                                <p className="text-2xl font-bold">{shop.totalCustomers}</p>
                                <p className="text-blue-400 text-sm mt-1">{shop.activeCustomers} active</p>
                            </div>

                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                        <span className="text-purple-400 text-lg">⭐</span>
                                    </div>
                                    <span className="text-text-secondary text-sm">Shop Rating</span>
                                </div>
                                <p className="text-2xl font-bold">{shop.rating}/5.0</p>
                                <p className="text-purple-400 text-sm mt-1">{shop.totalTransactions} reviews</p>
                            </div>
                        </div>

                        {/* Charts Row */}
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Baki Overview */}
                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <h3 className="font-semibold text-lg mb-6">Baki Overview</h3>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-text-secondary">Collected</span>
                                            <span className="font-medium">৳{shop.collectedBaki.toLocaleString()}</span>
                                        </div>
                                        <div className="h-3 bg-surface-light rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                                                style={{ width: `${(shop.collectedBaki / (shop.collectedBaki + shop.pendingBaki)) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-text-secondary">Pending</span>
                                            <span className="font-medium">৳{shop.pendingBaki.toLocaleString()}</span>
                                        </div>
                                        <div className="h-3 bg-surface-light rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                                                style={{ width: `${(shop.pendingBaki / (shop.collectedBaki + shop.pendingBaki)) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-white/10">
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Collection Rate</span>
                                            <span className="text-green-400 font-bold">
                                                {((shop.collectedBaki / (shop.collectedBaki + shop.pendingBaki)) * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Customers */}
                            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-semibold text-lg">Recent Customers</h3>
                                    <button 
                                        onClick={() => setActiveTab("customers")}
                                        className="text-purple-400 text-sm hover:underline"
                                    >
                                        View All
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {allCustomers.slice(0, 4).map((customer, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-surface-light rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                                    {customer.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium">{customer.name}</p>
                                                    <p className="text-text-secondary text-sm">
                                                        Trust: <span className={getTrustColor(customer.trustScore)}>{customer.trustScore}%</span>
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className={customer.currentBaki > 0 ? "text-yellow-400 font-medium" : "text-green-400 font-medium"}>
                                                    ৳{customer.currentBaki.toLocaleString()}
                                                </p>
                                                <p className="text-text-secondary text-xs">current baki</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Recent Transactions */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-semibold text-lg">Recent Transactions</h3>
                                <button 
                                    onClick={() => setActiveTab("transactions")}
                                    className="text-purple-400 text-sm hover:underline"
                                >
                                    View All
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                            <th className="pb-3 font-medium">Customer</th>
                                            <th className="pb-3 font-medium">Amount</th>
                                            <th className="pb-3 font-medium">Date</th>
                                            <th className="pb-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allTransactions.slice(0, 5).map((txn) => (
                                            <tr key={txn.id} className="border-b border-white/5">
                                                <td className="py-4">{txn.customerName}</td>
                                                <td className="py-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                                <td className="py-4 text-text-secondary">{txn.date}</td>
                                                <td className="py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status)}`}>
                                                        {txn.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* POS System Tab */}
                {activeTab === "pos" && (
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
                                            const customer = allCustomers.find(c => c.userId === e.target.value);
                                            setSelectedCustomer(customer || null);
                                        }}
                                        className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                    >
                                        <option value="">Walk-in Customer</option>
                                        {allCustomers.map((customer, index) => (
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
                )}

                {/* Customers Tab */}
                {activeTab === "customers" && (
                    <div className="space-y-6">
                        {/* Search & Filter */}
                        <div className="flex flex-col lg:flex-row gap-4">
                            <div className="flex-1 relative">
                                <SearchIcon />
                                <input
                                    type="text"
                                    placeholder="Search customers..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">
                                    <SearchIcon />
                                </div>
                            </div>
                            <button className="px-6 py-3 bg-surface border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                                Filter
                            </button>
                        </div>

                        {/* Customers Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredCustomers.map((customer, index) => (
                                <div key={index} className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                                                {customer.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold">{customer.name}</p>
                                                <p className="text-text-secondary text-sm flex items-center gap-1">
                                                    <PhoneIcon />
                                                    {customer.phone || "01XXXXXXXXX"}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`text-sm font-medium ${getTrustColor(customer.trustScore)}`}>
                                            {customer.trustScore}%
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Credit Limit</span>
                                            <span className="font-medium">৳{customer.creditLimit.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Current Baki</span>
                                            <span className={`font-medium ${customer.currentBaki > 0 ? "text-yellow-400" : "text-green-400"}`}>
                                                ৳{customer.currentBaki.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Last Transaction</span>
                                            <span>{customer.lastTransaction}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                                        <button className="flex-1 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-colors">
                                            New Baki
                                        </button>
                                        <button 
                                            onClick={() => handleMessageCustomer(customer)}
                                            className="flex items-center justify-center gap-1 py-2 px-3 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors"
                                        >
                                            <ChatIcon />
                                            <span className="hidden sm:inline">Message</span>
                                        </button>
                                        <button className="flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Transactions Tab */}
                {activeTab === "transactions" && (
                    <div className="space-y-6">
                        {/* Filters */}
                        <div className="flex flex-wrap gap-3">
                            <button className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-xl text-sm font-medium">
                                All
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Pending
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Paid
                            </button>
                            <button className="px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm font-medium text-text-secondary hover:bg-white/5">
                                Overdue
                            </button>
                        </div>

                        {/* Transactions Table */}
                        <div className="dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-text-secondary text-sm bg-surface-light">
                                            <th className="p-4 font-medium">Transaction ID</th>
                                            <th className="p-4 font-medium">Customer</th>
                                            <th className="p-4 font-medium">Amount</th>
                                            <th className="p-4 font-medium">Type</th>
                                            <th className="p-4 font-medium">Date</th>
                                            <th className="p-4 font-medium">Status</th>
                                            <th className="p-4 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allTransactions.map((txn) => (
                                            <tr key={txn.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="p-4 font-mono text-sm text-text-secondary">#{txn.id.slice(-4)}</td>
                                                <td className="p-4">{txn.customerName}</td>
                                                <td className="p-4 font-medium">৳{txn.amount.toLocaleString()}</td>
                                                <td className="p-4 capitalize">{txn.type}</td>
                                                <td className="p-4 text-text-secondary">{txn.date}</td>
                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(txn.status)}`}>
                                                        {txn.status}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    {txn.status === "pending" && (
                                                        <button className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors">
                                                            Mark Paid
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Baki Management Tab */}
                {activeTab === "baki" && (
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <p className="text-text-secondary text-sm mb-1">Total Outstanding</p>
                                <p className="text-2xl font-bold text-yellow-400">৳{shop.pendingBaki.toLocaleString()}</p>
                            </div>
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <p className="text-text-secondary text-sm mb-1">Due Today</p>
                                <p className="text-2xl font-bold text-red-400">৳4,500</p>
                            </div>
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <p className="text-text-secondary text-sm mb-1">Due This Week</p>
                                <p className="text-2xl font-bold text-orange-400">৳12,800</p>
                            </div>
                            <div className="dashboard-card bg-surface rounded-2xl p-5 border border-white/10">
                                <p className="text-text-secondary text-sm mb-1">Collected Today</p>
                                <p className="text-2xl font-bold text-green-400">৳3,200</p>
                            </div>
                        </div>

                        {/* Pending Baki List */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Pending Collections</h3>
                            <div className="space-y-4">
                                {allCustomers.filter(c => c.currentBaki > 0).map((customer, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                                {customer.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium">{customer.name}</p>
                                                <p className="text-text-secondary text-sm">
                                                    Last: {customer.lastTransaction}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-yellow-400 font-bold text-lg">
                                                    ৳{customer.currentBaki.toLocaleString()}
                                                </p>
                                                <p className="text-text-secondary text-xs">pending</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </button>
                                                <button className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors">
                                                    <PhoneIcon />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === "settings" && (
                    <div className="space-y-6">
                        {/* Shop Profile */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Shop Profile</h3>
                            <div className="flex flex-col lg:flex-row gap-8">
                                <div className="flex flex-col items-center">
                                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl mb-4">
                                        {getCategoryEmoji(shop.category)}
                                    </div>
                                    <button className="text-purple-400 text-sm font-medium hover:underline">
                                        Change Logo
                                    </button>
                                </div>
                                <div className="flex-1 grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-text-secondary text-sm block mb-2">Shop Name</label>
                                        <input
                                            type="text"
                                            defaultValue={shop.shopName}
                                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm block mb-2">Owner Name</label>
                                        <input
                                            type="text"
                                            defaultValue={shop.ownerName}
                                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm block mb-2">Email</label>
                                        <input
                                            type="email"
                                            defaultValue={shop.email}
                                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm block mb-2">Phone</label>
                                        <input
                                            type="tel"
                                            defaultValue={shop.phone}
                                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-text-secondary text-sm block mb-2">Address</label>
                                        <input
                                            type="text"
                                            defaultValue={shop.address}
                                            className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end mt-6 pt-6 border-t border-white/10">
                                <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                                    Save Changes
                                </button>
                            </div>
                        </div>

                        {/* Business Details */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Business Details</h3>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">Trade License</label>
                                    <input
                                        type="text"
                                        defaultValue={shop.tradeLicense}
                                        className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        readOnly
                                    />
                                </div>
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">TIN Number</label>
                                    <input
                                        type="text"
                                        defaultValue={shop.tinNumber}
                                        className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        readOnly
                                    />
                                </div>
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">NID Number</label>
                                    <input
                                        type="text"
                                        defaultValue={shop.nid}
                                        className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none"
                                        readOnly
                                    />
                                </div>
                                <div>
                                    <label className="text-text-secondary text-sm block mb-2">Category</label>
                                    <input
                                        type="text"
                                        defaultValue={shop.category}
                                        className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none capitalize"
                                        readOnly
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Credit Settings */}
                        <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                            <h3 className="font-semibold text-lg mb-6">Credit Settings</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Auto-approve new customers</p>
                                        <p className="text-text-secondary text-sm">Automatically approve credit for verified customers</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Payment reminders</p>
                                        <p className="text-text-secondary text-sm">Send automatic reminders before due date</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                                    <div>
                                        <p className="font-medium">Default credit period</p>
                                        <p className="text-text-secondary text-sm">Standard days before payment is due</p>
                                    </div>
                                    <select className="px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none">
                                        <option>7 days</option>
                                        <option>14 days</option>
                                        <option>30 days</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* New Baki Modal */}
            {showNewBakiModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
                    <div className="bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Create New Baki</h3>
                            <button 
                                onClick={() => setShowNewBakiModal(false)}
                                className="text-text-secondary hover:text-text transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-text-secondary text-sm block mb-2">Customer</label>
                                <select className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none">
                                    <option value="">Select customer</option>
                                    {allCustomers.map((customer, index) => (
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
                                onClick={() => setShowNewBakiModal(false)}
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
            )}

            {/* Add Item Modal */}
            {showAddItemModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
                    <div className="bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Add New Item</h3>
                            <button 
                                onClick={() => setShowAddItemModal(false)}
                                className="text-text-secondary hover:text-text transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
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
                                onClick={() => setShowAddItemModal(false)}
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
            )}

            {/* Support Chat */}
            <FloatingChatButton currentUserId={shop.id} userType="shop" />
        </div>
    );
}
