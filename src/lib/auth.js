// Authentication utilities for server-side validation
// This file should be used in Server Components and API routes

import api from "@/services/api";

/**
 * Validate token with backend API
 * Call this in Server Components or API routes
 * Uses refresh_token to get fresh user data from backend
 * Chooses the correct endpoint based on role (user vs shop vs bank)
 * @param {string} accessToken - The access token (auth_token cookie)
 * @param {string} refreshToken - The refresh token (refresh_token cookie)
 * @param {string} role - The user role from user_role cookie
 * @returns {Promise<{valid: boolean, user: object|null, error: string|null}>}
 */
export async function validateToken(accessToken, refreshToken, role = "user") {
    if (!accessToken && !refreshToken) {
        return {valid: false, user: null, error: "No token provided"};
    }

    // Choose endpoint based on role
    const refreshEndpoint =
        role === "shop" ? "/shop/refresh-token" : "/user/refresh-token";

    try {
        // Use refresh token to validate session and get user data
        const {data, error, status} = await api.post(
            refreshEndpoint,
            {refresh_token: refreshToken},
            {
                token: accessToken, // Send access token as Bearer for additional context
                credentials: false,
                cache: "no-store",
            },
        );

        if (error) {
            console.error("[Auth] refresh-token failed:", {
                error,
                status,
                data,
            });
            return {valid: false, user: null, error};
        }

        const responseData = data?.data || data;

        return {
            valid: true,
            user: responseData.user || null,
            newAccessToken: responseData.access_token || null,
            error: null,
        };
    } catch (error) {
        console.error("[Auth] Token validation error:", error);
        return {valid: false, user: null, error: "Validation failed"};
    }
}

/**
 * Get current user from tokens (server-side)
 * @param {string} accessToken
 * @param {string} refreshToken
 * @returns {Promise<object|null>}
 */
export async function getCurrentUser(accessToken, refreshToken) {
    const {valid, user} = await validateToken(accessToken, refreshToken);
    return valid ? user : null;
}

/**
 * Check if user has required role
 * @param {object} user
 * @param {string|string[]} requiredRoles
 * @returns {boolean}
 */
export function hasRole(user, requiredRoles) {
    if (!user || !user.role) return false;

    const roles = Array.isArray(requiredRoles)
        ? requiredRoles
        : [requiredRoles];
    return roles.includes(user.role);
}

/**
 * Allowed roles for each dashboard
 */
export const DASHBOARD_ROLES = {
    "/dashboard/admin": ["admin"],
    "/dashboard/bank": ["bank"],
    "/dashboard/shop": ["shop"],
    "/dashboard/user": ["user"],
};

/**
 * Get allowed dashboard path for a role
 * @param {string} role
 * @returns {string}
 */
export function getDashboardForRole(role) {
    const dashboards = {
        admin: "/dashboard/admin",
        bank: "/dashboard/bank",
        shop: "/dashboard/shop",
        user: "/dashboard/user",
    };
    return dashboards[role] || "/dashboard/user";
}
