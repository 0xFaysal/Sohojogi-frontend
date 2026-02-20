/**
 * Central API Service
 *
 * Single source of truth for all backend API calls.
 * Handles base URL, headers, credentials, error parsing, and response formatting.
 *
 * Usage:
 *   import api from "@/services/api";
 *
 *   // JSON request
 *   const { data, error } = await api.post("/user/login", { identifier, password });
 *
 *   // FormData request (auto-detects, skips Content-Type header)
 *   const formData = new FormData();
 *   const { data, error } = await api.post("/user/register", formData);
 *
 *   // GET request
 *   const { data, error } = await api.get("/user/sessions");
 */

const BASE_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000/api/v1";

// ---- Cookie helpers (client-side only) ----

function getCookie(name) {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(
        new RegExp(
            "(?:^|; )" +
                name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
                "=([^;]*)",
        ),
    );
    return match ? decodeURIComponent(match[1]) : null;
}

function setAuthTokenCookie(token) {
    if (typeof document === "undefined") return;
    const isSecure = window.location.protocol === "https:";
    const secureFlag = isSecure ? "; Secure" : "";
    document.cookie = `auth_token=${token}; path=/; max-age=${15 * 60}; SameSite=Lax${secureFlag}`;
}

/**
 * Decode a JWT and return its expiry as a Unix timestamp (ms), or null.
 */
function getTokenExpiryMs(token) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.exp ? payload.exp * 1000 : null;
    } catch {
        return null;
    }
}

// ---- Refresh endpoint mapping ----

const REFRESH_ENDPOINTS = {
    user: "/user/refresh-token",
    admin: "/admin/refresh-token",
    SUPER_ADMIN: "/admin/refresh-token",
    ADMIN: "/admin/refresh-token",
    MODERATOR: "/admin/refresh-token",
    shop: "/shop/refresh-token",
    bank: "/bank/refresh-token",
};

// Endpoints that should NOT trigger an auto-refresh on 401
const SKIP_REFRESH_PATTERNS = [
    "/refresh-token",
    "/login",
    "/verify-otp",
    "/register",
    "/logout",
];

class ApiService {
    constructor(baseURL) {
        this.baseURL = baseURL;
        // Mutex: only one refresh in-flight at a time
        this._refreshPromise = null;
        // Called when a 401 cannot be recovered (refresh token also expired)
        this._onUnauthenticated = null;
        // In-memory fallback for refresh token (httpOnly cookies can't be read by JS)
        this._refreshTokenInMemory = null;
        // Guard: prevent cascading _onUnauthenticated calls
        this._logoutInProgress = false;
    }

    /**
     * Register a callback to invoke when the session is fully expired.
     * Use this to log out the user and redirect to login.
     */
    setOnUnauthenticated(callback) {
        this._onUnauthenticated = callback;
        // Reset the guard when a new callback is registered (e.g., after re-login)
        this._logoutInProgress = false;
    }

    /**
     * Store the refresh token in memory so client-side refresh works
     * even when the cookie is httpOnly and unreadable by JavaScript.
     */
    setRefreshToken(token) {
        this._refreshTokenInMemory = token;
    }

    /**
     * Clear the in-memory refresh token (e.g., on logout).
     */
    clearRefreshToken() {
        this._refreshTokenInMemory = null;
    }

    /**
     * Returns how many milliseconds until the current access token expires.
     * Returns null if token is missing or can't be decoded.
     * Returns 0 if already expired.
     */
    getAccessTokenTtlMs() {
        const token = getCookie("auth_token");
        if (!token) return null;
        const expiryMs = getTokenExpiryMs(token);
        if (!expiryMs) return null;
        return Math.max(0, expiryMs - Date.now());
    }

    /**
     * Attempt to refresh the access token using the stored refresh_token cookie.
     * Works in three modes:
     *  1. In-memory token (most reliable — stored by setRefreshToken)
     *  2. Non-httpOnly cookie (if readable by JS)
     *  3. httpOnly cookie (sent automatically via credentials: "include")
     * Returns true on success, false on failure.
     */
    async _tryRefreshToken() {
        // If a refresh is already in progress, piggyback on it
        if (this._refreshPromise) {
            return this._refreshPromise;
        }

        this._refreshPromise = (async () => {
            try {
                const role = getCookie("user_role");
                if (!role) {
                    console.warn("[API] Refresh skipped: no user_role cookie");
                    return false;
                }

                const refreshEndpoint = REFRESH_ENDPOINTS[role];
                if (!refreshEndpoint) {
                    console.warn("[API] No refresh endpoint for role:", role);
                    return false;
                }

                // Try to read the refresh token from multiple sources
                const refreshToken =
                    this._refreshTokenInMemory ||
                    getCookie("refresh_token") ||
                    null;

                console.log(
                    "[API] Refreshing access token via",
                    refreshEndpoint,
                    refreshToken
                        ? "(token in body)"
                        : "(relying on httpOnly cookie)",
                );

                // Build the request body — include token if we have it,
                // otherwise the backend will read it from the httpOnly cookie
                const body = refreshToken ? {refresh_token: refreshToken} : {};

                const res = await fetch(`${this.baseURL}${refreshEndpoint}`, {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    credentials: "include",
                    body: JSON.stringify(body),
                });

                if (!res.ok) {
                    console.warn("[API] Refresh failed:", res.status);
                    return false;
                }

                const json = await res.json();
                const newAccessToken =
                    json?.data?.access_token || json?.access_token;

                if (!newAccessToken) {
                    console.warn("[API] Refresh response missing access_token");
                    return false;
                }

                // Persist new access token cookie (15 min)
                setAuthTokenCookie(newAccessToken);
                console.log("[API] Access token refreshed successfully");
                return true;
            } catch (err) {
                console.error("[API] Refresh error:", err);
                return false;
            }
        })();

        try {
            return await this._refreshPromise;
        } finally {
            this._refreshPromise = null;
        }
    }

