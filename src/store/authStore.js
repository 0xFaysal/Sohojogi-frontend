import {create} from "zustand";
import {persist} from "zustand/middleware";

// Helper to set auth cookies
const setAuthCookies = (token, userRole) => {
    if (typeof window === "undefined") return;

    try {
        // Set token cookie with proper options
        document.cookie = `auth_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
        // Set role cookie
        document.cookie = `user_role=${userRole}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
        console.log("[Auth] Cookies set:", {
            token: token?.substring(0, 10) + "...",
            userRole,
        });
    } catch (error) {
        console.error("[Auth] Failed to set cookies:", error);
    }
};

// Helper to clear auth cookies
const clearAuthCookies = () => {
    if (typeof window === "undefined") return;

    try {
        document.cookie = "auth_token=; path=/; max-age=0; SameSite=Lax";
        document.cookie = "user_role=; path=/; max-age=0; SameSite=Lax";
        console.log("[Auth] Cookies cleared");
    } catch (error) {
        console.error("[Auth] Failed to clear cookies:", error);
    }
};

export const useAuthStore = create(
    persist(
        (set, get) => ({
            // State
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            userRole: null, // 'user', 'shop', 'bank', 'admin'

            // Actions
            setUser: (user) =>
                set({
                    user,
                    isAuthenticated: !!user,
                    userRole: user?.role || null,
                    error: null,
                }),

            setToken: (token) =>
                set({
                    token,
                    isAuthenticated: !!token,
                    error: null,
                }),

            setLoading: (isLoading) => set({isLoading}),

            setError: (error) => set({error}),

            clearError: () => set({error: null}),

            // Login action
            login: async (email, password, role) => {
                set({isLoading: true, error: null});
                try {
                    // Simulate API call
                    await new Promise((resolve) => setTimeout(resolve, 1000));

                    // Mock validation
                    if (!email || !password) {
                        throw new Error("Email and password are required");
                    }

                    // Mock user data
                    const mockUser = {
                        id: `${role}-${Date.now()}`,
                        email,
                        name: email.split("@")[0],
                        role,
                        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
                        createdAt: new Date().toISOString(),
                    };

                    // Mock token
                    const mockToken = `token_${Date.now()}_${Math.random()}`;

                    // Set cookies for middleware
                    setAuthCookies(mockToken, role);

                    set({
                        user: mockUser,
                        token: mockToken,
                        isAuthenticated: true,
                        userRole: role,
                        isLoading: false,
                        error: null,
                    });

                    return {success: true, user: mockUser};
                } catch (err) {
                    const errorMessage = err.message || "Login failed";
                    set({
                        isLoading: false,
                        error: errorMessage,
                        isAuthenticated: false,
                    });
                    return {success: false, error: errorMessage};
                }
            },

            // Logout action
            logout: () => {
                clearAuthCookies();
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    userRole: null,
                    error: null,
                    isLoading: false,
                });
            },

            // Register action
            register: async (email, password, name, role) => {
                set({isLoading: true, error: null});
                try {
                    // Simulate API call
                    await new Promise((resolve) => setTimeout(resolve, 1500));

                    // Mock validation
                    if (!email || !password || !name) {
                        throw new Error("All fields are required");
                    }

                    if (password.length < 6) {
                        throw new Error(
                            "Password must be at least 6 characters",
                        );
                    }

                    // Mock user data
                    const mockUser = {
                        id: `${role}-${Date.now()}`,
                        email,
                        name,
                        role,
                        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
                        createdAt: new Date().toISOString(),
                    };

                    // Mock token
                    const mockToken = `token_${Date.now()}_${Math.random()}`;

                    // Set cookies for middleware
                    setAuthCookies(mockToken, role);

                    set({
                        user: mockUser,
                        token: mockToken,
                        isAuthenticated: true,
                        userRole: role,
                        isLoading: false,
                        error: null,
                    });

                    return {success: true, user: mockUser};
                } catch (err) {
                    const errorMessage = err.message || "Registration failed";
                    set({
                        isLoading: false,
                        error: errorMessage,
                        isAuthenticated: false,
                    });
                    return {success: false, error: errorMessage};
                }
            },

            // Check if user has specific role
            hasRole: (role) => {
                const state = get();
                return state.userRole === role;
            },

            // Check if user is authenticated
            checkAuth: () => {
                const state = get();
                return state.isAuthenticated && !!state.token && !!state.user;
            },

            // Initialize auth from storage
            initializeAuth: () => {
                const state = get();
                return state.isAuthenticated;
            },
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
                userRole: state.userRole,
            }),
        },
    ),
);
