"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Preloader } from "@/components/common/Preloader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {useUIStore} from "@/store/uiStore";

export function AppShell({children}) {
    const [isLoading, setIsLoading] = useState(true);
    const setAppReady = useUIStore((state) => state.setAppReady);
    const pathname = usePathname();

    // Check if current route is a dashboard route
    const isDashboard = pathname?.startsWith("/dashboard");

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
                {!isDashboard && <Navbar />}
                <main className={isDashboard ? "" : "pt-16"}>{children}</main>
                {!isDashboard && <Footer />}
            </div>
        </>
    );
}
