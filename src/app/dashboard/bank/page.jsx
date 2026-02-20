"use client";

import {useState, useRef} from "react";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {useRouter} from "next/navigation";
import dummyData from "@/data/dummyData.json";
import {FloatingChatButton} from "@/components/chat";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import useNotificationSocket from "@/hooks/useNotificationSocket";
import {
    BankSidebar,
    BankMobileHeader,
    BankMobileTabBar,
    BankOverviewTab,
    BankApplicationsTab,
    BankUsersTab,
    BankReportsTab,
    BankSettingsTab,
    ApplicationDetailModal,
    LoanOfferModal,
} from "@/components/dashboard/bank";

export default function BankAgentDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [showLoanOfferModal, setShowLoanOfferModal] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [selectedUserForOffer, setSelectedUserForOffer] = useState(null);
    const containerRef = useRef(null);

    // Real-time socket notifications
    const {unreadCount} = useNotificationSocket("bank");

    // Get bank agent data
    const agent = dummyData.bankAgent;
    const {users, loanApplications, banks} = dummyData;
    const currentBank = banks.find((b) => b.id === agent.bankId) || banks[0];

    // Handle sending loan offer to user
    const handleSendLoanOffer = (user, offerDetails) => {
        setShowLoanOfferModal(false);
        setSelectedUserForOffer(null);
        router.push(
            `/dashboard/bank/chat?target_type=USER&target_id=${user.id}`,
        );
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
            <BankSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                agent={agent}
            />
            <BankMobileHeader
                agent={agent}
                pendingApplications={pendingApplications}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                router={router}
            />
            <BankMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                router={router}
            />

            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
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
                    <BankOverviewTab
                        pendingApplications={pendingApplications}
                        approvedApplications={approvedApplications}
                        rejectedApplications={rejectedApplications}
                        totalApplications={totalApplications}
                        agent={agent}
                        myApplications={myApplications}
                        getStatusColor={getStatusColor}
                    />
                )}
                {activeTab === "applications" && (
                    <BankApplicationsTab
                        filteredApplications={filteredApplications}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        setSelectedApplication={setSelectedApplication}
                        getStatusColor={getStatusColor}
                        getTierColor={getTierColor}
                        getCreditScoreColor={getCreditScoreColor}
                    />
                )}
                {activeTab === "users" && (
                    <BankUsersTab
                        filteredUsers={filteredUsers}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        setSelectedUserForOffer={setSelectedUserForOffer}
                        setShowLoanOfferModal={setShowLoanOfferModal}
                        getCreditScoreColor={getCreditScoreColor}
                        getTierColor={getTierColor}
                    />
                )}
                {activeTab === "reports" && <BankReportsTab />}
                {activeTab === "settings" && <BankSettingsTab agent={agent} />}
            </main>

            <ApplicationDetailModal
                selectedApplication={selectedApplication}
                setSelectedApplication={setSelectedApplication}
                getCreditScoreColor={getCreditScoreColor}
                getTierColor={getTierColor}
            />
            <LoanOfferModal
                showModal={showLoanOfferModal}
                selectedUserForOffer={selectedUserForOffer}
                setShowLoanOfferModal={setShowLoanOfferModal}
                setSelectedUserForOffer={setSelectedUserForOffer}
                handleSendLoanOffer={handleSendLoanOffer}
                getCreditScoreColor={getCreditScoreColor}
                getTierColor={getTierColor}
            />
            <NotificationModal
                showModal={showNotifications}
                setShowModal={setShowNotifications}
                userType='bank'
                userData={agent}
            />
            <FloatingChatButton currentUserId={agent.bankId} userType='bank' />
        </div>
    );
}
