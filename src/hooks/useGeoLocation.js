"use client";

import {useState, useEffect, useCallback} from "react";

/**
 * useGeoLocation – request and cache the user's GPS position
 *
 * Returns:
 *   location      – { latitude, longitude, accuracy } or null
 *   error         – null | "NOT_SUPPORTED" | "PERMISSION_DENIED" | "TIMEOUT" | "UNAVAILABLE"
 *   isLoading     – true while waiting for the first position
 *   requestLocation – call this to re-request (e.g. after user denies and later enables)
 */
export function useGeoLocation() {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const requestLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setError("NOT_SUPPORTED");
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy ?? null,
                });
                setError(null);
                setIsLoading(false);
            },
            (err) => {
                switch (err.code) {
                    case err.PERMISSION_DENIED:
                        setError("PERMISSION_DENIED");
                        break;
                    case err.POSITION_UNAVAILABLE:
                        setError("UNAVAILABLE");
                        break;
                    case err.TIMEOUT:
                        setError("TIMEOUT");
                        break;
                    default:
                        setError("UNAVAILABLE");
                }
                setIsLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000, // Accept cached position up to 1 min old
            },
        );
    }, []);

    useEffect(() => {
        requestLocation();
    }, [requestLocation]);

    return {location, error, isLoading, requestLocation};
}
