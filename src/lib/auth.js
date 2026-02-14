// Authentication utilities for server-side validation
// This file should be used in Server Components and API routes

const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

/**
 * Validate token with backend API
 * Call this in Server Components or API routes
 * @param {string} token - The auth token to validate
 * @returns {Promise<{valid: boolean, user: object|null, error: string|null}>}
 */
export async function validateToken(token) {
    if (!token) {
        return {valid: false, user: null, error: "No token provided"};
    }

    try {
        const response = await fetch(`${BACKEND_URL}/api/auth/validate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store", // Don't cache auth requests
        });

        if (!response.ok) {
            return {valid: false, user: null, error: "Invalid token"};
        }

        const data = await response.json();
        return {
            valid: true,
            user: data.user,
            error: null,
        };
    } catch (error) {
        console.error("[Auth] Token validation error:", error);
        return {valid: false, user: null, error: "Validation failed"};
    }
}

/**
 * Get current user from token (server-side)
 * @param {string} token
 * @returns {Promise<object|null>}
 */
export async function getCurrentUser(token) {
    const {valid, user} = await validateToken(token);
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
