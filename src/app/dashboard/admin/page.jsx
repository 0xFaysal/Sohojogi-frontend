"use client";

import {useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import useNotificationSocket from "@/hooks/useNotificationSocket";
import {
    AdminSidebar,
    AdminMobileHeader,
    AdminMobileTabBar,
    AdminOverviewTab,
    AdminUsersTab,
    AdminShopsTab,
    AdminBanksTab,
    AdminTransactionsTab,
    AdminVerificationTab,
    AdminReportsTab,
    AdminSettingsTab,
    AdminDisputesTab,
    AdminRevenueTab,
    AdminAuditTab,
    AdminCommunicationTab,
    AdminContentTab,
    AdminLoansTab,
    AdminSupportTab,
    AdminCreditScoreTab,
} from "@/components/dashboard/admin";

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);

    // Real-time socket notifications
    const {unreadCount} = useNotificationSocket("admin");

    // Animation
    useGSAP(() => {
        gsap.fromTo(
            ".dashboard-card",
            {opacity: 0, y: 20},
            {opacity: 1, y: 0, duration: 0.5, stagger: 0.1},
        );
    }, [activeTab]);

    return (
        <div
            ref={containerRef}
            className='min-h-screen bg-background text-text'
        >
            {/* Sidebar - Desktop */}
            <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Mobile Header */}
            <AdminMobileHeader
                pendingVerifications={[]}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                router={router}
            />

            {/* Mobile Tab Bar */}
            <AdminMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            {/* Main Content */}
            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                {/* Header */}
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Admin Dashboard"}
                            {activeTab === "users" && "User Management"}
                            {activeTab === "shops" && "Shop Management"}
                            {activeTab === "bank" && "Bank Management"}
                            {activeTab === "transactions" && "All Transactions"}
                            {activeTab === "loans" && "Loan Management"}
                            {activeTab === "disputes" && "Dispute Management"}
                            {activeTab === "revenue" && "Revenue & Billing"}
                            {activeTab === "credit-score" &&
                                "Credit Score Management"}
                            {activeTab === "support" && "Support Tickets"}
                            {activeTab === "verification" &&
                                "Verification Queue"}
                            {activeTab === "audit" && "Audit & Security"}
                            {activeTab === "communication" && "Communication"}
                            {activeTab === "content" && "Content & App"}
                            {activeTab === "reports" && "Reports & Analytics"}
                            {activeTab === "settings" && "Platform Settings"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                "Platform overview and key metrics."}
                            {activeTab === "users" &&
                                "Manage registered users and their credit profiles."}
                            {activeTab === "shops" &&
                                "Monitor and manage partner shops."}
                            {activeTab === "bank" &&
                                "Manage the platform bank account."}
                            {activeTab === "transactions" &&
                                "View all platform transactions."}
                            {activeTab === "loans" &&
                                "Manage loan applications, active loans, and products."}
                            {activeTab === "disputes" &&
                                "Review and resolve platform disputes."}
                            {activeTab === "revenue" &&
                                "Track revenue, subscriptions, and billing."}
                            {activeTab === "credit-score" &&
                                "View user scores, factors, disputes, and configuration."}
                            {activeTab === "support" &&
                                "Manage support tickets, replies, and categories."}
                            {activeTab === "verification" &&
                                "Review pending verification requests."}
                            {activeTab === "audit" &&
                                "Audit logs, security alerts, and system health."}
                            {activeTab === "communication" &&
                                "Announcements, broadcasts, and messaging."}
                            {activeTab === "content" &&
                                "Manage FAQs, articles, banners, and app settings."}
                            {activeTab === "reports" &&
                                "Generate and view platform reports."}
                            {activeTab === "settings" &&
                                "Configure platform settings."}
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

                {/* Tab Content */}
                {activeTab === "overview" && (
                    <AdminOverviewTab setActiveTab={setActiveTab} />
                )}

                {activeTab === "users" && <AdminUsersTab />}

                {activeTab === "shops" && <AdminShopsTab />}

                {activeTab === "bank" && <AdminBanksTab />}

                {activeTab === "transactions" && <AdminTransactionsTab />}

                {activeTab === "loans" && <AdminLoansTab />}

                {activeTab === "verification" && <AdminVerificationTab />}

                {activeTab === "disputes" && <AdminDisputesTab />}

                {activeTab === "revenue" && <AdminRevenueTab />}

                {activeTab === "credit-score" && <AdminCreditScoreTab />}

                {activeTab === "support" && <AdminSupportTab />}

                {activeTab === "audit" && <AdminAuditTab />}

                {activeTab === "communication" && <AdminCommunicationTab />}

                {activeTab === "content" && <AdminContentTab />}

                {activeTab === "reports" && <AdminReportsTab />}

                {activeTab === "settings" && <AdminSettingsTab />}
            </main>

            <NotificationModal
                showModal={showNotifications}
                setShowModal={setShowNotifications}
                userType='admin'
            />
        </div>
    );
}
