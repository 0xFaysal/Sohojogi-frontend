import {create} from "zustand";
import api from "@/services/api";
import {uploadToCloudinary} from "@/services/cloudinaryUpload";

/**
 * User Store — Zustand store for user dashboard data
 * Handles all user API interactions: profile, credit score, transactions,
 * shop discovery, loans, security, preferences
 */
export const useUserStore = create((set, get) => ({
    // ========================
    // USER PROFILE
    // ========================
    user: null,
    isAuthenticated: false,
    profileLoading: false,
    profileError: null,

    setUser: (user) => set({user, isAuthenticated: !!user}),
    logout: () => {
        get().reset();
        set({user: null, isAuthenticated: false});
    },

    fetchProfile: async () => {
        set({profileLoading: true, profileError: null});
        const {data, error} = await api.get("/user/profile");
        if (error) {
            set({profileLoading: false, profileError: error});
            return null;
        }
        const profileData = data?.data || data;
        const user = profileData?.user || profileData;
        set({user, isAuthenticated: true, profileLoading: false});
        return user;
    },

    updateProfile: async (updates) => {
        const {data, error} = await api.patch("/user/profile", updates);
        if (error) return {error};
        const profileData = data?.data || data;
        const user = profileData?.user || profileData;
        set({user});
        return {data: user};
    },

    updateUsername: async (username, password) => {
        const {data, error} = await api.patch("/user/profile/username", {
            username,
            password,
        });
        if (error) return {error};
        const user = data?.data || data;
        set({user});
        return {data: user};
    },

    updateProfilePhoto: async (fileOrFormData) => {
        try {
            const MAX_SIZE = 3 * 1024 * 1024; // 3MB
            // If it's a File, upload to Cloudinary first then send URL
            let payload;
            if (fileOrFormData instanceof File) {
                if (fileOrFormData.size > MAX_SIZE) {
                    return {error: "Image must be less than 3MB"};
                }
                const result = await uploadToCloudinary(
                    fileOrFormData,
                    "sohojogi/profile",
                );
                payload = {profile_photo_url: result.url};
            } else if (fileOrFormData instanceof FormData) {
                // Extract the file from FormData and upload to Cloudinary
                const file = fileOrFormData.get("profile_photo");
                if (file && file instanceof File) {
                    const result = await uploadToCloudinary(
                        file,
                        "sohojogi/profile",
                    );
                    payload = {profile_photo_url: result.url};
                } else {
                    payload = fileOrFormData; // fallback
                }
            } else {
                payload = fileOrFormData;
            }

            const {data, error} = await api.post(
                "/user/profile/photo",
                payload,
            );
            if (error) return {error};
            const updated = data?.data || data;
            set((state) => ({
                user: {...state.user, ...updated},
            }));
            return {data: updated};
        } catch (err) {
            return {error: err?.message || "Failed to upload photo"};
        }
    },

    removeProfilePhoto: async () => {
        const {data, error} = await api.delete("/user/profile/photo");
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // EMAIL/PHONE CHANGE
    // ========================
    requestEmailChange: async (newEmail, password) => {
        const {data, error} = await api.post("/user/profile/email/change", {
            new_email: newEmail,
            password,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    verifyEmailChange: async (otpCode, newEmail) => {
        const {data, error} = await api.post("/user/profile/email/verify", {
            otp_code: otpCode,
            new_email: newEmail,
        });
        if (error) return {error};
        // Refresh profile after email change
        get().fetchProfile();
        return {data: data?.data || data};
    },

    requestPhoneChange: async (newPhone, password) => {
        const {data, error} = await api.post("/user/profile/phone/change", {
            new_phone: newPhone,
            password,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    verifyPhoneChange: async (otpCode, newPhone) => {
        const {data, error} = await api.post("/user/profile/phone/verify", {
            otp_code: otpCode,
            new_phone: newPhone,
        });
        if (error) return {error};
        get().fetchProfile();
        return {data: data?.data || data};
    },

    // ========================
    // ADDRESS
    // ========================
    addresses: {},

    fetchAddress: async (type = "PRESENT") => {
        const {data, error} = await api.get(
            `/user/profile/address?type=${type}`,
        );
        if (error) return null;
        const address = data?.data || data;
        set((state) => ({
            addresses: {...state.addresses, [type]: address},
        }));
        return address;
    },

    updateAddress: async (addressData) => {
        const {data, error} = await api.put(
            "/user/profile/address",
            addressData,
        );
        if (error) return {error};
        const address = data?.data || data;
        set((state) => ({
            addresses: {
                ...state.addresses,
                [addressData.address_type]: address,
            },
        }));
        return {data: address};
    },

    // ========================
    // PREFERENCES
    // ========================
    preferences: null,
    preferencesLoading: false,

    fetchPreferences: async () => {
        set({preferencesLoading: true});
        const {data, error} = await api.get("/user/profile/preferences");
        if (error) {
            set({preferencesLoading: false});
            return null;
        }
        const raw = data?.data || data;
        const prefs = raw?.preferences || raw;
        set({preferences: prefs, preferencesLoading: false});
        return prefs;
    },

    updatePreferences: async (updates) => {
        const {data, error} = await api.patch(
            "/user/profile/preferences",
            updates,
        );
        if (error) return {error};
        const raw = data?.data || data;
        const prefs = raw?.preferences || raw;
        set({preferences: prefs});
        return {data: prefs};
    },

    // ========================
    // PASSWORD CHANGE
    // ========================
    changePasswordSendOtp: async (currentPassword) => {
        const {data, error} = await api.post("/user/change-password/send-otp", {
            current_password: currentPassword,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    changePassword: async (currentPassword, newPassword, otpCode) => {
        const {data, error} = await api.post("/user/change-password", {
            current_password: currentPassword,
            new_password: newPassword,
            confirm_password: newPassword,
            otp_code: otpCode,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // ACCOUNT MANAGEMENT
    // ========================
    deactivateAccount: async (password, reason) => {
        const {data, error} = await api.post("/user/profile/deactivate", {
            password,
            reason,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    requestAccountDeletion: async (password, reason, confirmation) => {
        const {data, error} = await api.post("/user/profile/delete/request", {
            password,
            reason,
            confirmation,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    confirmAccountDeletion: async (otpCode) => {
        const {data, error} = await api.post("/user/profile/delete/confirm", {
            otp_code: otpCode,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // CREDIT SCORE
    // ========================
    creditScore: null,
    creditScoreLoading: false,
    scoreBreakdown: null,
    scoreHistory: [],
    scoreHistoryLoading: false,
    tierBenefits: null,
    scoreFactors: null,

    fetchCreditScore: async () => {
        set({creditScoreLoading: true});
        const {data, error} = await api.get("/user/credit/score");
        if (error) {
            set({creditScoreLoading: false});
            return null;
        }
        const score = data?.data || data;
        set({creditScore: score, creditScoreLoading: false});
        return score;
    },

    fetchScoreBreakdown: async () => {
        const {data, error} = await api.get("/user/credit/score/breakdown");
        if (error) return null;
        const breakdown = data?.data || data;
        set({scoreBreakdown: breakdown});
        return breakdown;
    },

    fetchScoreHistory: async () => {
        set({scoreHistoryLoading: true});
        const {data, error} = await api.get("/user/credit/history");
        if (error) {
            set({scoreHistoryLoading: false});
            return [];
        }
        const raw = data?.data || data;
        const history = Array.isArray(raw)
            ? raw
            : raw?.data || raw?.history || [];
        set({scoreHistory: history, scoreHistoryLoading: false});
        return history;
    },

    fetchTierBenefits: async () => {
        const {data, error} = await api.get("/user/credit/tier-benefits");
        if (error) return null;
        const benefits = data?.data || data;
        set({tierBenefits: benefits});
        return benefits;
    },

    fetchScoreFactors: async () => {
        const {data, error} = await api.get("/user/credit/factors");
        if (error) return null;
        const factors = data?.data || data;
        set({scoreFactors: factors});
        return factors;
    },

    disputeScore: async (disputeData) => {
        const {data, error} = await api.post(
            "/user/credit/dispute",
            disputeData,
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // TRANSACTIONS / DUES
    // ========================
    dueSummary: null,
    dueSummaryLoading: false,
    activeDues: [],
    activeDuesTotal: 0,
    activeDuesLoading: false,
    pendingApprovals: [],
    pendingApprovalsTotal: 0,
    pendingApprovalsLoading: false,
    transactionHistory: [],
    transactionHistoryTotal: 0,
    transactionHistoryLoading: false,
    transactionDetail: null,
    analytics: null,
    analyticsLoading: false,

    fetchPendingApprovals: async (params = {}) => {
        set({pendingApprovalsLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 50,
            status: "PENDING_APPROVAL",
            sortBy: "created_at",
            sortOrder: "DESC",
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/dues/active?${query}`,
        );
        if (error) {
            set({pendingApprovalsLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            pendingApprovals: result.dues || result.rows || [],
            pendingApprovalsTotal:
                result.total || result.pagination?.total || 0,
            pendingApprovalsLoading: false,
        });
        return result;
    },

    fetchDueSummary: async () => {
        set({dueSummaryLoading: true});
        const {data, error} = await api.get("/user/transactions/summary");
        if (error) {
            set({dueSummaryLoading: false});
            return null;
        }
        const summary = data?.data || data;
        set({dueSummary: summary, dueSummaryLoading: false});
        return summary;
    },

    fetchActiveDues: async (params = {}) => {
        set({activeDuesLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.status && {status: params.status}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/dues/active?${query}`,
        );
        if (error) {
            set({activeDuesLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            activeDues: result.dues || result.rows || [],
            activeDuesTotal: result.total || result.pagination?.total || 0,
            activeDuesLoading: false,
        });
        return result;
    },

    fetchTransactionHistory: async (params = {}) => {
        set({transactionHistoryLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.status && {status: params.status}),
            ...(params.type && {type: params.type}),
            ...(params.sort && {sort: params.sort}),
            ...(params.search && {search: params.search}),
            ...(params.date_from && {date_from: params.date_from}),
            ...(params.date_to && {date_to: params.date_to}),
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/history?${query}`,
        );
        if (error) {
            set({transactionHistoryLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            transactionHistory:
                result.transactions || result.dues || result.rows || [],
            transactionHistoryTotal:
                result.total || result.pagination?.total || 0,
            transactionHistoryLoading: false,
        });
        return result;
    },

    fetchTransactionDetail: async (dueId) => {
        const {data, error} = await api.get(`/user/transactions/dues/${dueId}`);
        if (error) return null;
        const detail = data?.data || data;
        set({transactionDetail: detail});
        return detail;
    },

    fetchDueItems: async (dueId) => {
        const {data, error} = await api.get(
            `/user/transactions/dues/${dueId}/items`,
        );
        if (error) return [];
        return data?.data?.items || data?.data || [];
    },

    approveTransaction: async (dueId) => {
        const {data, error} = await api.post(
            `/user/transactions/dues/${dueId}/approve`,
        );
        if (error) return {error};
        // Refresh all related lists
        get().fetchPendingApprovals();
        get().fetchActiveDues();
        get().fetchDueSummary();
        get().fetchTransactionHistory();
        return {data: data?.data || data};
    },

    rejectTransaction: async (dueId, reason) => {
        const {data, error} = await api.post(
            `/user/transactions/dues/${dueId}/reject`,
            {reason},
        );
        if (error) return {error};
        get().fetchPendingApprovals();
        get().fetchActiveDues();
        get().fetchDueSummary();
        get().fetchTransactionHistory();
        return {data: data?.data || data};
    },

    fetchTransactionAnalytics: async (params = {}) => {
        set({analyticsLoading: true});
        const query = new URLSearchParams({
            ...(params.period && {period: params.period}),
            ...(params.date_from && {date_from: params.date_from}),
            ...(params.date_to && {date_to: params.date_to}),
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/analytics?${query}`,
        );
        if (error) {
            set({analyticsLoading: false});
            return null;
        }
        const analytics = data?.data || data;
        set({analytics, analyticsLoading: false});
        return analytics;
    },

    // ========================
    // PAYMENTS
    // ========================
    paymentHistory: [],
    paymentHistoryTotal: 0,
    paymentHistoryLoading: false,

    fetchPaymentHistory: async (params = {}) => {
        set({paymentHistoryLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.status && {status: params.status}),
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/payments?${query}`,
        );
        if (error) {
            set({paymentHistoryLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            paymentHistory: result.payments || result.rows || [],
            paymentHistoryTotal: result.total || result.pagination?.total || 0,
            paymentHistoryLoading: false,
        });
        return result;
    },

    processPayment: async (dueId, paymentData) => {
        const {data, error} = await api.post(
            `/user/transactions/dues/${dueId}/pay`,
            paymentData,
        );
        if (error) return {error};
        // Refresh relevant data
        get().fetchActiveDues();
        get().fetchDueSummary();
        get().fetchCreditScore();
        return {data: data?.data || data};
    },

    markCashPayment: async (dueId, paymentData) => {
        const {data, error} = await api.post(
            `/user/transactions/dues/${dueId}/pay/cash`,
            paymentData,
        );
        if (error) return {error};
        get().fetchActiveDues();
        get().fetchDueSummary();
        return {data: data?.data || data};
    },

    // ========================
    // DISPUTES
    // ========================
    disputes: [],
    disputesLoading: false,
    disputeDetail: null,

    fetchDisputes: async (params = {}) => {
        set({disputesLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.status && {status: params.status}),
        }).toString();
        const {data, error} = await api.get(
            `/user/transactions/disputes?${query}`,
        );
        if (error) {
            set({disputesLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            disputes: result.disputes || result.rows || [],
            disputesLoading: false,
        });
        return result;
    },

    fetchDisputeDetail: async (disputeId) => {
        const {data, error} = await api.get(
            `/user/transactions/disputes/${disputeId}`,
        );
        if (error) return null;
        const detail = data?.data || data;
        set({disputeDetail: detail});
        return detail;
    },

    createDispute: async (dueId, disputeData) => {
        const {data, error} = await api.post(
            `/user/transactions/dues/${dueId}/dispute`,
            disputeData,
        );
        if (error) return {error};
        get().fetchDisputes();
        return {data: data?.data || data};
    },

    addDisputeMessage: async (disputeId, message) => {
        const {data, error} = await api.post(
            `/user/transactions/disputes/${disputeId}/messages`,
            {message},
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // SHOP DISCOVERY
    // ========================
    favoriteShops: [],
    favoriteShopsLoading: false,
    shopCategories: [],
    nearbyShops: [],
    nearbyShopsLoading: false,
    shopSearchResults: [],
    shopSearchLoading: false,
    shopDetail: null,

    fetchFavoriteShops: async () => {
        set({favoriteShopsLoading: true});
        const {data, error} = await api.get("/user/shops/favorites");
        if (error) {
            set({favoriteShopsLoading: false});
            return [];
        }
        const shops =
            data?.data?.favorites || data?.data?.shops || data?.data || [];
        set({favoriteShops: shops, favoriteShopsLoading: false});
        return shops;
    },

    fetchShopCategories: async () => {
        const {data, error} = await api.get("/user/shops/categories");
        if (error) return [];
        const categories = data?.data?.categories || data?.data || [];
        set({shopCategories: categories});
        return categories;
    },

    searchShops: async (params = {}) => {
        set({shopSearchLoading: true});
        const query = new URLSearchParams({
            ...(params.q && {query: params.q}),
            ...(params.category && {category: params.category}),
            ...(params.page && {page: params.page}),
            ...(params.limit && {limit: params.limit}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(`/user/shops/search?${query}`);
        if (error) {
            set({shopSearchLoading: false});
            return [];
        }
        const shops = data?.data?.shops || data?.data || [];
        set({shopSearchResults: shops, shopSearchLoading: false});
        return shops;
    },

    browseShops: async (params = {}) => {
        const query = new URLSearchParams({
            ...(params.shopTypeId && {shopTypeId: params.shopTypeId}),
            ...(params.divisionId && {divisionId: params.divisionId}),
            ...(params.districtId && {districtId: params.districtId}),
            ...(params.minRating && {minRating: params.minRating}),
            ...(params.sortBy && {sortBy: params.sortBy}),
            ...(params.sortOrder && {sortOrder: params.sortOrder}),
            ...(params.page && {page: params.page}),
            ...(params.limit && {limit: params.limit}),
        }).toString();
        const {data, error} = await api.get(`/user/shops?${query}`);
        if (error) {
            return {shops: [], total: 0};
        }
        const shops = data?.data?.shops || data?.data || [];
        const total = data?.data?.pagination?.total || shops.length;
        return {shops, total};
    },

    fetchNearbyShops: async (lat, lng, radius) => {
        set({nearbyShopsLoading: true});
        const query = new URLSearchParams({
            latitude: lat,
            longitude: lng,
            ...(radius && {radius}),
        }).toString();
        const {data, error} = await api.get(`/user/shops/nearby?${query}`);
        if (error) {
            set({nearbyShopsLoading: false});
            return [];
        }
        const shops = data?.data?.shops || data?.data || [];
        set({nearbyShops: shops, nearbyShopsLoading: false});
        return shops;
    },

    fetchShopDetail: async (shopId) => {
        const {data, error} = await api.get(`/user/shops/${shopId}`);
        if (error) return null;
        const shop = data?.data || data;
        set({shopDetail: shop});
        return shop;
    },

    addToFavorites: async (shopId) => {
        const {data, error} = await api.post(`/user/shops/${shopId}/favorite`);
        if (error) return {error};
        get().fetchFavoriteShops();
        return {data: data?.data || data};
    },

    removeFromFavorites: async (shopId) => {
        const {data, error} = await api.delete(
            `/user/shops/${shopId}/favorite`,
        );
        if (error) return {error};
        get().fetchFavoriteShops();
        return {data: data?.data || data};
    },

    fetchShopReviews: async (shopId, params = {}) => {
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 10,
        }).toString();
        const {data, error} = await api.get(
            `/user/shops/${shopId}/reviews?${query}`,
        );
        if (error) return [];
        return data?.data?.reviews || data?.data || [];
    },

    createReview: async (shopId, reviewData) => {
        const {data, error} = await api.post(
            `/user/shops/${shopId}/reviews`,
            reviewData,
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    fetchShopCreditPolicy: async (shopId) => {
        const {data, error} = await api.get(
            `/user/shops/${shopId}/credit-policy`,
        );
        if (error) return null;
        return data?.data || data;
    },

    // ========================
    // LOANS
    // ========================
    loanSummary: null,
    loanSummaryLoading: false,
    loanEligibility: null,
    loanOffers: [],
    loanOffersLoading: false,
    preApprovedOffers: [],
    loanApplications: [],
    activeLoans: [],
    activeLoansLoading: false,
    partnerBanks: [],

    fetchLoanSummary: async () => {
        set({loanSummaryLoading: true});
        const {data, error} = await api.get("/user/loans/summary");
        if (error) {
            set({loanSummaryLoading: false});
            return null;
        }
        const summary = data?.data || data;
        set({loanSummary: summary, loanSummaryLoading: false});
        return summary;
    },

    checkLoanEligibility: async () => {
        const {data, error} = await api.get("/user/loans/eligibility");
        if (error) return null;
        const eligibility = data?.data || data;
        set({loanEligibility: eligibility});
        return eligibility;
    },

    fetchLoanOffers: async (params = {}) => {
        set({loanOffersLoading: true});
        const query = new URLSearchParams({
            ...(params.type && {type: params.type}),
            ...(params.bank_id && {bank_id: params.bank_id}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(`/user/loans/offers?${query}`);
        if (error) {
            set({loanOffersLoading: false});
            return [];
        }
        const offers =
            data?.data?.products || data?.data?.offers || data?.data || [];
        set({loanOffers: offers, loanOffersLoading: false});
        return offers;
    },

    fetchPreApprovedOffers: async () => {
        const {data, error} = await api.get("/user/loans/pre-approved");
        if (error) return [];
        const offers = data?.data?.offers || data?.data || [];
        set({preApprovedOffers: offers});
        return offers;
    },

    fetchPartnerBanks: async () => {
        const {data, error} = await api.get("/user/loans/banks");
        if (error) return [];
        const banks = data?.data?.banks || data?.data || [];
        set({partnerBanks: banks});
        return banks;
    },

    applyForLoan: async (applicationData) => {
        const {data, error} = await api.post(
            "/user/loans/apply",
            applicationData,
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    fetchActiveLoans: async () => {
        set({activeLoansLoading: true});
        const {data, error} = await api.get("/user/loans/active");
        if (error) {
            set({activeLoansLoading: false});
            return [];
        }
        const loans = data?.data?.loans || data?.data || [];
        set({activeLoans: loans, activeLoansLoading: false});
        return loans;
    },

    // ========================
    // SESSIONS & DEVICES
    // ========================
    sessions: [],
    devices: [],
    loginHistory: [],

    fetchSessions: async () => {
        const {data, error} = await api.get("/user/profile/sessions");
        if (error) return [];
        const sessions = data?.data?.sessions || data?.data || [];
        set({sessions});
        return sessions;
    },

    revokeSession: async (sessionId) => {
        const {data, error} = await api.delete(
            `/user/profile/sessions/${sessionId}`,
        );
        if (error) return {error};
        get().fetchSessions();
        return {data: data?.data || data};
    },

    revokeAllSessions: async (password, keepCurrent = true) => {
        const {data, error} = await api.post(
            "/user/profile/sessions/revoke-all",
            {password, keep_current: keepCurrent},
        );
        if (error) return {error};
        get().fetchSessions();
        return {data: data?.data || data};
    },

    fetchDevices: async () => {
        const {data, error} = await api.get("/user/profile/devices");
        if (error) return [];
        const devices = data?.data?.devices || data?.data || [];
        set({devices});
        return devices;
    },

    trustDevice: async (deviceId) => {
        const {data, error} = await api.patch(
            `/user/profile/devices/${deviceId}/trust`,
        );
        if (error) return {error};
        get().fetchDevices();
        return {data: data?.data || data};
    },

    removeDevice: async (deviceId) => {
        const {data, error} = await api.delete(
            `/user/profile/devices/${deviceId}`,
        );
        if (error) return {error};
        get().fetchDevices();
        return {data: data?.data || data};
    },

    fetchLoginHistory: async (params = {}) => {
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
        }).toString();
        const {data, error} = await api.get(
            `/user/profile/login-history?${query}`,
        );
        if (error) return [];
        const history = data?.data?.history || data?.data || [];
        set({loginHistory: history});
        return history;
    },

    // ========================
    // SECURITY
    // ========================
    securitySettings: null,

    fetchSecuritySettings: async () => {
        const {data, error} = await api.get("/user/security/pin");
        if (error) return null;
        const settings = data?.data || data;
        set({securitySettings: settings});
        return settings;
    },

    setPin: async (pin) => {
        const {data, error} = await api.post("/user/security/pin", {pin});
        if (error) return {error};
        return {data: data?.data || data};
    },

    verifyPin: async (pin) => {
        const {data, error} = await api.post("/user/security/pin/verify", {
            pin,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    changePin: async (oldPin, newPin) => {
        const {data, error} = await api.put("/user/security/pin", {
            old_pin: oldPin,
            new_pin: newPin,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // RESET
    // ========================
    reset: () =>
        set({
            profileLoading: false,
            profileError: null,
            creditScore: null,
            creditScoreLoading: false,
            scoreBreakdown: null,
            scoreHistory: [],
            scoreHistoryLoading: false,
            tierBenefits: null,
            scoreFactors: null,
            dueSummary: null,
            dueSummaryLoading: false,
            activeDues: [],
            activeDuesTotal: 0,
            activeDuesLoading: false,
            transactionHistory: [],
            transactionHistoryTotal: 0,
            transactionHistoryLoading: false,
            transactionDetail: null,
            analytics: null,
            analyticsLoading: false,
            paymentHistory: [],
            paymentHistoryTotal: 0,
            paymentHistoryLoading: false,
            disputes: [],
            disputesLoading: false,
            disputeDetail: null,
            favoriteShops: [],
            favoriteShopsLoading: false,
            shopCategories: [],
            nearbyShops: [],
            nearbyShopsLoading: false,
            shopSearchResults: [],
            shopSearchLoading: false,
            shopDetail: null,
            loanSummary: null,
            loanSummaryLoading: false,
            loanEligibility: null,
            loanOffers: [],
            loanOffersLoading: false,
            preApprovedOffers: [],
            loanApplications: [],
            activeLoans: [],
            activeLoansLoading: false,
            partnerBanks: [],
            sessions: [],
            devices: [],
            loginHistory: [],
            addresses: {},
            preferences: null,
            preferencesLoading: false,
            securitySettings: null,
        }),
}));
