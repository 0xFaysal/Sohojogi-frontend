"use client";

/**
 * LocationPermissionBanner
 *
 * Displays a non-blocking banner inside auth forms when GPS is unavailable.
 * - While loading: subtle "Detecting your location…" indicator
 * - PERMISSION_DENIED: red warning asking user to allow GPS
 * - NOT_SUPPORTED: red warning that the browser doesn't support GPS
 * - TIMEOUT / UNAVAILABLE: yellow warning with retry button
 *
 * Pass the values returned by useGeoLocation():
 *   <LocationPermissionBanner
 *       error={error}
 *       isLoading={isLoading}
 *       onRetry={requestLocation}
 *   />
 */

export default function LocationPermissionBanner({error, isLoading, onRetry}) {
    if (!error && !isLoading) return null; // GPS acquired – nothing to show

    if (isLoading) {
        return (
            <div className='flex items-center gap-2 text-sm text-text-secondary bg-bg-secondary rounded-lg px-4 py-2 mb-4 border border-border'>
                <svg
                    className='w-4 h-4 animate-spin shrink-0'
                    fill='none'
                    viewBox='0 0 24 24'
                >
                    <circle
                        className='opacity-25'
                        cx='12'
                        cy='12'
                        r='10'
                        stroke='currentColor'
                        strokeWidth='4'
                    />
                    <path
                        className='opacity-75'
                        fill='currentColor'
                        d='M4 12a8 8 0 018-8v8H4z'
                    />
                </svg>
                <span>Detecting your location…</span>
            </div>
        );
    }

    const isDenied = error === "PERMISSION_DENIED" || error === "NOT_SUPPORTED";
    const canRetry = error === "TIMEOUT" || error === "UNAVAILABLE";

    const messages = {
        PERMISSION_DENIED:
            "Location access is required. Please allow GPS in your browser settings and refresh the page.",
        NOT_SUPPORTED:
            "Your browser does not support GPS. Please use a modern browser to access this service.",
        TIMEOUT:
            "Could not detect your location. Please check your GPS signal.",
        UNAVAILABLE:
            "Location unavailable. Please ensure GPS is enabled on your device.",
    };

    return (
        <div
            className={`flex items-start gap-3 text-sm rounded-lg px-4 py-3 mb-4 border ${
                isDenied
                    ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300"
                    : "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300"
            }`}
        >
            <svg
                className='w-5 h-5 shrink-0 mt-0.5'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
            >
                <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z'
                />
            </svg>
            <div className='flex-1'>
                <p className='font-medium'>Location Required</p>
                <p className='mt-0.5 opacity-90'>
                    {messages[error] ?? "Location unavailable."}
                </p>
                {canRetry && onRetry && (
                    <button
                        type='button'
                        onClick={onRetry}
                        className='mt-2 underline font-medium hover:opacity-80 transition-opacity'
                    >
                        Try again
                    </button>
                )}
            </div>
        </div>
    );
}
