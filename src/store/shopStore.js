import {create} from "zustand";
import api from "@/services/api";

/**
 * Shop Store — Zustand store for shop dashboard data
 * Handles all shop API interactions: dashboard, customers, dues, products, POS, reports, settings
 */
export const useShopStore = create((set, get) => ({
    // ========================
    // SHOP PROFILE
    // ========================
    shop: null,
    shopLoading: false,
    shopError: null,

    fetchShopProfile: async () => {
        set({shopLoading: true, shopError: null});
        const {data, error} = await api.get("/shop/profile");
        if (error) {
            set({shopLoading: false, shopError: error});
            return null;
        }
        const shop = data?.data || data;
        set({shop, shopLoading: false});
        return shop;
    },

    updateShopProfile: async (updates) => {
        const {data, error} = await api.patch("/shop/profile", updates);
        if (error) return {error};
        const shop = data?.data || data;
        set({shop});
        return {data: shop};
    },

    // ========================
    // DASHBOARD / REPORTS
    // ========================
    dashboard: null,
    dashboardLoading: false,

    fetchDashboard: async () => {
        set({dashboardLoading: true});
        const {data, error} = await api.get("/shop/reports/dashboard");
        if (error) {
            set({dashboardLoading: false});
            return null;
        }
        const dashboard = data?.data || data;
        set({dashboard, dashboardLoading: false});
        return dashboard;
    },

    // ========================
    // CUSTOMERS
    // ========================
    customers: [],
    customersTotal: 0,
    customersPage: 1,
    customersLoading: false,
    customerDetail: null,

    fetchCustomers: async (params = {}) => {
        set({customersLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.search && {search: params.search}),
            ...(params.status && {status: params.status}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(`/shop/customers?${query}`);
        if (error) {
            set({customersLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            customers: result.customers || result.rows || [],
            customersTotal: result.total || result.pagination?.total || 0,
            customersPage: params.page || 1,
            customersLoading: false,
        });
        return result;
    },

    fetchCustomerDetail: async (userId) => {
        const {data, error} = await api.get(`/shop/customers/${userId}`);
        if (error) return null;
        const customer = data?.data || data;
        set({customerDetail: customer});
        return customer;
    },

    verifyCustomer: async (userId) => {
        const {data, error} = await api.get(`/shop/customers/${userId}/verify`);
        if (error) return {error};
        return {data: data?.data || data};
    },

    searchCustomers: async (query) => {
        // Backend expects phone, qr_code, or username - detect type and send appropriately
        const isPhone = /^[\d+\-\s()]+$/.test(query);
        const param = isPhone
            ? `phone=${encodeURIComponent(query)}`
            : `username=${encodeURIComponent(query)}`;
        const {data, error} = await api.get(`/shop/customers/search?${param}`);
        if (error) return [];
        return data?.data?.customers || data?.data ? [data.data] : [];
    },

    blockCustomer: async (userId, reason) => {
        const {data, error} = await api.post(
            `/shop/customers/${userId}/block`,
            {reason},
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    unblockCustomer: async (userId) => {
        const {error} = await api.delete(`/shop/customers/${userId}/block`);
        if (error) return {error};
        return {success: true};
    },

    // ========================
    // DUES (BAKI)
    // ========================
    dues: [],
    duesTotal: 0,
    duesPage: 1,
    duesLoading: false,
    dueDetail: null,
    duesDashboard: null,

    fetchDuesDashboard: async () => {
        const {data, error} = await api.get("/shop/dues/dashboard");
        if (error) return null;
        const dashboard = data?.data || data;
        set({duesDashboard: dashboard});
        return dashboard;
    },

    fetchDues: async (params = {}) => {
        set({duesLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.status && {status: params.status}),
            ...(params.search && {search: params.search}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(`/shop/dues?${query}`);
        if (error) {
            set({duesLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            dues: result.dues || result.rows || [],
            duesTotal: result.total || result.pagination?.total || 0,
            duesPage: params.page || 1,
            duesLoading: false,
        });
        return result;
    },

    fetchDueDetail: async (dueId) => {
        const {data, error} = await api.get(`/shop/dues/${dueId}`);
        if (error) return null;
        const due = data?.data || data;
        set({dueDetail: due});
        return due;
    },

    createDue: async (dueData) => {
        const {data, error} = await api.post("/shop/dues", dueData);
        if (error) return {error};
        // Refresh dues list
        get().fetchDues({page: 1});
        return {data: data?.data || data};
    },

    recordPayment: async (dueId, paymentData) => {
        const {data, error} = await api.post(
            `/shop/dues/${dueId}/payments`,
            paymentData,
        );
        if (error) return {error};
        get().fetchDues({page: get().duesPage});
        return {data: data?.data || data};
    },

    initiateSSLPayment: async (paymentData) => {
        const {data, error} = await api.post(
            `/shop/payments/ssl/initiate`,
            paymentData,
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    cancelDue: async (dueId, reason) => {
        const {data, error} = await api.delete(`/shop/dues/${dueId}`, {
            body: {reason},
        });
        if (error) return {error};
        get().fetchDues({page: get().duesPage});
        return {data: data?.data || data};
    },

    extendDueDate: async (dueId, newDate, reason) => {
        const {data, error} = await api.put(`/shop/dues/${dueId}/extend`, {
            new_due_date: newDate,
            reason,
        });
        if (error) return {error};
        return {data: data?.data || data};
    },

    sendReminder: async (dueId) => {
        const {data, error} = await api.post(`/shop/dues/${dueId}/reminder`);
        if (error) return {error};
        return {data: data?.data || data};
    },

    fetchOverdueDues: async () => {
        const {data, error} = await api.get("/shop/dues/overdue");
        if (error) return [];
        return data?.data?.dues || data?.data || [];
    },

    // ========================
    // PRODUCTS
    // ========================
    products: [],
    productsTotal: 0,
    productsPage: 1,
    productsLoading: false,
    productCategories: [],
    productsDashboard: null,

    fetchProductsDashboard: async () => {
        const {data, error} = await api.get("/shop/products/dashboard");
        if (error) return null;
        const dashboard = data?.data || data;
        set({productsDashboard: dashboard});
        return dashboard;
    },

    fetchProducts: async (params = {}) => {
        set({productsLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.search && {search: params.search}),
            ...(params.category && {category: params.category}),
            ...(params.sort && {sort: params.sort}),
        }).toString();
        const {data, error} = await api.get(`/shop/products?${query}`);
        if (error) {
            set({productsLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            products: result.products || result.rows || [],
            productsTotal: result.total || result.pagination?.total || 0,
            productsPage: params.page || 1,
            productsLoading: false,
        });
        return result;
    },

    fetchProductCategories: async () => {
        const {data, error} = await api.get("/shop/products/categories");
        if (error) return [];
        const cats = data?.data?.categories || data?.data || [];
        set({productCategories: cats});
        return cats;
    },

    createProduct: async (productData) => {
        const {data, error} = await api.post("/shop/products", productData);
        if (error) return {error};
        get().fetchProducts({page: 1});
        return {data: data?.data || data};
    },

    updateProduct: async (productId, updates) => {
        const {data, error} = await api.put(
            `/shop/products/${productId}`,
            updates,
        );
        if (error) return {error};
        get().fetchProducts({page: get().productsPage});
        return {data: data?.data || data};
    },

    deleteProduct: async (productId) => {
        const {error} = await api.delete(`/shop/products/${productId}`);
        if (error) return {error};
        get().fetchProducts({page: get().productsPage});
        return {success: true};
    },

    lookupBarcode: async (barcode) => {
        const {data, error} = await api.get(
            `/shop/products/barcode/${barcode}`,
        );
        if (error) return null;
        return data?.data || data;
    },

    // ========================
    // POS
    // ========================
    posSession: null,
    posLoading: false,
    heldTransactions: [],

    initializePOS: async () => {
        set({posLoading: true});
        const {data, error} = await api.get("/shop/pos/initialize");
        if (error) {
            set({posLoading: false});
            return null;
        }
        const session = data?.data || data;
        set({posSession: session, posLoading: false});
        return session;
    },

    searchPOSProducts: async (query) => {
        const {data, error} = await api.get(
            `/shop/pos/products/search?q=${encodeURIComponent(query)}`,
        );
        if (error) return [];
        return data?.data?.products || data?.data || [];
    },

    searchPOSCustomers: async (query) => {
        const {data, error} = await api.get(
            `/shop/pos/customers/search?query=${encodeURIComponent(query)}`,
        );
        if (error) return [];
        return data?.data?.customers || data?.data || [];
    },

    completeSale: async (saleData) => {
        const {data, error} = await api.post("/shop/pos/sales", saleData);
        if (error) return {error};
        return {data: data?.data || data};
    },

    fetchSales: async (params = {}) => {
        const queryObj = {
            page: params.page || 1,
            limit: params.limit || 20,
        };
        if (params.sale_status) queryObj.sale_status = params.sale_status;
        if (params.payment_status)
            queryObj.payment_status = params.payment_status;
        const query = new URLSearchParams(queryObj).toString();
        const {data, error} = await api.get(`/shop/pos/sales?${query}`);
        if (error) return null;
        return data?.data || data;
    },

    holdTransaction: async (holdData) => {
        const {data, error} = await api.post("/shop/pos/hold", holdData);
        if (error) return {error};
        get().fetchHeldTransactions();
        return {data: data?.data || data};
    },

    fetchHeldTransactions: async () => {
        const {data, error} = await api.get("/shop/pos/hold");
        if (error) return [];
        const held = data?.data?.transactions || data?.data || [];
        set({heldTransactions: held});
        return held;
    },

    resumeHeldTransaction: async (holdId) => {
        const {data, error} = await api.post(`/shop/pos/hold/${holdId}/resume`);
        if (error) return {error};
        get().fetchHeldTransactions();
        return {data: data?.data || data};
    },

    // ========================
    // PAYMENTS
    // ========================
    payments: [],
    paymentsTotal: 0,
    paymentsLoading: false,

    fetchPayments: async (params = {}) => {
        set({paymentsLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
            ...(params.type && {type: params.type}),
            ...(params.status && {status: params.status}),
            ...(params.payment_method && {
                payment_method: params.payment_method,
            }),
            ...(params.search && {search: params.search}),
            ...(params.date_from && {date_from: params.date_from}),
            ...(params.date_to && {date_to: params.date_to}),
        }).toString();
        const {data, error} = await api.get(`/shop/payments?${query}`);
        if (error) {
            set({paymentsLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            payments: result.payments || result.rows || [],
            paymentsTotal: result.total || result.pagination?.total || 0,
            paymentsLoading: false,
        });
        return result;
    },

    // ========================
    // REPORTS
    // ========================
    reportData: null,
    reportLoading: false,

    fetchReport: async (type = "daily", params = {}) => {
        set({reportLoading: true});
        const query = new URLSearchParams(params).toString();
        const {data, error} = await api.get(`/shop/reports/${type}?${query}`);
        if (error) {
            set({reportLoading: false});
            return null;
        }
        const report = data?.data || data;
        set({reportData: report, reportLoading: false});
        return report;
    },

    // ========================
    // REVIEWS
    // ========================
    reviews: [],
    reviewsSummary: null,
    reviewsLoading: false,

    fetchReviews: async (params = {}) => {
        set({reviewsLoading: true});
        const query = new URLSearchParams({
            page: params.page || 1,
            limit: params.limit || 20,
        }).toString();
        const {data, error} = await api.get(`/shop/reviews?${query}`);
        if (error) {
            set({reviewsLoading: false});
            return null;
        }
        const result = data?.data || data;
        set({
            reviews: result.reviews || result.rows || [],
            reviewsLoading: false,
        });
        return result;
    },

    fetchReviewsSummary: async () => {
        const {data, error} = await api.get("/shop/reviews/ratings");
        if (error) return null;
        const summary = data?.data || data;
        set({reviewsSummary: summary});
        return summary;
    },

    respondToReview: async (reviewId, response) => {
        const {data, error} = await api.post(
            `/shop/reviews/${reviewId}/respond`,
            {response},
        );
        if (error) return {error};
        return {data: data?.data || data};
    },

    // ========================
    // SETTINGS
    // ========================
    shopSettings: null,
    shopHours: null,
    bankAccounts: [],

    fetchSettings: async () => {
        const {data, error} = await api.get("/shop/profile/settings");
        if (error) return null;
        const settings = data?.data || data;
        set({shopSettings: settings});
        return settings;
    },

    updateSettings: async (updates) => {
        const {data, error} = await api.put("/shop/profile/settings", updates);
        if (error) return {error};
        const settings = data?.data || data;
        set({shopSettings: settings});
        return {data: settings};
    },

    fetchHours: async () => {
        const {data, error} = await api.get("/shop/profile/hours");
        if (error) return null;
        const hours = data?.data || data;
        set({shopHours: hours});
        return hours;
    },

    updateHours: async (hours) => {
        const {data, error} = await api.put("/shop/profile/hours", hours);
        if (error) return {error};
        set({shopHours: data?.data || data});
        return {data: data?.data || data};
    },

    fetchBankAccounts: async () => {
        const {data, error} = await api.get("/shop/profile/bank-accounts");
        if (error) return [];
        const accounts = data?.data?.bank_accounts || data?.data || [];
        set({bankAccounts: accounts});
        return accounts;
    },

    addBankAccount: async (accountData) => {
        const {data, error} = await api.post(
            "/shop/profile/bank-accounts",
            accountData,
        );
        if (error) return {error};
        get().fetchBankAccounts();
        return {data: data?.data || data};
    },

    // ========================
    // SUBSCRIPTION
    // ========================
    subscription: null,
    subscriptionPlans: [],

    fetchSubscription: async () => {
        const {data, error} = await api.get("/shop/subscription");
        if (error) return null;
        const sub = data?.data || data;
        set({subscription: sub});
        return sub;
    },

    fetchSubscriptionPlans: async () => {
        const {data, error} = await api.get("/shop/subscription/plans");
        if (error) return [];
        const plans = data?.data?.plans || data?.data || [];
        set({subscriptionPlans: plans});
        return plans;
    },

    // ========================
    // RESET
    // ========================
    reset: () =>
        set({
            shop: null,
            shopLoading: false,
            shopError: null,
            dashboard: null,
            dashboardLoading: false,
            customers: [],
            customersTotal: 0,
            customersLoading: false,
            customerDetail: null,
            dues: [],
            duesTotal: 0,
            duesLoading: false,
            dueDetail: null,
            duesDashboard: null,
            products: [],
            productsTotal: 0,
            productsLoading: false,
            productCategories: [],
            posSession: null,
            posLoading: false,
            heldTransactions: [],
            payments: [],
            paymentsTotal: 0,
            paymentsLoading: false,
            reportData: null,
            reportLoading: false,
            reviews: [],
            reviewsSummary: null,
            reviewsLoading: false,
            shopSettings: null,
            shopHours: null,
            bankAccounts: [],
            subscription: null,
            subscriptionPlans: [],
        }),
}));
