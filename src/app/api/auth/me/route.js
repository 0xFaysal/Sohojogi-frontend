import {cookies} from "next/headers";
import {NextResponse} from "next/server";
import {validateToken} from "@/lib/auth";

/**
 * GET /api/auth/me
 * Returns the current authenticated user
 * Validates token with backend
 */
export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("auth_token")?.value;

        if (!token) {
            return NextResponse.json(
                {authenticated: false, user: null, error: "No token"},
                {status: 401},
            );
        }

        const {valid, user, error} = await validateToken(token);

        if (!valid) {
            // Clear invalid cookies
            const response = NextResponse.json(
                {authenticated: false, user: null, error},
                {status: 401},
            );
            response.cookies.delete("auth_token");
            response.cookies.delete("user_role");
            return response;
        }

        return NextResponse.json({
            authenticated: true,
            user,
            error: null,
        });
    } catch (error) {
        console.error("[API] Auth check error:", error);
        return NextResponse.json(
            {authenticated: false, user: null, error: "Server error"},
            {status: 500},
        );
    }
}
