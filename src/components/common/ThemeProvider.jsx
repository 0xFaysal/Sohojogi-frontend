"use client";

import { useEffect } from "react";
import { useUIStore } from "@/store/uiStore";

export function ThemeProvider({ children }) {
    const theme = useUIStore((state) => state.theme);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === "dark") {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
    }, [theme]);

    return children;
}
