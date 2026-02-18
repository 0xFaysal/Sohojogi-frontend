// Translations index - merges all section files
import nav from "./nav";
import hero from "./hero";
import common from "./common";
import about from "./about";
import contact from "./contact";
import error from "./error";
import features from "./features";
import auth from "./auth";

// Deep merge all section translations
const sections = [nav, hero, common, about, contact, error, features, auth];

function deepMerge(target, source) {
    for (const key of Object.keys(source)) {
        if (
            source[key] &&
            typeof source[key] === "object" &&
            !Array.isArray(source[key])
        ) {
            target[key] = target[key] || {};
            deepMerge(target[key], source[key]);
        } else {
            target[key] = source[key];
        }
    }
    return target;
}

export const translations = sections.reduce(
    (acc, section) => deepMerge(acc, section),
    {en: {}, bn: {}},
);

/**
 * Get a translation value by key path
 * @param {string} lang - Language code ('en' or 'bn')
 * @param {string} key - Dot-notation key path (e.g., 'nav.home')
 * @returns {string} The translated string or the key if not found
 */
export function getTranslation(lang, key) {
    const keys = key.split(".");
    let value = translations[lang];
    for (const k of keys) {
        if (value && typeof value === "object") {
            value = value[k];
        } else {
            return key;
        }
    }
    return value || key;
}
