import {NextResponse} from "next/server";

/**
 * SECURITY NOTE:
 * This proxy only does QUICK checks (token existence, role cookies).
 * REAL validation happens in:
 * 1. Dashboard layout.jsx - validates token with backend API
 * 2. API routes - validate token before processing requests
 *
 * The proxy cannot make async API calls reliably, so it acts as a
 * first-line filter to redirect obvious unauthorized requests quickly.
 */

// Protected routes that require authentication
const protectedRoutes = ["/dashboard"];

// Role-based route access control
const roleRoutes = {
    admin: ["/dashboard/admin"],
    bank: ["/dashboard/bank"],
    shop: ["/dashboard/shop"],
    user: ["/dashboard/user"],
};

// Routes that should redirect to dashboard if already authenticated
const authRoutes = [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/verify-otp",
];

// Block middleware bypass attempts (CVE-2025-29927)
const BLOCKED_HEADERS = ["x-middleware-subrequest"];

export default function proxy(request) {
    const {pathname} = request.nextUrl;

    // SECURITY: Block middleware bypass attempts
    for (const header of BLOCKED_HEADERS) {
        if (request.headers.has(header)) {
            console.log(
                `[Proxy] BLOCKED: Attempted bypass via ${header} header`,
            );
            return new NextResponse("Forbidden", {status: 403});
        }
    }

    // Get auth token from cookies
    const token = request.cookies.get("auth_token")?.value;
    const refreshToken = request.cookies.get("refresh_token")?.value;
    const userRole = request.cookies.get("user_role")?.value;

    // Debug log - only in development
    if (process.env.NODE_ENV === "development") {
        console.log(
            `[Proxy] Path: ${pathname}, Token: ${token ? "Present" : "Missing"}, Refresh: ${refreshToken ? "Present" : "Missing"}, Role: ${userRole || "none"}`,
        );
    }

    // Check if route is protected
    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route),
    );

    // Check if route is auth route
    const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

    // Redirect to login if accessing protected route without any token
    // If refresh_token exists, allow through — the server layout will handle token refresh
    if (isProtectedRoute && !token && !refreshToken) {
        console.log(
            "[Proxy] Redirecting to login - no token or refresh token found",
        );
        const loginUrl = new URL("/auth/login", request.url);
        loginUrl.searchParams.set("role", pathname.split("/")[2] || "user");
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // SECURITY: Role-based access control for dashboard routes
    if (isProtectedRoute && (token || refreshToken) && userRole) {
        const userDashboardBase = `/dashboard/${userRole}`;

        // Check if user is trying to access a dashboard they don't have permission for
        for (const [role, routes] of Object.entries(roleRoutes)) {
            if (role !== userRole) {
                for (const route of routes) {
                    if (pathname.startsWith(route)) {
                        console.log(
                            `[Proxy] BLOCKED: ${userRole} tried to access ${role} dashboard`,
                        );
                        // Redirect to their own dashboard
                        return NextResponse.redirect(
                            new URL(userDashboardBase, request.url),
                        );
                    }
                }
            }
        }
    }

    // Redirect to dashboard if accessing auth routes with valid token
    if (isAuthRoute && token) {
        // Don't redirect back to dashboard if explicitly sent here with an error
        // (e.g., session_expired from dashboard layout token validation).
        // This prevents infinite redirect loops: dashboard→login→dashboard→…
        const hasError = request.nextUrl.searchParams.has("error");
        if (hasError) {
            // Clear stale cookies and let user through to login page
            const response = NextResponse.next();
            response.cookies.delete("auth_token");
            response.cookies.delete("refresh_token");
            response.cookies.delete("user_role");
            response.headers.set("x-pathname", pathname);
            return response;
        }

        const dashboardUrl = `/dashboard/${userRole || "user"}`;
        if (process.env.NODE_ENV === "development") {
            console.log(`[Proxy] Redirecting to ${dashboardUrl}`);
        }
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
    }

    // Allow request to proceed - add pathname header for server-side role check
    const response = NextResponse.next();
    response.headers.set("x-pathname", pathname);
    return response;
}

export const config = {
    matcher: [
        // Match dashboard routes explicitly
        "/dashboard/:path*",
        // Match auth routes explicitly
        "/auth/:path*",
    ],
};
