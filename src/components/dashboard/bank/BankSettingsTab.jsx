"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";

export function BankSettingsTab({ agent }) {
    const [theme, setTheme] = useState("dark");
    const [language, setLanguage] = useState("en");
    const [notifications, setNotifications] = useState({
        newApplications: true,
        documentUpdates: true,
        paymentAlerts: true,
        systemUpdates: false
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        // Load saved preferences
        const savedTheme = localStorage.getItem("bank_theme") || "dark";
        const savedLanguage = localStorage.getItem("bank_language") || "en";
        setTheme(savedTheme);
        setLanguage(savedLanguage);
    }, []);

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem("bank_theme", newTheme);
        // Apply theme to document
        document.documentElement.setAttribute("data-theme", newTheme);
    };

    const handleLanguageChange = (newLang) => {
        setLanguage(newLang);
        localStorage.setItem("bank_language", newLang);
    };

    const handleNotificationToggle = (key) => {
        setNotifications(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const savePreferences = async () => {
        try {
            setSaving(true);
            // Save preferences to backend if needed
            // await api.put("/bank/preferences", { theme, language, notifications });
            alert("Preferences saved successfully!");
        } catch (err) {
            console.error("Error saving preferences:", err);
            alert("Failed to save preferences");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl">
            {/* Profile Section (Read Only) */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Agent Information</h3>
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl mb-6">
                    <p className="text-sm text-blue-400">
                        Profile information is managed by your bank administrator. Contact your admin to update any details.
                    </p>
                </div>
                <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl">
                        🏦
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg">{agent?.name || "Bank Agent"}</h4>
                        <p className="text-text-secondary">{agent?.designation || "Loan Officer"}</p>
                        <p className="text-text-secondary text-sm">{agent?.email}</p>
                    </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Bank</label>
                        <div className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl text-text-secondary">
                            {agent?.bankName || "N/A"}
                        </div>
                    </div>
                    <div>
                        <label className="text-text-secondary text-sm block mb-2">Branch</label>
                        <div className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl text-text-secondary">
                            {agent?.branch || "N/A"}
                        </div>
                    </div>
                </div>
            </div>

            {/* Theme Settings */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Theme Preferences</h3>
                <div className="grid grid-cols-3 gap-4">
                    <button
                        onClick={() => handleThemeChange("light")}
                        className={`p-4 rounded-xl border-2 transition-all ${
                            theme === "light"
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-white/10 hover:border-white/30"
                        }`}
                    >
                        <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                            ☀️
                        </div>
                        <p className="font-medium">Light</p>
                        <p className="text-text-secondary text-xs">Bright interface</p>
                    </button>
                    <button
                        onClick={() => handleThemeChange("dark")}
                        className={`p-4 rounded-xl border-2 transition-all ${
                            theme === "dark"
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-white/10 hover:border-white/30"
                        }`}
                    >
                        <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gray-900 border border-gray-700 flex items-center justify-center">
                            🌙
                        </div>
                        <p className="font-medium">Dark</p>
                        <p className="text-text-secondary text-xs">Easy on eyes</p>
                    </button>
                    <button
                        onClick={() => handleThemeChange("system")}
                        className={`p-4 rounded-xl border-2 transition-all ${
                            theme === "system"
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-white/10 hover:border-white/30"
                        }`}
                    >
                        <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gradient-to-br from-white to-gray-900 flex items-center justify-center">
                            💻
                        </div>
                        <p className="font-medium">System</p>
                        <p className="text-text-secondary text-xs">Auto detect</p>
                    </button>
                </div>
            </div>

            {/* Language Settings */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Language</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => handleLanguageChange("en")}
                        className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                            language === "en"
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-white/10 hover:border-white/30"
                        }`}
                    >
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-2xl">
                            🇺🇸
                        </div>
                        <div className="text-left">
                            <p className="font-medium">English</p>
                            <p className="text-text-secondary text-xs">United States</p>
                        </div>
                    </button>
                    <button
                        onClick={() => handleLanguageChange("bn")}
                        className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                            language === "bn"
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-white/10 hover:border-white/30"
                        }`}
                    >
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-2xl">
                            🇧🇩
                        </div>
                        <div className="text-left">
                            <p className="font-medium">বাংলা</p>
                            <p className="text-text-secondary text-xs">Bangladesh</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Notification Preferences */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold text-lg mb-6">Notification Preferences</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">New Applications</p>
                            <p className="text-text-secondary text-sm">Get notified of new loan applications</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={notifications.newApplications}
                                onChange={() => handleNotificationToggle("newApplications")}
                            />
                            <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Document Updates</p>
                            <p className="text-text-secondary text-sm">Alerts when applicants upload documents</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={notifications.documentUpdates}
                                onChange={() => handleNotificationToggle("documentUpdates")}
                            />
                            <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">Payment Alerts</p>
                            <p className="text-text-secondary text-sm">Notifications about loan repayments</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={notifications.paymentAlerts}
                                onChange={() => handleNotificationToggle("paymentAlerts")}
                            />
                            <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
                        <div>
                            <p className="font-medium">System Updates</p>
                            <p className="text-text-secondary text-sm">Platform updates and announcements</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={notifications.systemUpdates}
                                onChange={() => handleNotificationToggle("systemUpdates")}
                            />
                            <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
                <button
                    onClick={savePreferences}
                    disabled={saving}
                    className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Preferences"}
                </button>
            </div>
        </div>
    );
}
