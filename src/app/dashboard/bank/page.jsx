"use client";

import {useState, useRef} from "react";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import {useRouter} from "next/navigation";
import dummyData from "@/data/dummyData.json";
import {FloatingChatButton} from "@/components/chat";
import {useChatStore} from "@/store/chatStore";

// Icons
const DashboardIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z'
        />
    </svg>
);

const ApplicationsIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
        />
    </svg>
);

const UsersIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'
        />
    </svg>
);

const ReportsIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
        />
    </svg>
);

const SettingsIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
        />
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
        />
    </svg>
);

const LogoutIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
        />
    </svg>
);

const BellIcon = () => (
    <svg
        className='w-6 h-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'
        />
    </svg>
);

const SearchIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
        />
    </svg>
);

const CheckIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M5 13l4 4L19 7'
        />
    </svg>
);

const XIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
        />
    </svg>
);

const EyeIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
        />
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
        />
    </svg>
);

export default function BankAgentDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [showLoanOfferModal, setShowLoanOfferModal] = useState(false);
    const [selectedUserForOffer, setSelectedUserForOffer] = useState(null);
    const containerRef = useRef(null);

    // Chat store
    const {bankInitiateConversation} = useChatStore();

    // Get bank agent data
    const agent = dummyData.bankAgent;
    const {users, loanApplications, banks} = dummyData;
    const currentBank = banks.find((b) => b.id === agent.bankId) || banks[0];

    // Handle sending loan offer to user - redirects to chat page after
    const handleSendLoanOffer = (user, offerDetails) => {
        const loanOffer = {
            amount: offerDetails.amount || 50000,
            interestRate: offerDetails.interestRate || 12,
            tenure: offerDetails.tenure || 12,
            monthlyEMI: Math.round(
                (offerDetails.amount * (1 + offerDetails.interestRate / 100)) /
                    offerDetails.tenure,
            ),
            message: `🎉 Congratulations ${user.firstName}! Based on your excellent credit score (${user.creditScore}), you are eligible for a special personal loan offer from ${currentBank?.bankName || "BRAC Bank"}!`,
        };

        bankInitiateConversation(
            agent.bankId,
            currentBank?.bankName || agent.bankName,
            user.id,
            `${user.firstName} ${user.lastName}`,
            loanOffer,
        );
        setShowLoanOfferModal(false);
        setSelectedUserForOffer(null);
        // Redirect to chat page with the user's conversation
        router.push(`/dashboard/bank/chat?user=${user.id}`);
    };

    // Filter applications assigned to this agent
    const myApplications = loanApplications.filter((app) =>
        agent.assignedApplications.includes(app.id),
    );

    // Calculate stats
    const pendingApplications = myApplications.filter(
        (app) => app.status === "pending",
    ).length;
    const approvedApplications = agent.approvedThisMonth;
    const rejectedApplications = agent.rejectedThisMonth;
    const totalApplications = myApplications.length;

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            {opacity: 0, y: 20},
            {opacity: 1, y: 0, duration: 0.5, stagger: 0.1},
        );
    }, [activeTab]);

    const tabs = [
        {id: "overview", label: "Overview", icon: DashboardIcon},
        {id: "applications", label: "Applications", icon: ApplicationsIcon},
        {id: "users", label: "User Lookup", icon: UsersIcon},
        {id: "reports", label: "Reports", icon: ReportsIcon},
        {id: "settings", label: "Settings", icon: SettingsIcon},
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case "approved":
                return "text-green-400 bg-green-500/20";
            case "pending":
                return "text-yellow-400 bg-yellow-500/20";
            case "rejected":
                return "text-red-400 bg-red-500/20";
            case "under_review":
                return "text-blue-400 bg-blue-500/20";
            default:
                return "text-gray-400 bg-gray-500/20";
        }
    };

    const getTierColor = (tier) => {
        const colors = {
            A: "text-green-400",
            B: "text-blue-400",
            C: "text-yellow-400",
            D: "text-orange-400",
            F: "text-red-400",
        };
        return colors[tier] || "text-gray-400";
    };

    const getCreditScoreColor = (score) => {
        if (score >= 700) return "text-green-400";
        if (score >= 600) return "text-blue-400";
        if (score >= 500) return "text-yellow-400";
        return "text-red-400";
    };

    const filteredApplications = myApplications.filter(
        (app) =>
            app.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.schemeName.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const filteredUsers = users.filter(
        (user) =>
            `${user.firstName} ${user.lastName}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.phone.includes(searchQuery),
    );

    return (
        <div
            ref={containerRef}
            className='min-h-screen bg-background text-text'
        >
            {/* Sidebar - Desktop */}
            <aside className='fixed left-0 top-0 h-full w-64 bg-surface border-r border-white/10 hidden lg:flex flex-col z-50'>
                {/* Bank Logo & Agent Info */}
                <div className='p-6 border-b border-white/10'>
                    <div className='flex items-center gap-3 mb-4'>
                        <div className='w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl'>
                            🏦
                        </div>
                        <div>
                            <h2 className='font-bold text-lg'>
                                {agent.bankName}
                            </h2>
                            <p className='text-text-secondary text-sm'>
                                {agent.branch}
                            </p>
                        </div>
                    </div>
                    <div className='p-3 bg-surface-light rounded-xl'>
                        <p className='font-medium text-sm'>{agent.name}</p>
                        <p className='text-text-secondary text-xs'>
                            {agent.designation}
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className='flex-1 p-4 space-y-2 overflow-y-auto'>
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                activeTab === tab.id
                                    ? "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30"
                                    : "text-text-secondary hover:bg-white/5 hover:text-text"
                            }`}
                        >
                            <tab.icon />
                            <span className='font-medium'>{tab.label}</span>
                        </button>
                    ))}

                    {/* Messages Link */}
                    <Link
                        href='/dashboard/bank/chat'
                        className='w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-text-secondary hover:bg-white/5 hover:text-text'
                    >
                        <svg
                            className='w-5 h-5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'
                            />
                        </svg>
                        <span className='font-medium'>Messages</span>
                    </Link>
                </nav>

                {/* Logout */}
                <div className='p-4 border-t border-white/10'>
                    <Link
                        href='/'
                        className='w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-200'
                    >
                        <LogoutIcon />
                        <span className='font-medium'>Logout</span>
                    </Link>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className='lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-white/10 flex items-center justify-between px-4 z-50'>
                <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xl'>
                        🏦
                    </div>
                    <span className='font-bold'>{agent.bankName}</span>
                </div>
                <button className='relative'>
                    <BellIcon />
                    <span className='absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center'>
                        {pendingApplications}
                    </span>
                </button>
            </header>

            {/* Mobile Tab Bar */}
            <div className='lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-white/10 flex items-center justify-around z-50 overflow-x-auto'>
                {tabs.slice(0, 4).map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                            activeTab === tab.id
                                ? "text-blue-400"
                                : "text-text-secondary"
                        }`}
                    >
                        <tab.icon />
                        <span className='text-xs'>{tab.label.slice(0, 8)}</span>
                    </button>
                ))}
                {/* Messages Button */}
                <button
                    onClick={() => router.push("/dashboard/bank/chat")}
                    className='flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all text-text-secondary hover:text-blue-400'
                >
                    <svg
                        className='w-5 h-5'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'
                        />
                    </svg>
                    <span className='text-xs'>Messages</span>
                </button>
            </div>

            {/* Main Content */}
            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                {/* Header */}
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Dashboard Overview"}
                            {activeTab === "applications" &&
                                "Loan Applications"}
                            {activeTab === "users" && "User Lookup"}
                            {activeTab === "reports" && "Reports & Analytics"}
                            {activeTab === "settings" && "Account Settings"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                "Monitor and manage loan applications."}
                            {activeTab === "applications" &&
                                "Review and process loan applications."}
                            {activeTab === "users" &&
                                "Search and verify user credit information."}
                            {activeTab === "reports" &&
                                "View performance metrics and reports."}
                            {activeTab === "settings" &&
                                "Manage your account settings."}
                        </p>
                    </div>
                    <div className='hidden lg:flex items-center gap-4'>
                        <button className='relative p-2 rounded-xl bg-surface-light hover:bg-white/10 transition-colors'>
                            <BellIcon />
                            <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center'>
                                {pendingApplications}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div className='space-y-6'>
                        {/* Stats Grid */}
                        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                            <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                                <div className='flex items-center gap-3 mb-3'>
                                    <div className='w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center'>
                                        <span className='text-yellow-400 text-lg'>
                                            ⏳
                                        </span>
                                    </div>
                                    <span className='text-text-secondary text-sm'>
                                        Pending
                                    </span>
                                </div>
                                <p className='text-2xl font-bold'>
                                    {pendingApplications}
                                </p>
                                <p className='text-yellow-400 text-sm mt-1'>
                                    Awaiting review
                                </p>
                            </div>

                            <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                                <div className='flex items-center gap-3 mb-3'>
                                    <div className='w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center'>
                                        <span className='text-green-400 text-lg'>
                                            ✓
                                        </span>
                                    </div>
                                    <span className='text-text-secondary text-sm'>
                                        Approved
                                    </span>
                                </div>
                                <p className='text-2xl font-bold'>
                                    {approvedApplications}
                                </p>
                                <p className='text-green-400 text-sm mt-1'>
                                    This month
                                </p>
                            </div>

                            <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                                <div className='flex items-center gap-3 mb-3'>
                                    <div className='w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center'>
                                        <span className='text-red-400 text-lg'>
                                            ✗
                                        </span>
                                    </div>
                                    <span className='text-text-secondary text-sm'>
                                        Rejected
                                    </span>
                                </div>
                                <p className='text-2xl font-bold'>
                                    {rejectedApplications}
                                </p>
                                <p className='text-red-400 text-sm mt-1'>
                                    This month
                                </p>
                            </div>

                            <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                                <div className='flex items-center gap-3 mb-3'>
                                    <div className='w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center'>
                                        <span className='text-blue-400 text-lg'>
                                            📊
                                        </span>
                                    </div>
                                    <span className='text-text-secondary text-sm'>
                                        Total
                                    </span>
                                </div>
                                <p className='text-2xl font-bold'>
                                    {totalApplications}
                                </p>
                                <p className='text-blue-400 text-sm mt-1'>
                                    Assigned to you
                                </p>
                            </div>
                        </div>

                        {/* Performance Stats */}
                        <div className='grid lg:grid-cols-2 gap-6'>
                            {/* Monthly Performance */}
                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <h3 className='font-semibold text-lg mb-6'>
                                    Monthly Performance
                                </h3>
                                <div className='space-y-4'>
                                    <div>
                                        <div className='flex justify-between mb-2'>
                                            <span className='text-text-secondary'>
                                                Approval Rate
                                            </span>
                                            <span className='font-medium'>
                                                {Math.round(
                                                    (approvedApplications /
                                                        agent.processedThisMonth) *
                                                        100,
                                                )}
                                                %
                                            </span>
                                        </div>
                                        <div className='h-3 bg-surface-light rounded-full overflow-hidden'>
                                            <div
                                                className='h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full'
                                                style={{
                                                    width: `${(approvedApplications / agent.processedThisMonth) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='grid grid-cols-3 gap-4 pt-4'>
                                        <div className='text-center p-3 bg-green-500/10 rounded-xl'>
                                            <p className='text-xl font-bold text-green-400'>
                                                {approvedApplications}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                Approved
                                            </p>
                                        </div>
                                        <div className='text-center p-3 bg-red-500/10 rounded-xl'>
                                            <p className='text-xl font-bold text-red-400'>
                                                {rejectedApplications}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                Rejected
                                            </p>
                                        </div>
                                        <div className='text-center p-3 bg-blue-500/10 rounded-xl'>
                                            <p className='text-xl font-bold text-blue-400'>
                                                {agent.processedThisMonth}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                Processed
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity */}
                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <h3 className='font-semibold text-lg mb-6'>
                                    Recent Applications
                                </h3>
                                <div className='space-y-4'>
                                    {myApplications.slice(0, 4).map((app) => (
                                        <div
                                            key={app.id}
                                            className='flex items-center gap-4 p-3 bg-surface-light rounded-xl'
                                        >
                                            <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold'>
                                                {app.userName.charAt(0)}
                                            </div>
                                            <div className='flex-1 min-w-0'>
                                                <p className='font-medium truncate'>
                                                    {app.userName}
                                                </p>
                                                <p className='text-text-secondary text-sm truncate'>
                                                    {app.schemeName}
                                                </p>
                                            </div>
                                            <div className='text-right'>
                                                <p className='font-medium'>
                                                    ৳
                                                    {(
                                                        app.requestedAmount /
                                                        1000
                                                    ).toFixed(0)}
                                                    K
                                                </p>
                                                <span
                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}
                                                >
                                                    {app.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === "applications" && (
                    <div className='space-y-6'>
                        {/* Search & Filters */}
                        <div className='flex flex-col lg:flex-row gap-4'>
                            <div className='flex-1 relative'>
                                <input
                                    type='text'
                                    placeholder='Search applications...'
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                                />
                                <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                                    <SearchIcon />
                                </div>
                            </div>
                            <select className='px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'>
                                <option>All Status</option>
                                <option>Pending</option>
                                <option>Approved</option>
                                <option>Rejected</option>
                            </select>
                        </div>

                        {/* Applications List */}
                        <div className='space-y-4'>
                            {filteredApplications.map((app) => (
                                <div
                                    key={app.id}
                                    className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'
                                >
                                    <div className='flex flex-col lg:flex-row lg:items-start justify-between gap-4'>
                                        <div className='flex items-start gap-4'>
                                            <div className='w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl'>
                                                {app.userName.charAt(0)}
                                            </div>
                                            <div className='flex-1'>
                                                <div className='flex items-center gap-3 mb-2'>
                                                    <h3 className='font-semibold text-lg'>
                                                        {app.userName}
                                                    </h3>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}
                                                    >
                                                        {app.status}
                                                    </span>
                                                </div>
                                                <p className='text-text-secondary mb-3'>
                                                    {app.schemeName}
                                                </p>
                                                <div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
                                                    <div>
                                                        <p className='text-text-secondary'>
                                                            Amount
                                                        </p>
                                                        <p className='font-medium'>
                                                            ৳
                                                            {app.requestedAmount.toLocaleString()}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className='text-text-secondary'>
                                                            Credit Score
                                                        </p>
                                                        <p
                                                            className={`font-medium ${getCreditScoreColor(app.creditScore)}`}
                                                        >
                                                            {app.creditScore}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className='text-text-secondary'>
                                                            Tier
                                                        </p>
                                                        <p
                                                            className={`font-bold ${getTierColor(app.creditTier)}`}
                                                        >
                                                            {app.creditTier}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className='text-text-secondary'>
                                                            Tenure
                                                        </p>
                                                        <p className='font-medium'>
                                                            {app.tenure} months
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className='mt-3 p-3 bg-surface-light rounded-xl'>
                                                    <p className='text-text-secondary text-sm mb-1'>
                                                        Purpose
                                                    </p>
                                                    <p className='text-sm'>
                                                        {app.purpose}
                                                    </p>
                                                </div>
                                                <div className='mt-3 flex flex-wrap gap-2'>
                                                    {app.documents.map(
                                                        (doc, idx) => (
                                                            <span
                                                                key={idx}
                                                                className='px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs'
                                                            >
                                                                📄 {doc}
                                                            </span>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className='flex flex-col gap-2 min-w-[140px]'>
                                            <button
                                                onClick={() =>
                                                    setSelectedApplication(app)
                                                }
                                                className='flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors'
                                            >
                                                <EyeIcon />
                                                View Details
                                            </button>
                                            {app.status === "pending" && (
                                                <>
                                                    <button className='flex items-center justify-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors'>
                                                        <CheckIcon />
                                                        Approve
                                                    </button>
                                                    <button className='flex items-center justify-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-colors'>
                                                        <XIcon />
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    {app.remarks && (
                                        <div className='mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl'>
                                            <p className='text-sm'>
                                                <strong>Remarks:</strong>{" "}
                                                {app.remarks}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* User Lookup Tab */}
                {activeTab === "users" && (
                    <div className='space-y-6'>
                        {/* Search */}
                        <div className='relative'>
                            <input
                                type='text'
                                placeholder='Search by name, email, or phone...'
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                            />
                            <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                                <SearchIcon />
                            </div>
                        </div>

                        {/* Users Grid */}
                        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {filteredUsers.map((user) => (
                                <div
                                    key={user.id}
                                    className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                                >
                                    <div className='flex items-start justify-between mb-4'>
                                        <div className='flex items-center gap-3'>
                                            <div className='w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold'>
                                                {user.firstName.charAt(0)}
                                                {user.lastName.charAt(0)}
                                            </div>
                                            <div>
                                                <p className='font-semibold'>
                                                    {user.firstName}{" "}
                                                    {user.lastName}
                                                </p>
                                                <p className='text-text-secondary text-sm'>
                                                    {user.phone}
                                                </p>
                                            </div>
                                        </div>
                                        {user.isVerified && (
                                            <span className='text-green-400'>
                                                ✓
                                            </span>
                                        )}
                                    </div>

                                    <div className='space-y-3'>
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Credit Score
                                            </span>
                                            <span
                                                className={`font-bold text-lg ${getCreditScoreColor(user.creditScore)}`}
                                            >
                                                {user.creditScore}
                                            </span>
                                        </div>
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Credit Tier
                                            </span>
                                            <span
                                                className={`font-bold ${getTierColor(user.creditTier)}`}
                                            >
                                                Tier {user.creditTier}
                                            </span>
                                        </div>
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Credit Limit
                                            </span>
                                            <span className='font-medium'>
                                                ৳
                                                {user.creditLimit.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Available
                                            </span>
                                            <span className='font-medium text-green-400'>
                                                ৳
                                                {user.availableCredit.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className='mt-4 pt-4 border-t border-white/10'>
                                        <div className='flex justify-between text-xs mb-2'>
                                            <span className='text-text-secondary'>
                                                Payment History
                                            </span>
                                            <span>
                                                {user.paymentHistory.onTime}{" "}
                                                on-time /{" "}
                                                {user.paymentHistory.late} late
                                            </span>
                                        </div>
                                    </div>

                                    <div className='flex gap-2 mt-4'>
                                        <button className='flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors'>
                                            View Profile
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedUserForOffer(user);
                                                setShowLoanOfferModal(true);
                                            }}
                                            className='flex-1 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors'
                                        >
                                            Send Offer
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === "reports" && (
                    <div className='space-y-6'>
                        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <div className='flex items-center gap-3 mb-4'>
                                    <div className='w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl'>
                                        📈
                                    </div>
                                    <div>
                                        <h3 className='font-semibold'>
                                            Performance Report
                                        </h3>
                                        <p className='text-text-secondary text-sm'>
                                            Monthly stats
                                        </p>
                                    </div>
                                </div>
                                <button className='w-full py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors'>
                                    Generate Report
                                </button>
                            </div>

                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <div className='flex items-center gap-3 mb-4'>
                                    <div className='w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-2xl'>
                                        💰
                                    </div>
                                    <div>
                                        <h3 className='font-semibold'>
                                            Disbursement Report
                                        </h3>
                                        <p className='text-text-secondary text-sm'>
                                            Loan amounts
                                        </p>
                                    </div>
                                </div>
                                <button className='w-full py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-colors'>
                                    Generate Report
                                </button>
                            </div>

                            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                                <div className='flex items-center gap-3 mb-4'>
                                    <div className='w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center text-2xl'>
                                        📊
                                    </div>
                                    <div>
                                        <h3 className='font-semibold'>
                                            Risk Analysis
                                        </h3>
                                        <p className='text-text-secondary text-sm'>
                                            Credit risk metrics
                                        </p>
                                    </div>
                                </div>
                                <button className='w-full py-2 bg-yellow-500/20 text-yellow-400 rounded-xl text-sm font-medium hover:bg-yellow-500/30 transition-colors'>
                                    Generate Report
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === "settings" && (
                    <div className='space-y-6 max-w-2xl'>
                        {/* Profile Section */}
                        <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                            <h3 className='font-semibold text-lg mb-6'>
                                Agent Profile
                            </h3>
                            <div className='flex items-center gap-6 mb-6'>
                                <div className='w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl'>
                                    🏦
                                </div>
                                <div>
                                    <h4 className='font-semibold text-lg'>
                                        {agent.name}
                                    </h4>
                                    <p className='text-text-secondary'>
                                        {agent.designation}
                                    </p>
                                    <p className='text-text-secondary text-sm'>
                                        {agent.email}
                                    </p>
                                </div>
                            </div>
                            <div className='grid md:grid-cols-2 gap-4'>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Bank
                                    </label>
                                    <input
                                        type='text'
                                        value={agent.bankName}
                                        readOnly
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                                    />
                                </div>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Branch
                                    </label>
                                    <input
                                        type='text'
                                        value={agent.branch}
                                        readOnly
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                                    />
                                </div>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Email
                                    </label>
                                    <input
                                        type='email'
                                        value={agent.email}
                                        readOnly
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                                    />
                                </div>
                                <div>
                                    <label className='text-text-secondary text-sm block mb-2'>
                                        Phone
                                    </label>
                                    <input
                                        type='tel'
                                        value={agent.phone}
                                        readOnly
                                        className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Security */}
                        <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                            <h3 className='font-semibold text-lg mb-6'>
                                Security Settings
                            </h3>
                            <div className='space-y-4'>
                                <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                                    <div>
                                        <p className='font-medium'>Password</p>
                                        <p className='text-text-secondary text-sm'>
                                            Last changed 15 days ago
                                        </p>
                                    </div>
                                    <button className='px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30'>
                                        Change
                                    </button>
                                </div>
                                <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                                    <div>
                                        <p className='font-medium'>
                                            Two-Factor Authentication
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            Enhanced security for your account
                                        </p>
                                    </div>
                                    <button className='px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium'>
                                        Enable
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Notifications */}
                        <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                            <h3 className='font-semibold text-lg mb-6'>
                                Notification Preferences
                            </h3>
                            <div className='space-y-4'>
                                <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                                    <div>
                                        <p className='font-medium'>
                                            New Applications
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            Get notified of new loan
                                            applications
                                        </p>
                                    </div>
                                    <label className='relative inline-flex items-center cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            className='sr-only peer'
                                            defaultChecked
                                        />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                                    </label>
                                </div>
                                <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                                    <div>
                                        <p className='font-medium'>
                                            Document Updates
                                        </p>
                                        <p className='text-text-secondary text-sm'>
                                            Alerts when applicants upload
                                            documents
                                        </p>
                                    </div>
                                    <label className='relative inline-flex items-center cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            className='sr-only peer'
                                            defaultChecked
                                        />
                                        <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Application Detail Modal */}
            {selectedApplication && (
                <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4'>
                    <div className='bg-surface rounded-2xl p-6 w-full max-w-3xl border border-white/10 max-h-[90vh] overflow-y-auto'>
                        <div className='flex justify-between items-center mb-6'>
                            <h3 className='text-xl font-bold'>
                                Application Details
                            </h3>
                            <button
                                onClick={() => setSelectedApplication(null)}
                                className='text-text-secondary hover:text-text transition-colors'
                            >
                                <svg
                                    className='w-6 h-6'
                                    fill='none'
                                    stroke='currentColor'
                                    viewBox='0 0 24 24'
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

                        <div className='space-y-6'>
                            {/* Applicant Info */}
                            <div className='p-4 bg-surface-light rounded-xl'>
                                <h4 className='font-semibold mb-3'>
                                    Applicant Information
                                </h4>
                                <div className='grid md:grid-cols-2 gap-4 text-sm'>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Name
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.userName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Phone
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.userPhone}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Credit Score
                                        </p>
                                        <p
                                            className={`font-bold text-lg ${getCreditScoreColor(selectedApplication.creditScore)}`}
                                        >
                                            {selectedApplication.creditScore}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Credit Tier
                                        </p>
                                        <p
                                            className={`font-bold text-lg ${getTierColor(selectedApplication.creditTier)}`}
                                        >
                                            Tier{" "}
                                            {selectedApplication.creditTier}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Loan Details */}
                            <div className='p-4 bg-surface-light rounded-xl'>
                                <h4 className='font-semibold mb-3'>
                                    Loan Details
                                </h4>
                                <div className='grid md:grid-cols-2 gap-4 text-sm'>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Scheme
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.schemeName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Bank
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.bankName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Requested Amount
                                        </p>
                                        <p className='font-bold text-lg'>
                                            ৳
                                            {selectedApplication.requestedAmount.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Monthly EMI
                                        </p>
                                        <p className='font-medium'>
                                            ৳
                                            {selectedApplication.monthlyEMI.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Tenure
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.tenure} months
                                        </p>
                                    </div>
                                    <div>
                                        <p className='text-text-secondary'>
                                            Applied Date
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.appliedDate}
                                        </p>
                                    </div>
                                    <div className='md:col-span-2'>
                                        <p className='text-text-secondary mb-2'>
                                            Purpose
                                        </p>
                                        <p className='font-medium'>
                                            {selectedApplication.purpose}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Documents */}
                            <div className='p-4 bg-surface-light rounded-xl'>
                                <h4 className='font-semibold mb-3'>
                                    Submitted Documents
                                </h4>
                                <div className='flex flex-wrap gap-2'>
                                    {selectedApplication.documents.map(
                                        (doc, idx) => (
                                            <span
                                                key={idx}
                                                className='px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium'
                                            >
                                                📄 {doc}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {selectedApplication.status === "pending" && (
                                <div className='flex gap-3'>
                                    <button
                                        onClick={() =>
                                            setSelectedApplication(null)
                                        }
                                        className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                                    >
                                        Close
                                    </button>
                                    <button className='flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity'>
                                        Approve Application
                                    </button>
                                </div>
                            )}
                            {selectedApplication.status !== "pending" && (
                                <button
                                    onClick={() => setSelectedApplication(null)}
                                    className='w-full py-3 bg-blue-500/20 text-blue-400 rounded-xl font-medium hover:bg-blue-500/30 transition-colors'
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Loan Offer Modal */}
            {showLoanOfferModal && selectedUserForOffer && (
                <div className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
                    <div className='bg-surface rounded-2xl p-6 w-full max-w-md border border-white/10'>
                        <h3 className='text-xl font-bold mb-4'>
                            Send Loan Offer
                        </h3>
                        <p className='text-text-secondary mb-4'>
                            Send a personalized loan offer to{" "}
                            <strong>
                                {selectedUserForOffer.firstName}{" "}
                                {selectedUserForOffer.lastName}
                            </strong>
                        </p>

                        <div className='bg-surface-alt rounded-xl p-4 mb-4'>
                            <div className='flex justify-between text-sm mb-2'>
                                <span className='text-text-secondary'>
                                    Credit Score
                                </span>
                                <span
                                    className={`font-bold ${getCreditScoreColor(selectedUserForOffer.creditScore)}`}
                                >
                                    {selectedUserForOffer.creditScore}
                                </span>
                            </div>
                            <div className='flex justify-between text-sm'>
                                <span className='text-text-secondary'>
                                    Credit Tier
                                </span>
                                <span
                                    className={`font-bold ${getTierColor(selectedUserForOffer.creditTier)}`}
                                >
                                    Tier {selectedUserForOffer.creditTier}
                                </span>
                            </div>
                        </div>

                        <div className='space-y-4'>
                            <div>
                                <label className='block text-sm text-text-secondary mb-1'>
                                    Loan Amount (৳)
                                </label>
                                <input
                                    type='number'
                                    id='loanAmount'
                                    defaultValue='50000'
                                    className='w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                                />
                            </div>
                            <div className='grid grid-cols-2 gap-4'>
                                <div>
                                    <label className='block text-sm text-text-secondary mb-1'>
                                        Interest Rate (%)
                                    </label>
                                    <input
                                        type='number'
                                        id='interestRate'
                                        defaultValue='12'
                                        className='w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                                    />
                                </div>
                                <div>
                                    <label className='block text-sm text-text-secondary mb-1'>
                                        Tenure (months)
                                    </label>
                                    <input
                                        type='number'
                                        id='loanTenure'
                                        defaultValue='12'
                                        className='w-full px-4 py-3 bg-surface-alt border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none'
                                    />
                                </div>
                            </div>
                        </div>

                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={() => {
                                    setShowLoanOfferModal(false);
                                    setSelectedUserForOffer(null);
                                }}
                                className='flex-1 py-3 bg-surface-light text-text-secondary rounded-xl font-medium hover:bg-white/10 transition-colors'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    const amount =
                                        parseInt(
                                            document.getElementById(
                                                "loanAmount",
                                            ).value,
                                        ) || 50000;
                                    const interestRate =
                                        parseInt(
                                            document.getElementById(
                                                "interestRate",
                                            ).value,
                                        ) || 12;
                                    const tenure =
                                        parseInt(
                                            document.getElementById(
                                                "loanTenure",
                                            ).value,
                                        ) || 12;
                                    handleSendLoanOffer(selectedUserForOffer, {
                                        amount,
                                        interestRate,
                                        tenure,
                                    });
                                }}
                                className='flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity'
                            >
                                Send Offer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Support Chat */}
            <FloatingChatButton currentUserId={agent.bankId} userType='bank' />
        </div>
    );
}
