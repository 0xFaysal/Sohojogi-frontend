"use client";

import {useState} from "react";
import {useShopStore} from "@/store/shopStore";

export function ShopSettingsTab({shop, getCategoryEmoji}) {
    const {
        updateProfile,
        fetchSettings,
        updateSettings,
        fetchHours,
        updateHours,
        fetchBankAccounts,
    } = useShopStore();

    const [prevShop, setPrevShop] = useState(null);

    const [profileForm, setProfileForm] = useState({});
    const [settingsForm, setSettingsForm] = useState({});
    const [saving, setSaving] = useState("");
    const [workingHours, setWorkingHours] = useState([]);
    const [bankAccounts, setBankAccounts] = useState([]);

    // Sync form state when shop prop changes
    if (shop && shop !== prevShop) {
        setPrevShop(shop);
        setProfileForm({
            shop_name: shop.shop_name || "",
            shop_email: shop.shop_email || "",
            shop_phone: shop.shop_phone || "",
        });
        setSettingsForm(shop.settings || {});
        setWorkingHours(shop.working_hours || []);
        setBankAccounts(shop.bank_accounts || []);
    }

    const handleSaveProfile = async () => {
        setSaving("profile");
        await updateProfile(profileForm);
        setSaving("");
    };

    const handleSaveSettings = async () => {
        setSaving("settings");
        await updateSettings(settingsForm);
        setSaving("");
    };

    const handleSaveHours = async () => {
        setSaving("hours");
        await updateHours(workingHours);
        setSaving("");
    };

    const handleToggleSetting = (key) => {
        setSettingsForm((prev) => ({...prev, [key]: !prev[key]}));
    };

    const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];

    if (!shop) {
        return (
            <div className='space-y-6'>
                {[...Array(3)].map((_, i) => (
                    <div
                        key={i}
                        className='bg-surface rounded-2xl p-6 border border-white/10 animate-pulse'
                    >
                        <div className='h-6 bg-surface-light rounded w-40 mb-6' />
                        <div className='space-y-4'>
                            <div className='h-10 bg-surface-light rounded w-full' />
                            <div className='h-10 bg-surface-light rounded w-full' />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            {/* Shop Profile */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>Shop Profile</h3>
                <div className='flex flex-col lg:flex-row gap-8'>
                    <div className='flex flex-col items-center'>
                        <div className='w-24 h-24 rounded-2xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl mb-4 overflow-hidden'>
                            {shop.shop_logo ? (
                                <img
                                    src={shop.shop_logo}
                                    alt={shop.shop_name}
                                    className='w-full h-full object-cover'
                                />
                            ) : (
                                getCategoryEmoji(shop.shop_type)
                            )}
                        </div>
                        <p className='text-text-secondary text-sm'>
                            {shop.shop_code}
                        </p>
                        <p className='text-xs text-text-secondary capitalize mt-1'>
                            {shop.shop_type}
                        </p>
                    </div>
                    <div className='flex-1 grid md:grid-cols-2 gap-4'>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Shop Name
                            </label>
                            <input
                                type='text'
                                value={profileForm.shop_name || ""}
                                onChange={(e) =>
                                    setProfileForm({
                                        ...profileForm,
                                        shop_name: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Owner
                            </label>
                            <input
                                type='text'
                                value={shop.owner?.full_name || ""}
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                readOnly
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Email
                            </label>
                            <input
                                type='email'
                                value={profileForm.shop_email || ""}
                                onChange={(e) =>
                                    setProfileForm({
                                        ...profileForm,
                                        shop_email: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        <div>
                            <label className='text-text-secondary text-sm block mb-2'>
                                Phone
                            </label>
                            <input
                                type='tel'
                                value={profileForm.shop_phone || ""}
                                onChange={(e) =>
                                    setProfileForm({
                                        ...profileForm,
                                        shop_phone: e.target.value,
                                    })
                                }
                                className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                            />
                        </div>
                        {shop.address && (
                            <div className='md:col-span-2'>
                                <label className='text-text-secondary text-sm block mb-2'>
                                    Address
                                </label>
                                <input
                                    type='text'
                                    value={`${shop.address.detailed_address || ""}, ${shop.address.thana || ""}, ${shop.address.district || ""}`}
                                    className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                                    readOnly
                                />
                            </div>
                        )}
                    </div>
                </div>
                <div className='flex justify-end mt-6 pt-6 border-t border-white/10'>
                    <button
                        onClick={handleSaveProfile}
                        disabled={saving === "profile"}
                        className='px-6 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {saving === "profile" ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            {/* Business Details */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>Business Details</h3>
                <div className='grid md:grid-cols-2 gap-4'>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Trade License
                        </label>
                        <input
                            type='text'
                            value={shop.trade_license_no || "Not provided"}
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                            readOnly
                        />
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            TIN Number
                        </label>
                        <input
                            type='text'
                            value={shop.tin_number || "Not provided"}
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                            readOnly
                        />
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Status
                        </label>
                        <input
                            type='text'
                            value={shop.status || "—"}
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl capitalize'
                            readOnly
                        />
                    </div>
                    <div>
                        <label className='text-text-secondary text-sm block mb-2'>
                            Rating
                        </label>
                        <input
                            type='text'
                            value={
                                shop.statistics
                                    ? `${shop.statistics.average_rating || 0}/5 (${shop.statistics.total_reviews || 0} reviews)`
                                    : "—"
                            }
                            className='w-full px-4 py-3 bg-surface-light border border-white/10 rounded-xl'
                            readOnly
                        />
                    </div>
                </div>
            </div>

            {/* Subscription */}
            {shop.subscription && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-6'>Subscription</h3>
                    <div className='flex items-center justify-between p-4 bg-linear-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20 mb-4'>
                        <div>
                            <p className='font-bold text-lg'>
                                {shop.subscription.plan_name || "Free"}
                            </p>
                            <p className='text-text-secondary text-sm'>
                                {shop.subscription.plan_code}
                            </p>
                        </div>
                        <div className='text-right'>
                            <p className='text-purple-400 font-bold'>
                                ৳
                                {parseFloat(
                                    shop.subscription.price_monthly || 0,
                                ).toLocaleString()}
                                /mo
                            </p>
                            <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${shop.subscription.status === "active" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}
                            >
                                {shop.subscription.status}
                            </span>
                        </div>
                    </div>
                    <div className='grid md:grid-cols-3 gap-4 text-sm'>
                        <div className='p-3 bg-surface-light rounded-xl'>
                            <p className='text-text-secondary'>Max Customers</p>
                            <p className='font-bold'>
                                {shop.subscription.max_customers || "Unlimited"}
                            </p>
                        </div>
                        <div className='p-3 bg-surface-light rounded-xl'>
                            <p className='text-text-secondary'>Max Products</p>
                            <p className='font-bold'>
                                {shop.subscription.max_products || "Unlimited"}
                            </p>
                        </div>
                        <div className='p-3 bg-surface-light rounded-xl'>
                            <p className='text-text-secondary'>Expires</p>
                            <p className='font-bold'>
                                {shop.subscription.end_date
                                    ? new Date(
                                          shop.subscription.end_date,
                                      ).toLocaleDateString()
                                    : "—"}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Credit Settings */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>
                    Credit & Due Settings
                </h3>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                        <div>
                            <p className='font-medium'>Auto Reminders</p>
                            <p className='text-text-secondary text-sm'>
                                Send automatic payment reminders
                            </p>
                        </div>
                        <label className='relative inline-flex items-center cursor-pointer'>
                            <input
                                type='checkbox'
                                className='sr-only peer'
                                checked={
                                    settingsForm.auto_reminder_enabled || false
                                }
                                onChange={() =>
                                    handleToggleSetting("auto_reminder_enabled")
                                }
                            />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                    </div>
                    <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                        <div>
                            <p className='font-medium'>Allow Partial Payment</p>
                            <p className='text-text-secondary text-sm'>
                                Let customers pay dues partially
                            </p>
                        </div>
                        <label className='relative inline-flex items-center cursor-pointer'>
                            <input
                                type='checkbox'
                                className='sr-only peer'
                                checked={
                                    settingsForm.allow_partial_payment || false
                                }
                                onChange={() =>
                                    handleToggleSetting("allow_partial_payment")
                                }
                            />
                            <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                        </label>
                    </div>
                    <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                        <div>
                            <p className='font-medium'>Default Due Period</p>
                            <p className='text-text-secondary text-sm'>
                                Number of days before due date
                            </p>
                        </div>
                        <select
                            value={settingsForm.default_due_days || 7}
                            onChange={(e) =>
                                setSettingsForm({
                                    ...settingsForm,
                                    default_due_days: parseInt(e.target.value),
                                })
                            }
                            className='px-4 py-2 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                        >
                            <option value={7}>7 days</option>
                            <option value={14}>14 days</option>
                            <option value={30}>30 days</option>
                            <option value={60}>60 days</option>
                        </select>
                    </div>
                    <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                        <div>
                            <p className='font-medium'>Reminder Days Before</p>
                            <p className='text-text-secondary text-sm'>
                                Days before due date to send reminder
                            </p>
                        </div>
                        <input
                            type='number'
                            value={settingsForm.reminder_days_before || 3}
                            onChange={(e) =>
                                setSettingsForm({
                                    ...settingsForm,
                                    reminder_days_before: parseInt(
                                        e.target.value,
                                    ),
                                })
                            }
                            className='w-20 px-3 py-2 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none text-center'
                            min={1}
                            max={30}
                        />
                    </div>
                    <div className='flex items-center justify-between p-4 bg-surface-light rounded-xl'>
                        <div>
                            <p className='font-medium'>Max Due Amount</p>
                            <p className='text-text-secondary text-sm'>
                                Maximum allowed due amount per customer
                            </p>
                        </div>
                        <input
                            type='number'
                            value={settingsForm.max_due_amount || ""}
                            onChange={(e) =>
                                setSettingsForm({
                                    ...settingsForm,
                                    max_due_amount: parseFloat(e.target.value),
                                })
                            }
                            className='w-32 px-3 py-2 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none text-right'
                            placeholder='৳'
                        />
                    </div>
                </div>
                <div className='flex justify-end mt-6 pt-6 border-t border-white/10'>
                    <button
                        onClick={handleSaveSettings}
                        disabled={saving === "settings"}
                        className='px-6 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                    >
                        {saving === "settings" ? "Saving..." : "Save Settings"}
                    </button>
                </div>
            </div>

            {/* Working Hours */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>Working Hours</h3>
                <div className='space-y-3'>
                    {workingHours.length > 0 ? (
                        workingHours.map((wh, i) => (
                            <div
                                key={i}
                                className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                            >
                                <div className='flex items-center gap-4'>
                                    <label className='relative inline-flex items-center cursor-pointer'>
                                        <input
                                            type='checkbox'
                                            className='sr-only peer'
                                            checked={wh.is_open}
                                            onChange={() => {
                                                const updated = [
                                                    ...workingHours,
                                                ];
                                                updated[i] = {
                                                    ...updated[i],
                                                    is_open:
                                                        !updated[i].is_open,
                                                };
                                                setWorkingHours(updated);
                                            }}
                                        />
                                        <div className="w-9 h-5 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                    <span className='font-medium w-24'>
                                        {dayNames[wh.day_of_week] ||
                                            `Day ${wh.day_of_week}`}
                                    </span>
                                </div>
                                {wh.is_open ? (
                                    <div className='flex items-center gap-2 text-sm'>
                                        <input
                                            type='time'
                                            value={wh.open_time || "09:00"}
                                            onChange={(e) => {
                                                const u = [...workingHours];
                                                u[i] = {
                                                    ...u[i],
                                                    open_time: e.target.value,
                                                };
                                                setWorkingHours(u);
                                            }}
                                            className='px-2 py-1 bg-surface border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none'
                                        />
                                        <span className='text-text-secondary'>
                                            to
                                        </span>
                                        <input
                                            type='time'
                                            value={wh.close_time || "18:00"}
                                            onChange={(e) => {
                                                const u = [...workingHours];
                                                u[i] = {
                                                    ...u[i],
                                                    close_time: e.target.value,
                                                };
                                                setWorkingHours(u);
                                            }}
                                            className='px-2 py-1 bg-surface border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none'
                                        />
                                    </div>
                                ) : (
                                    <span className='text-text-secondary text-sm'>
                                        Closed
                                    </span>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className='text-text-secondary text-sm text-center py-4'>
                            No working hours configured
                        </p>
                    )}
                </div>
                {workingHours.length > 0 && (
                    <div className='flex justify-end mt-6 pt-6 border-t border-white/10'>
                        <button
                            onClick={handleSaveHours}
                            disabled={saving === "hours"}
                            className='px-6 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50'
                        >
                            {saving === "hours" ? "Saving..." : "Save Hours"}
                        </button>
                    </div>
                )}
            </div>

            {/* Bank Accounts */}
            {bankAccounts.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-6'>
                        Bank Accounts
                    </h3>
                    <div className='space-y-3'>
                        {bankAccounts.map((account) => (
                            <div
                                key={account.id}
                                className='flex items-center justify-between p-4 bg-surface-light rounded-xl'
                            >
                                <div>
                                    <p className='font-medium'>
                                        {account.bank_name}{" "}
                                        {account.branch_name &&
                                            `— ${account.branch_name}`}
                                    </p>
                                    <p className='text-text-secondary text-sm'>
                                        {account.account_holder_name} •{" "}
                                        {account.account_number_masked}
                                    </p>
                                    <p className='text-text-secondary text-xs capitalize'>
                                        {account.account_type}
                                    </p>
                                </div>
                                <div className='flex items-center gap-2'>
                                    {account.is_primary && (
                                        <span className='px-2 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400'>
                                            Primary
                                        </span>
                                    )}
                                    {account.is_verified && (
                                        <span className='px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400'>
                                            Verified
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Notifications */}
            <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                <h3 className='font-semibold text-lg mb-6'>
                    Notification Preferences
                </h3>
                <div className='space-y-4'>
                    {[
                        {
                            key: "notification_email",
                            label: "Email Notifications",
                            desc: "Receive notifications via email",
                        },
                        {
                            key: "notification_sms",
                            label: "SMS Notifications",
                            desc: "Receive notifications via SMS",
                        },
                        {
                            key: "notification_push",
                            label: "Push Notifications",
                            desc: "Receive push notifications",
                        },
                    ].map((item) => (
                        <div
                            key={item.key}
                            className='flex items-center justify-between p-4 bg-surface-light rounded-xl'
                        >
                            <div>
                                <p className='font-medium'>{item.label}</p>
                                <p className='text-text-secondary text-sm'>
                                    {item.desc}
                                </p>
                            </div>
                            <label className='relative inline-flex items-center cursor-pointer'>
                                <input
                                    type='checkbox'
                                    className='sr-only peer'
                                    checked={settingsForm[item.key] || false}
                                    onChange={() =>
                                        handleToggleSetting(item.key)
                                    }
                                />
                                <div className="w-11 h-6 bg-surface-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
