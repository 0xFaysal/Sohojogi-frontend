"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useAuthStore} from "@/store/authStore";
import {LogoutIcon, XIcon} from "./Icons";

/**
 * Shared Logout Confirmation Modal
 *
 * Usage:
 *   <LogoutModal open={showLogout} onClose={() => setShowLogout(false)} userType="user" />
 *
 * @param {boolean}  open      - Whether the modal is visible
 * @param {Function} onClose   - Callback to close the modal
 * @param {string}   userType  - One of "user", "admin", "shop", "bank"
 */

const LABELS = {
    user: "User",
    admin: "Admin",
    shop: "Shop",
    bank: "Bank",
};

export function LogoutModal({open, onClose, userType = "user"}) {
    const router = useRouter();
    const logout = useAuthStore((state) => state.logout);
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        setLoading(true);

        // authStore.logout() handles everything:
        // 1. Calls the correct backend logout endpoint for the user's role
        // 2. Clears auth_token, refresh_token, user_role cookies
        // 3. Calls api.clearRefreshToken() (in-memory cleanup)
        // 4. Clears localStorage session_id
        // 5. Resets Zustand state: user=null, isAuthenticated=false
        await logout();

        setLoading(false);
        onClose();

        // Navigate to home and force a full client-side re-render so the
        // navbar re-reads the now-cleared Zustand store immediately.
        router.push("/");
        router.refresh();
    };

    if (!open) return null;

    const label = LABELS[userType] || "User";

    return (
        <div className='fixed inset-0 z-[200] flex items-center justify-center p-4'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />

            {/* Modal */}
            <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden'>
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-white/10'>
                    <h2 className='text-lg font-bold flex items-center gap-2'>
                        <span className='text-red-400'>
                            <LogoutIcon />
                        </span>
                        Confirm Logout
                    </h2>
                    <button
                        onClick={onClose}
                        className='p-1.5 hover:bg-white/10 rounded-lg transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {/* Body */}
                <div className='p-5'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Are you sure you want to log out?
                    </p>
                    <p className='text-text-secondary text-xs'>
                        You will be signed out of your {label} account and
                        redirected to the home page.
                    </p>
                </div>

                {/* Actions */}
                <div className='flex gap-3 p-5 pt-0'>
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className='flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors disabled:opacity-50'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleLogout}
                        disabled={loading}
                        className='flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
                    >
                        {loading ? (
                            <>
                                <span className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                Logging out…
                            </>
                        ) : (
                            "Logout"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}


    if (!open) return null;

    const label = LABELS[userType] || "User";

    return (
        <div className='fixed inset-0 z-[200] flex items-center justify-center p-4'>
            {/* Backdrop */}
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />

            {/* Modal */}
            <div className='relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden'>
                {/* Header */}
                <div className='flex items-center justify-between p-5 border-b border-white/10'>
                    <h2 className='text-lg font-bold flex items-center gap-2'>
                        <span className='text-red-400'>
                            <LogoutIcon />
                        </span>
                        Confirm Logout
                    </h2>
                    <button
                        onClick={onClose}
                        className='p-1.5 hover:bg-white/10 rounded-lg transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>

                {/* Body */}
                <div className='p-5'>
                    <p className='text-text-secondary text-sm mb-1'>
                        Are you sure you want to log out?
                    </p>
                    <p className='text-text-secondary text-xs'>
                        You will be signed out of your {label} account and
                        redirected to the home page.
                    </p>

                    {error && (
                        <p className='mt-3 text-xs text-red-400'>{error}</p>
                    )}
                </div>

                {/* Actions */}
                <div className='flex gap-3 p-5 pt-0'>
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className='flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors disabled:opacity-50'
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleLogout}
                        disabled={loading}
                        className='flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
                    >
                        {loading ? (
                            <>
                                <span className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                                Logging out…
                            </>
                        ) : (
                            "Logout"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
