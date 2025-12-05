"use client";

import { useUIStore } from "@/store/uiStore";
import { translations } from "@/lib/translations";

export function useLang() {
    const lang = useUIStore((state) => state.lang);
    const toggleLang = useUIStore((state) => state.toggleLang);
    const setLang = useUIStore((state) => state.setLang);

    // Get translation by key path (e.g., "hero.title")
    const t = (key) => {
        const keys = key.split(".");
        let value = translations[lang];

        for (const k of keys) {
            if (value && value[k] !== undefined) {
                value = value[k];
            } else {
                return key; // Return key if translation not found
            }
        }

        return value;
    };

    return { lang, toggleLang, setLang, t };
}
