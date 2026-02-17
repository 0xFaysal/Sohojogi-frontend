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

class ApiService {
    constructor(baseURL) {
        this.baseURL = baseURL;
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
        } = options;

        // Build headers
        const reqHeaders = {...headers};

        // Only set Content-Type for non-FormData bodies
        // (browser sets multipart boundary automatically for FormData)
        if (body && !(body instanceof FormData)) {
            reqHeaders["Content-Type"] = "application/json";
        }

        // Server-side auth token
        if (token) {
            reqHeaders["Authorization"] = `Bearer ${token}`;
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
