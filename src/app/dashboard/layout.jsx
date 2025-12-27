"use client";

import { useState, useEffect } from "react";
import { Preloader } from "@/components/common/Preloader";
import { useUIStore } from "@/store/uiStore";

export default function DashboardLayout({ children }) {
    const [isLoading, setIsLoading] = useState(true);
    const setAppReady = useUIStore((state) => state.setAppReady);

    // Always scroll to top on page load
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
