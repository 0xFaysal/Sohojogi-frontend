import {cookies, headers} from "next/headers";
import {redirect} from "next/navigation";
import {validateToken, getDashboardForRole, DASHBOARD_ROLES} from "@/lib/auth";
import DashboardClientLayout from "./DashboardClientLayout";

export default async function DashboardLayout({children}) {
    // Get tokens from cookies (server-side)
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    const refreshToken = cookieStore.get("refresh_token")?.value;
    const role = cookieStore.get("user_role")?.value || "user";

    // No token = redirect to login
    if (!token && !refreshToken) {
        redirect("/auth/login");
    }

    // Validate token with backend (uses role-specific endpoint)
    const {valid, user, error, newAccessToken} = await validateToken(
        token,
        refreshToken,
        role,
    );

    if (!valid || !user) {
        // Invalid token - redirect to login (proxy will clear cookies)
        console.log("[Dashboard] Invalid token:", error);
        redirect("/auth/login?error=session_expired");
    }

    // Update access token cookie if refreshed — done client-side
    // (cookies().set() is not allowed in Server Components in Next.js 16+)

    // SERVER-SIDE ROLE CHECK - prevents flash of unauthorized content
    const headersList = await headers();
    const pathname =
        headersList.get("x-pathname") || headersList.get("x-invoke-path") || "";

    // Check role-based access on server
    for (const [dashPath, allowedRoles] of Object.entries(DASHBOARD_ROLES)) {
        if (pathname.startsWith(dashPath)) {
            if (!allowedRoles.includes(user.role)) {
                // Redirect to their correct dashboard
                const correctDashboard = getDashboardForRole(user.role);
                console.log(
                    `[Dashboard] Role mismatch: ${user.role} cannot access ${dashPath}, redirecting to ${correctDashboard}`,
                );
                redirect(correctDashboard);
            }
            break;
        }
    }

    return (
        <DashboardClientLayout
            user={user}
            newAccessToken={
                newAccessToken && newAccessToken !== token
                    ? newAccessToken
                    : null
            }
        >
            {children}
        </DashboardClientLayout>
    );
}