    /**
     * Core request method — all other methods delegate here.
     *
     * @param {string} endpoint  — path, e.g. "/user/login"
     * @param {object} options
     * @param {string}           options.method       — HTTP verb (default GET)
     * @param {object|FormData}  options.body         — request payload
     * @param {object}           options.headers      — extra headers to merge
     * @param {boolean}          options.credentials  — include cookies (default true)
     * @param {RequestCache}     options.cache        — fetch cache strategy
     * @param {string}           options.token        — Bearer token for server-side calls
     * @param {boolean}          options._isRetry     — (internal) prevent infinite retry loops
     * @returns {Promise<{data: any, error: string|null, status: number}>}
     */
    async request(endpoint, options = {}) {
        const {
            method = "GET",
            body = null,
            headers = {},
            credentials = true,
            cache,
            token,
            signal,
            _isRetry = false,
        } = options;

        // Build headers
        const reqHeaders = {...headers};

        // Only set Content-Type for non-FormData bodies
        // (browser sets multipart boundary automatically for FormData)
        if (body && !(body instanceof FormData)) {
            reqHeaders["Content-Type"] = "application/json";
        }

        // Auth token: explicit token (server-side) or from cookie (client-side)
        if (token) {
            reqHeaders["Authorization"] = `Bearer ${token}`;
        } else if (typeof document !== "undefined") {
            const cookieToken = getCookie("auth_token");
            if (cookieToken) {
                reqHeaders["Authorization"] = `Bearer ${cookieToken}`;
            }
        }

        // Build fetch config
        const fetchConfig = {
            method,
            headers: reqHeaders,
        };

        if (credentials) {
            fetchConfig.credentials = "include";
        }

        if (cache) {
            fetchConfig.cache = cache;
        }

        if (signal) {
            fetchConfig.signal = signal;
        }

        if (body) {
            fetchConfig.body =
                body instanceof FormData ? body : JSON.stringify(body);
        }

        try {
            const response = await fetch(
                `${this.baseURL}${endpoint}`,
                fetchConfig,
            );

            // Some endpoints (e.g. logout) may return empty body
            let data = null;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            }

            if (!response.ok) {
                // --- Auto-refresh on 401 ---
                const shouldSkipRefresh =
                    _isRetry ||
                    typeof document === "undefined" ||
                    SKIP_REFRESH_PATTERNS.some((p) => endpoint.includes(p));

                if (response.status === 401 && !shouldSkipRefresh) {
                    const refreshed = await this._tryRefreshToken();
                    if (refreshed) {
                        // Retry the original request once with the new token
                        return this.request(endpoint, {
                            ...options,
                            _isRetry: true,
                        });
                    }
                    // Refresh also failed — session is fully expired
                    // Guard prevents multiple concurrent logouts
                    if (!this._logoutInProgress && this._onUnauthenticated) {
                        this._logoutInProgress = true;
                        this._onUnauthenticated();
                    }
                }

                // Build a user-friendly error from field-level validation errors
                let errorMsg =
                    data?.message || `Request failed (${response.status})`;
                if (Array.isArray(data?.errors) && data.errors.length > 0) {
                    errorMsg = data.errors.map((e) => e.message).join(". ");
                }

                return {
                    data,
                    error: errorMsg,
                    status: response.status,
                };
            }

            return {data, error: null, status: response.status};
        } catch (err) {
            return {
                data: null,
                error: err.message || "Network error",
                status: 0,
            };
        }
    }

    // ---- Convenience methods ----

    get(endpoint, options = {}) {
        return this.request(endpoint, {...options, method: "GET"});
    }

    post(endpoint, body, options = {}) {
        return this.request(endpoint, {...options, method: "POST", body});
    }

    put(endpoint, body, options = {}) {
        return this.request(endpoint, {...options, method: "PUT", body});
    }

    patch(endpoint, body, options = {}) {
        return this.request(endpoint, {...options, method: "PATCH", body});
    }

    delete(endpoint, options = {}) {
        return this.request(endpoint, {...options, method: "DELETE"});
    }
}

// Singleton instance
const api = new ApiService(BASE_URL);

export default api;
export {ApiService, BASE_URL};
