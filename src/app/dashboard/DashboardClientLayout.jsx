"use client";

import {useState, useEffect} from "react";
import {usePathname, useRouter} from "next/navigation";
import {Preloader} from "@/components/common/Preloader";
import {useUIStore} from "@/store/uiStore";
import {useAuthStore} from "@/store/authStore";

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
    const pathname = usePathname();
    const router = useRouter();

    // Update access token cookie if server refreshed it
    useEffect(() => {
        if (newAccessToken && typeof document !== "undefined") {
            const isSecure = window.location.protocol === "https:";
            const secureFlag = isSecure ? "; Secure" : "";
            document.cookie = `auth_token=${newAccessToken}; path=/; max-age=${15 * 60}; SameSite=Strict${secureFlag}`;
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

    const handleComplete = () => {
        setIsLoading(false);
        setAppReady(true);
    };

    return (
        <>
            {isLoading && <Preloader onComplete={handleComplete} />}
            <div className={isLoading ? "invisible" : "visible"}>
                {children}
            </div>
        </>
    );
}
