import {NextResponse} from "next/server";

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
    console.log("Proxy middleware invoked for path:", pathname);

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
    const userRole = request.cookies.get("user_role")?.value;

    // Debug log (remove in production)
    console.log(
        `[Proxy] Path: ${pathname}, Token: ${token ? "Present" : "Missing"}, Role: ${userRole || "none"}`,
    );

    // Check if route is protected
    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route),
    );

    // Check if route is auth route
    const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

    // Redirect to login if accessing protected route without token
    if (isProtectedRoute && !token) {
        console.log("[Proxy] Redirecting to login - no token found");
        const loginUrl = new URL("/auth/login", request.url);
        loginUrl.searchParams.set("role", pathname.split("/")[2] || "user");
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // SECURITY: Role-based access control for dashboard routes
    if (isProtectedRoute && token && userRole) {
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
        const dashboardUrl = `/dashboard/${userRole || "user"}`;
        console.log(`[Proxy] Redirecting to ${dashboardUrl}`);
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
    }

    // Allow request to proceed
    return NextResponse.next();
}

export const config = {
    matcher: [
        // Match dashboard routes explicitly
        "/dashboard/:path*",
        // Match auth routes explicitly
        "/auth/:path*",
    ],
};
