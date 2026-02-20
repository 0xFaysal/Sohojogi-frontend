"use client";

import {useState, useEffect, useCallback} from "react";
import {usePathname, useRouter} from "next/navigation";
import {Preloader} from "@/components/common/Preloader";
import {useUIStore} from "@/store/uiStore";
import {useAuthStore} from "@/store/authStore";
import api from "@/services/api";

// Role-based access control
const DASHBOARD_ROLES = {
    "/dashboard/admin": ["admin", "SUPER_ADMIN", "ADMIN", "MODERATOR"],
    "/dashboard/bank": ["bank", "BANK"],
    "/dashboard/shop": ["shop", "SHOP"],
    "/dashboard/user": ["user", "USER"],
};

// Map backend roles to dashboard paths
function getDashboardForRole(role) {
    const dashboards = {
        admin: "/dashboard/admin",
        SUPER_ADMIN: "/dashboard/admin",
        ADMIN: "/dashboard/admin",
        MODERATOR: "/dashboard/admin",
        bank: "/dashboard/bank",
        BANK: "/dashboard/bank",
        shop: "/dashboard/shop",
        SHOP: "/dashboard/shop",
        user: "/dashboard/user",
        USER: "/dashboard/user",
    };
    return dashboards[role] || "/dashboard/user";
}

export default function DashboardClientLayout({
    children,
    user,
    newAccessToken,
}) {
    const [isLoading, setIsLoading] = useState(true);
    const setAppReady = useUIStore((state) => state.setAppReady);
    const setUser = useAuthStore((state) => state.setUser);
    const logout = useAuthStore((state) => state.logout);
    const pathname = usePathname();
    const router = useRouter();

    // ── Global 401 handler ─────────────────────────────────────────────────
    // When both access token AND refresh token are expired, log out and
    // redirect to login instead of silently staying on a broken dashboard.
    useEffect(() => {
        api.setOnUnauthenticated(async () => {
            console.warn("[Auth] Session fully expired — logging out");
            await logout();
            router.replace("/auth/login?error=session_expired");
        });
        return () => api.setOnUnauthenticated(null);
    }, [logout, router]);

    // ── Proactive token refresh ────────────────────────────────────────────
    // Refresh the access token ~60 seconds before it expires so API calls
    // never hit a 401 mid-session while the user is actively using the app.
    useEffect(() => {
        let timer = null;
        let retries = 0;
        let unmounted = false;
        const MAX_RETRIES = 3;

        // Attempt the actual refresh and handle success/failure
        async function doRefresh() {
            if (unmounted) return;
            const refreshed = await api._tryRefreshToken();
            if (unmounted) return;

            if (refreshed) {
                retries = 0; // reset on success
                scheduleRefresh(); // schedule the next one based on new token TTL
            } else {
                retries++;
                if (retries >= MAX_RETRIES) {
                    console.warn(
                        "[Auth] Proactive refresh failed after",
                        MAX_RETRIES,
                        "retries — logging out",
                    );
                    await logout();
                    if (!unmounted)
                        router.replace("/auth/login?error=session_expired");
                } else {
                    // Transient failure — retry directly in 10 seconds
                    // (NOT via scheduleRefresh, which would poll for a cookie
                    //  that can only reappear after a successful refresh)
                    console.warn(
                        `[Auth] Proactive refresh failed (attempt ${retries}/${MAX_RETRIES}), retrying in 10s`,
                    );
                    timer = setTimeout(doRefresh, 10_000);
                }
            }
        }

        function scheduleRefresh() {
            clearTimeout(timer);
            const ttl = api.getAccessTokenTtlMs();

            if (ttl === null) {
                // Token cookie not available yet (e.g., page loaded with
                // expired access token and newAccessToken effect hasn't run).
                // Wait 3s then try refreshing — the cookie may appear from the
                // newAccessToken effect, or doRefresh will create it.
                timer = setTimeout(() => {
                    if (unmounted) return;
                    const ttl2 = api.getAccessTokenTtlMs();
                    if (ttl2 !== null) {
                        scheduleRefresh(); // Cookie appeared, schedule normally
                    } else {
                        doRefresh(); // Still no cookie — try refreshing
                    }
                }, 3000);
                return;
            }

            // Refresh 60s before expiry, minimum 5s delay to avoid tight loops
            const delay = Math.max(5000, ttl - 60_000);
            console.log(
                `[Auth] Proactive refresh scheduled in ${Math.round(delay / 1000)}s`,
            );
            timer = setTimeout(doRefresh, delay);
        }

        scheduleRefresh();
        return () => {
            unmounted = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run once on mount; token cookie is read at runtime

    // Update access token cookie if server refreshed it
    useEffect(() => {
        if (newAccessToken && typeof document !== "undefined") {
            const isSecure = window.location.protocol === "https:";
            const secureFlag = isSecure ? "; Secure" : "";
            document.cookie = `auth_token=${newAccessToken}; path=/; max-age=${15 * 60}; SameSite=Lax${secureFlag}`;
        }
    }, [newAccessToken]);

    // Sync user from server to client store
    useEffect(() => {
        if (user) {
            setUser(user);
        }
    }, [user, setUser]);

    // Role-based access check on client
    useEffect(() => {
        if (!user) return;

        // Check which dashboard the user is trying to access
        for (const [dashPath, allowedRoles] of Object.entries(
            DASHBOARD_ROLES,
        )) {
            if (pathname.startsWith(dashPath)) {
                if (!allowedRoles.includes(user.role)) {
                    // Redirect to their own dashboard
                    const userDashboard = getDashboardForRole(user.role);
                    console.log(
                        `[Auth] Role mismatch: ${user.role} cannot access ${dashPath}`,
                    );
                    router.replace(userDashboard);
                    return;
                }
                break;
            }
        }
    }, [pathname, user, router]);

    // Scroll to top on page load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleComplete = useCallback(() => {
        setIsLoading(false);
        setAppReady(true);
    }, [setAppReady]);

    // Safety net: force show dashboard after 5s in case GSAP never calls onComplete
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
            setAppReady(true);
        }, 5000);
        return () => clearTimeout(timer);
    }, [setAppReady]);

    return (
        <>
            {isLoading && <Preloader onComplete={handleComplete} />}
            <div className={isLoading ? "invisible" : "visible"}>
                {children}
            </div>
        </>
    );
}
