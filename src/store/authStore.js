import {create} from "zustand";
import {persist} from "zustand/middleware";
import api from "@/services/api";

// Cookie helpers
const setCookie = (name, value, maxAge = 7 * 24 * 60 * 60) => {
    if (typeof window === "undefined") return;
    const isSecure = window.location.protocol === "https:";
    const secureFlag = isSecure ? "; Secure" : "";
    // If maxAge is 0, set a session cookie (deleted when browser closes)
    const ageStr = maxAge > 0 ? `; max-age=${maxAge}` : "";
    document.cookie = `${name}=${value}; path=/${ageStr}; SameSite=Lax${secureFlag}`;
};

const setRoleCookie = (userRole, rememberMe = false) =>
    setCookie("user_role", userRole, rememberMe ? 7 * 24 * 60 * 60 : 0);
const setAuthTokenCookie = (token) => setCookie("auth_token", token, 15 * 60); // 15 min (access token expiry)
const setRefreshTokenCookie = (token, rememberMe = false) =>
    setCookie("refresh_token", token, rememberMe ? 7 * 24 * 60 * 60 : 0);

const clearCookies = () => {
    if (typeof window === "undefined") return;
    document.cookie = "auth_token=; path=/; max-age=0";
    document.cookie = "user_role=; path=/; max-age=0";
    document.cookie = "refresh_token=; path=/; max-age=0";
};

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            setUser: (user) =>
                set({
                    user,
                    isAuthenticated: !!user,
                    error: null,
                }),

            setLoading: (isLoading) => set({isLoading}),
            setError: (error) => set({error}),
            clearError: () => set({error: null}),

            login: async (identifier, password) => {
                set({isLoading: true, error: null});
                try {
                    const {data, error} = await api.post("/user/login", {
                        identifier,
                        password,
                    });

                    if (error) {
                        throw new Error(error);
                    }

                    const responseData = data?.data || data;

                    set({isLoading: false, error: null});

                    // Backend sends 2FA OTP — return info for redirect to OTP page
                    return {
                        success: true,
                        otpSent: responseData.otp_sent,
                        userId: responseData.user_id,
                        email: responseData.email,
                    };
                } catch (err) {
                    set({
                        isLoading: false,
                        error: err.message,
                        isAuthenticated: false,
                    });
                    return {success: false, error: err.message};
                }
            },

            logout: async () => {
                try {
                    const role = get().user?.role || "user";
                    const logoutEndpoints = {
                        user: "/user/logout",
                        shop: "/shop/logout",
                        bank: "/bank/logout",
                        admin: "/admin/logout",
                        SUPER_ADMIN: "/admin/logout",
                        ADMIN: "/admin/logout",
                        MODERATOR: "/admin/logout",
                    };
                    const endpoint = logoutEndpoints[role] || "/user/logout";
                    await api.post(endpoint);
                } catch (e) {
                    // Continue with local logout even if API fails
                }
                clearCookies();
                api.clearRefreshToken();
                if (typeof window !== "undefined") {
                    localStorage.removeItem("session_id");
                }
                set({
                    user: null,
                    isAuthenticated: false,
                    error: null,
                    isLoading: false,
                });
            },

            /**
             * Set auth state from OTP verification response
             * Called after successful registration or login OTP verify
             * @param {object} data - The response data from verify-otp API
             * @param {string} role - User role (user, shop, bank, admin)
             * @param {boolean} rememberMe - Whether to persist cookies across browser sessions
             */
            setAuthFromVerification: (
                data,
                role = "user",
                rememberMe = false,
            ) => {
                const {user, access_token, refresh_token, session_id} = data;

                // Set cookies for proxy/middleware auth checks
                if (access_token) setAuthTokenCookie(access_token);
                if (refresh_token)
                    setRefreshTokenCookie(refresh_token, rememberMe);
                setRoleCookie(role, rememberMe);

                // Store refresh token in API service memory
                // (httpOnly cookies can't be read by JS, so we keep a copy)
                if (refresh_token) api.setRefreshToken(refresh_token);

                // Store session_id in localStorage for reference
                if (session_id && typeof window !== "undefined") {
                    localStorage.setItem("session_id", session_id);
                }

                // Update Zustand store
                set({
                    user: {...user, role},
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
            },

            hasRole: (role) => get().user?.role === role,
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        },
    ),
);
