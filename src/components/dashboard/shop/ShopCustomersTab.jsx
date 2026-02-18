"use client";

import {useState, useCallback} from "react";
import {SearchIcon, PhoneIcon, ChatIcon} from "@/components/dashboard/shared";
import {useShopStore} from "@/store/shopStore";

export function ShopCustomersTab({
    customers,
    total,
    loading,
    searchQuery,
    setSearchQuery,
    handleMessageCustomer,
    getTrustColor,
}) {
    const {fetchCustomers, searchCustomers, customersTotal} = useShopStore();
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState("all"); // all, with_dues, blocked

    const customerList = customers || [];
    const totalCount = total || customersTotal || 0;
    const totalPages = Math.ceil(totalCount / 20) || 1;

    const handleSearch = useCallback(
        async (q) => {
            setSearchQuery(q);
            if (q.trim()) {
                await searchCustomers(q);
            } else {
                await fetchCustomers({page: 1});
            }
            setPage(1);
        },
        [searchCustomers, fetchCustomers, setSearchQuery],
    );

    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchCustomers({
            page: newPage,
            ...(filter === "with_dues" ? {has_dues: true} : {}),
            ...(filter === "blocked" ? {is_blocked: true} : {}),
        });
    };

    const handleFilterChange = (f) => {
        setFilter(f);
        setPage(1);
        fetchCustomers({
            page: 1,
            ...(f === "with_dues" ? {has_dues: true} : {}),
            ...(f === "blocked" ? {is_blocked: true} : {}),
        });
    };

    return (
        <div className='space-y-6'>
            {/* Search & Filter */}
            <div className='flex flex-col lg:flex-row gap-4'>
                <div className='flex-1 relative'>
                    <input
                        type='text'
                        placeholder='Search customers by name, phone...'
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-purple-500 focus:outline-none'
                    />
                    <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                        <SearchIcon />
                    </div>
                </div>
                <div className='flex gap-2'>
                    {[
                        {id: "all", label: "All"},
                        {id: "with_dues", label: "With Dues"},
                        {id: "blocked", label: "Blocked"},
                    ].map((f) => (
                        <button
                            key={f.id}
                            onClick={() => handleFilterChange(f.id)}
                            className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                                filter === f.id
                                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className='text-text-secondary text-sm'>
                Showing {customerList.length} of {totalCount} customers
            </div>

            {/* Loading */}
            {loading && customerList.length === 0 && (
                <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className='bg-surface rounded-2xl p-5 border border-white/10 animate-pulse'
                        >
                            <div className='flex items-center gap-3 mb-4'>
                                <div className='w-12 h-12 rounded-full bg-surface-light' />
                                <div className='flex-1'>
                                    <div className='h-4 bg-surface-light rounded w-24 mb-2' />
                                    <div className='h-3 bg-surface-light rounded w-32' />
                                </div>
                            </div>
                            <div className='space-y-2'>
                                <div className='h-3 bg-surface-light rounded w-full' />
                                <div className='h-3 bg-surface-light rounded w-3/4' />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Customers Grid */}
            {customerList.length > 0 && (
                <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {customerList.map((customer) => {
                        const name =
                            customer.full_name ||
                            customer.username ||
                            "Unknown";
                        const balance =
                            parseFloat(customer.current_due_balance) || 0;
                        const creditScore = customer.credit_score || 0;
                        const creditLimit =
                            parseFloat(
                                customer.custom_credit_limit ||
                                    customer.platform_credit_limit,
                            ) || 0;
                        const overdueCount = customer.overdue_count || 0;

                        return (
                            <div
                                key={customer.id}
                                className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'
                            >
                                <div className='flex items-start justify-between mb-4'>
                                    <div className='flex items-center gap-3'>
                                        <div className='w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg overflow-hidden'>
                                            {customer.profile_photo ? (
                                                <img
                                                    src={customer.profile_photo}
                                                    alt={name}
                                                    className='w-full h-full object-cover'
                                                />
                                            ) : (
                                                name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div>
                                            <p className='font-semibold'>
                                                {name}
                                            </p>
                                            <p className='text-text-secondary text-sm flex items-center gap-1'>
                                                <PhoneIcon />
                                                {customer.phone || "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className='text-right'>
                                        <span
                                            className={`text-sm font-medium ${getTrustColor(creditScore)}`}
                                        >
                                            {creditScore > 0
                                                ? creditScore
                                                : "—"}
                                        </span>
                                        {customer.credit_tier && (
                                            <p className='text-xs text-text-secondary'>
                                                {customer.credit_tier}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className='space-y-3'>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Credit Limit
                                        </span>
                                        <span className='font-medium'>
                                            ৳{creditLimit.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Current Due
                                        </span>
                                        <span
                                            className={`font-medium ${balance > 0 ? "text-yellow-400" : "text-green-400"}`}
                                        >
                                            ৳{balance.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className='flex justify-between text-sm'>
                                        <span className='text-text-secondary'>
                                            Transactions
                                        </span>
                                        <span>
                                            {customer.transaction_count || 0}
                                        </span>
                                    </div>
                                    {overdueCount > 0 && (
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Overdue
                                            </span>
                                            <span className='text-red-400 font-medium'>
                                                {overdueCount} (৳
                                                {parseFloat(
                                                    customer.overdue_amount ||
                                                        0,
                                                ).toLocaleString()}
                                                )
                                            </span>
                                        </div>
                                    )}
                                    {customer.last_transaction_date && (
                                        <div className='flex justify-between text-sm'>
                                            <span className='text-text-secondary'>
                                                Last Activity
                                            </span>
                                            <span className='text-text-secondary'>
                                                {new Date(
                                                    customer.last_transaction_date,
                                                ).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {customer.is_blocked && (
                                    <div className='mt-3 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs'>
                                        Blocked
                                        {customer.blocked_reason
                                            ? `: ${customer.blocked_reason}`
                                            : ""}
                                    </div>
                                )}

                                <div className='flex gap-2 mt-4 pt-4 border-t border-white/10'>
                                    <button className='flex-1 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-colors'>
                                        New Baki
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleMessageCustomer(customer)
                                        }
                                        className='flex items-center justify-center gap-1 py-2 px-3 bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/30 transition-colors'
                                    >
                                        <ChatIcon />
                                        <span className='hidden sm:inline'>
                                            Message
                                        </span>
                                    </button>
                                    <button className='flex-1 py-2 bg-surface-light text-text-secondary rounded-xl text-sm font-medium hover:bg-white/10 transition-colors'>
                                        Details
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Empty state */}
            {!loading && customerList.length === 0 && (
                <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                    <p className='text-4xl mb-3'>👥</p>
                    <p className='text-text-secondary'>No customers found</p>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className='flex justify-center gap-2'>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-text-secondary text-sm'>
                        Page {page} of {totalPages}
                    </span>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
