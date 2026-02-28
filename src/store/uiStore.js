import {create} from "zustand";
import {persist} from "zustand/middleware";

export const useUIStore = create(
    persist(
        (set) => ({
            theme: "light",
            lang: "bn", // 'en' or 'bn'
            sidebarOpen: false,
            isAppReady: false,

            toggleTheme: () =>
                set((state) => ({
                    theme: state.theme === "light" ? "dark" : "light",
                })),
            setTheme: (theme) => set({theme}),
            toggleLang: () =>
                set((state) => ({
                    lang: state.lang === "en" ? "bn" : "en",
                })),
            setLang: (lang) => set({lang}),
            toggleSidebar: () =>
                set((state) => ({sidebarOpen: !state.sidebarOpen})),
            setSidebarOpen: (open) => set({sidebarOpen: open}),
            setAppReady: (ready) => set({isAppReady: ready}),
        }),
        {
            name: "ui-storage",
            partialize: (state) => ({
                theme: state.theme,
                lang: state.lang,
                sidebarOpen: state.sidebarOpen,
            }),
        },
    ),
);
