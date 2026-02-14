import {create} from "zustand";
import {persist} from "zustand/middleware";

const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

// Set cookies (role cookie only - token should be HttpOnly from backend)
const setRoleCookie = (userRole) => {
    if (typeof window === "undefined") return;
    const isSecure = window.location.protocol === "https:";
    const secureFlag = isSecure ? "; Secure" : "";
    document.cookie = `user_role=${userRole}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Strict${secureFlag}`;
};

const clearCookies = () => {
    if (typeof window === "undefined") return;
    document.cookie = "auth_token=; path=/; max-age=0";
    document.cookie = "user_role=; path=/; max-age=0";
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

            login: async (email, password, role) => {
                set({isLoading: true, error: null});
                try {
                    const response = await fetch(
                        `${BACKEND_URL}/api/auth/login`,
                        {
                            method: "POST",
                            headers: {"Content-Type": "application/json"},
                            credentials: "include", // Important for HttpOnly cookies
                            body: JSON.stringify({email, password, role}),
                        },
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Login failed");
                    }

                    setRoleCookie(data.user.role);

                    set({
                        user: data.user,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    return {success: true, user: data.user};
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
                    await fetch(`${BACKEND_URL}/api/auth/logout`, {
                        method: "POST",
                        credentials: "include",
                    });
                } catch (e) {
                    // Continue with local logout even if API fails
                }
                clearCookies();
                set({
                    user: null,
                    isAuthenticated: false,
                    error: null,
                    isLoading: false,
                });
            },

            register: async (email, password, name, role) => {
                set({isLoading: true, error: null});
                try {
                    const response = await fetch(
                        `${BACKEND_URL}/api/auth/register`,
                        {
                            method: "POST",
                            headers: {"Content-Type": "application/json"},
                            credentials: "include",
                            body: JSON.stringify({email, password, name, role}),
                        },
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Registration failed");
                    }

                    setRoleCookie(data.user.role);

                    set({
                        user: data.user,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    return {success: true, user: data.user};
                } catch (err) {
                    set({
                        isLoading: false,
                        error: err.message,
                        isAuthenticated: false,
                    });
                    return {success: false, error: err.message};
                }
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
