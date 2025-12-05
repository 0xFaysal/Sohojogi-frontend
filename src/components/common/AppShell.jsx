"use client";

import { useState, useEffect } from "react";
import { Preloader } from "@/components/common/Preloader";
import { Navbar } from "@/components/layout/Navbar";
import {SmoothScroll} from "@/components/common/SmoothScroll";
import {useUIStore} from "@/store/uiStore";

export function AppShell({children}) {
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
                <Navbar />
                <SmoothScroll>
                    <main className='pt-16'>{children}</main>
                </SmoothScroll>
            </div>
        </>
    );
}
