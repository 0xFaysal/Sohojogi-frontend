"use client";

import {useState, useRef, useEffect, useCallback} from "react";
import {useGSAP} from "@gsap/react";
import gsap from "gsap";
import {useRouter, useSearchParams} from "next/navigation";
import {useUserStore} from "@/store/userStore";
import {FloatingChatButton} from "@/components/chat";
import {BellIcon, NotificationModal} from "@/components/dashboard/shared";
import useNotificationSocket from "@/hooks/useNotificationSocket";
import {
    UserSidebar,
    UserMobileHeader,
    UserMobileTabBar,
    UserOverviewTab,
    UserTransactionsTab,
    UserShopsTab,
    UserSettingsTab,
    UserDetailsTab,
    PaymentResultModal,
    TransactionRequestModal,
} from "@/components/dashboard/user";

export default function UserDashboard() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState("overview");
    const [showNotifications, setShowNotifications] = useState(false);
    const containerRef = useRef(null);
    const hasFetched = useRef(false);
    const paymentToastShown = useRef(false);
    const [paymentModal, setPaymentModal] = useState(null);

    // Real-time socket notifications
    const {unreadCount} = useNotificationSocket("user");

    // Get data from store
    const {
        user,
        profileLoading,
        fetchProfile,
        fetchCreditScore,
        creditScore,
        fetchDueSummary,
        dueSummary,
        fetchActiveDues,
        activeDues,
        activeDuesLoading,
        fetchPendingApprovals,
        pendingApprovals,
        pendingApprovalsLoading,
        fetchTransactionHistory,
        transactionHistory,
        transactionHistoryLoading,
        fetchTransactionAnalytics,
        analytics,
        analyticsLoading,
        fetchScoreHistory,
        scoreHistory,
        fetchFavoriteShops,
        favoriteShops,
        favoriteShopsLoading,
        fetchPreferences,
        preferences,
    } = useUserStore();

    // Initial data fetch
    const loadDashboardData = useCallback(async () => {
        if (hasFetched.current) return;
        hasFetched.current = true;

        // Fetch profile first, then parallel-load everything else
        const profile = await fetchProfile();
        if (!profile) {
            // Not authenticated — redirect to login
            router.push("/auth/login");
            return;
        }

        // Fetch all dashboard data in parallel
        await Promise.allSettled([
            fetchCreditScore(),
            fetchDueSummary(),
            fetchActiveDues(),
            fetchPendingApprovals(),
            fetchTransactionHistory({limit: 20}),
            fetchTransactionAnalytics({period: "6months"}),
            fetchScoreHistory(),
            fetchFavoriteShops(),
            fetchPreferences(),
        ]);
    }, [
        fetchProfile,
        fetchCreditScore,
        fetchDueSummary,
        fetchActiveDues,
        fetchPendingApprovals,
        fetchTransactionHistory,
        fetchTransactionAnalytics,
        fetchScoreHistory,
        fetchFavoriteShops,
        fetchPreferences,
        router,
    ]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    // Handle SSLCommerz payment callback results
    useEffect(() => {
        if (paymentToastShown.current) return;
        const paymentResult = searchParams.get("payment");
        const tab = searchParams.get("tab");

        if (paymentResult) {
            paymentToastShown.current = true;
            const amount = searchParams.get("amount");
            const tranId = searchParams.get("tran_id");

            // Show the payment result modal
            setPaymentModal({result: paymentResult, amount, tranId});

            if (paymentResult === "success") {
                // Refresh data
                fetchActiveDues();
                fetchDueSummary();
                fetchCreditScore();
                fetchTransactionHistory({limit: 20});
            }

            // Switch to transactions tab if indicated
            if (tab === "transactions") {
                setActiveTab("transactions");
            }

            // Clean URL params
            router.replace("/dashboard/user", {scroll: false});
        }
    }, [
        searchParams,
        router,
        fetchActiveDues,
        fetchDueSummary,
        fetchCreditScore,
        fetchTransactionHistory,
    ]);

    // Compute stats from real data
    const pendingPayments =
        pendingApprovals.length ||
        activeDues.filter(
            (d) =>
                d.status === "PENDING_APPROVAL" ||
                d.status === "PENDING" ||
                d.status === "pending",
        ).length;

    const totalBaki =
        dueSummary?.summary?.total_outstanding ||
        dueSummary?.total_outstanding ||
        dueSummary?.totalBaki ||
        activeDues.reduce(
            (acc, d) => acc + (d.remaining_amount || d.total_amount || 0),
            0,
        );

    const totalPaid =
        dueSummary?.summary?.paid_count ||
        dueSummary?.total_paid ||
        dueSummary?.totalPaid ||
        0;

    // Build a user-like object for components that need the old shape
    const userWithStats = user
        ? {
              ...user,
              creditScore:
                  creditScore?.current_score ||
                  creditScore?.score ||
                  creditScore?.credit_score ||
                  user.credit_score ||
                  0,
              creditTier:
                  creditScore?.score_tier ||
                  creditScore?.tier ||
                  creditScore?.credit_tier ||
                  user.credit_tier ||
                  "C",
              totalBaki,
              totalPaid,
              creditLimit: creditScore?.credit_limit || user.credit_limit || 0,
              usedCredit:
                  creditScore?.used_credit || user.used_credit || totalBaki,
              availableCredit:
                  creditScore?.available_credit || user.available_credit || 0,
              paymentHistory: dueSummary?.payment_history ||
                  dueSummary?.paymentHistory || {
                      onTime:
                          dueSummary?.on_time_payments ||
                          dueSummary?.onTime ||
                          0,
                      late: dueSummary?.late_payments || dueSummary?.late || 0,
                      missed:
                          dueSummary?.missed_payments ||
                          dueSummary?.missed ||
                          0,
                  },
              // Map field names for legacy compatibility
              firstName: user.first_name || user.firstName || "",
              lastName: user.last_name || user.lastName || "",
              email: user.email || "",
              phone: user.phone || "",
              nid: user.nid_number || user.nid || "",
              isVerified: user.is_verified || user.isVerified || false,
              dateOfBirth: user.date_of_birth || user.dateOfBirth || null,
              gender: user.gender || null,
              fatherName: user.father_name || user.fatherName || null,
              motherName: user.mother_name || user.motherName || null,
              occupation: user.occupation || null,
              monthlyIncome: user.monthly_income || user.monthlyIncome || null,
              alternatePhone:
                  user.alternate_phone || user.alternatePhone || null,
              joinedDate: user.created_at || user.joinedDate || null,
              presentAddress:
                  user.present_address || user.presentAddress || null,
              permanentAddress:
                  user.permanent_address || user.permanentAddress || null,
              address: user.address || user.detailed_address || null,
              verificationDate:
                  user.verified_at || user.verificationDate || null,
              trustedShops: favoriteShops,
              transactions: transactionHistory,
          }
        : null;

    // Animation
    useGSAP(() => {
        if (userWithStats) {
            gsap.fromTo(
                ".dashboard-card",
                {opacity: 0, y: 20},
                {opacity: 1, y: 0, duration: 0.5, stagger: 0.1},
            );
        }
    }, [activeTab, userWithStats]);

    const getStatusColor = (status) => {
        const s = (status || "").toLowerCase();
        switch (s) {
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
                return "text-blue-400 bg-blue-500/20";
            case "partial":
                return "text-orange-400 bg-orange-500/20";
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
        if (score >= 750) return "text-green-400";
        if (score >= 650) return "text-blue-400";
        if (score >= 550) return "text-yellow-400";
        return "text-red-400";
    };

    // Loading state
    if (profileLoading || !userWithStats) {
        return (
            <div className='min-h-screen bg-background flex items-center justify-center'>
                <div className='text-center'>
                    <div className='w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4' />
                    <p className='text-text-secondary'>
                        Loading your dashboard...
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
            {/* Sidebar - Desktop */}
            <UserSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                user={userWithStats}
                getTierColor={getTierColor}
            />

            {/* Mobile Header */}
            <UserMobileHeader
                user={userWithStats}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onNotificationClick={() => setShowNotifications(true)}
                notificationCount={unreadCount}
                router={router}
            />

            {/* Mobile Tab Bar */}
            <UserMobileTabBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                router={router}
            />

            {/* Main Content */}
            <main className='lg:ml-64 pt-20 lg:pt-8 pb-20 lg:pb-8 px-4 lg:px-8'>
                {/* Header */}
                <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8'>
                    <div>
                        <h1 className='text-2xl lg:text-3xl font-bold'>
                            {activeTab === "overview" && "Dashboard Overview"}
                            {activeTab === "transactions" && "My Transactions"}
                            {activeTab === "shops" && "Trusted Shops"}
                            {activeTab === "settings" && "Account Settings"}
                            {activeTab === "profile" && "Account Details"}
                        </h1>
                        <p className='text-text-secondary'>
                            {activeTab === "overview" &&
                                `Welcome back, ${userWithStats.firstName}! Here's your credit summary.`}
                            {activeTab === "transactions" &&
                                "View and manage your transaction history."}
                            {activeTab === "shops" &&
                                "Shops you've purchased from on credit."}
                            {activeTab === "settings" &&
                                "Manage your account preferences."}
                            {activeTab === "profile" &&
                                "Your complete account information."}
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
                    <UserOverviewTab
                        user={userWithStats}
                        activeDues={activeDues}
                        dueSummary={dueSummary}
                        scoreHistory={scoreHistory}
                        analytics={analytics}
                        analyticsLoading={analyticsLoading}
                        setActiveTab={setActiveTab}
                        getTierColor={getTierColor}
                        getCreditScoreColor={getCreditScoreColor}
                        getStatusColor={getStatusColor}
                    />
                )}

                {activeTab === "transactions" && (
                    <UserTransactionsTab getStatusColor={getStatusColor} />
                )}

                {activeTab === "shops" && <UserShopsTab user={userWithStats} />}

                {activeTab === "settings" && (
                    <UserSettingsTab user={userWithStats} />
                )}

                {activeTab === "profile" && (
                    <UserDetailsTab
                        user={userWithStats}
                        getTierColor={getTierColor}
                    />
                )}
            </main>

            {/* Notification Modal */}
            <NotificationModal
                showModal={showNotifications}
                setShowModal={setShowNotifications}
                userType='user'
                userData={userWithStats}
                onNavigate={(target) => {
                    if (target?.tab) {
                        setActiveTab(target.tab);
                    }
                }}
            />

            {/* Floating Chat Button */}
            <FloatingChatButton
                currentUserId={userWithStats.id}
                userType='user'
            />

            {/* SSL Payment Result Modal */}
            {paymentModal && (
                <PaymentResultModal
                    paymentResult={paymentModal.result}
                    amount={paymentModal.amount}
                    tranId={paymentModal.tranId}
                    onClose={() => {
                        setPaymentModal(null);
                        if (paymentModal.result === "success") {
                            setActiveTab("transactions");
                        }
                    }}
                />
            )}

            {/* Real-time Transaction Request Modal (due approval / SSL payment) */}
            <TransactionRequestModal />
        </div>
    );
}
