"use client";

import {useState, useEffect} from "react";
import {useShopStore} from "@/store/shopStore";

export function ShopTransactionsTab({getStatusColor}) {
    const {fetchSales} = useShopStore();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            const result = await fetchSales({
                page: 1,
                limit: 20,
                ...(statusFilter !== "all"
                    ? {sale_status: statusFilter.toUpperCase()}
                    : {}),
                ...(paymentFilter !== "all"
                    ? {payment_status: paymentFilter.toUpperCase()}
                    : {}),
            });
            if (!cancelled && result) {
                setSales(result.sales || []);
                setTotal(
                    result.pagination?.total_items ||
                        result.pagination?.total ||
                        0,
                );
                setPage(1);
                setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [statusFilter, paymentFilter, fetchSales]);

    const handlePageChange = async (newPage) => {
        setPage(newPage);
        setLoading(true);
        const result = await fetchSales({
            page: newPage,
            limit: 20,
            ...(statusFilter !== "all"
                ? {sale_status: statusFilter.toUpperCase()}
                : {}),
            ...(paymentFilter !== "all"
                ? {payment_status: paymentFilter.toUpperCase()}
                : {}),
        });
        if (result) {
            setSales(result.sales || []);
            setTotal(
                result.pagination?.total_items || result.pagination?.total || 0,
            );
        }
        setLoading(false);
    };

    const getPaymentStatusColor = (status) => {
        switch (status) {
            case "PAID":
                return "bg-green-500/20 text-green-400";
            case "PARTIAL":
                return "bg-yellow-500/20 text-yellow-400";
            case "PENDING":
                return "bg-orange-500/20 text-orange-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    const getSaleStatusColor = (status) => {
        switch (status) {
            case "COMPLETED":
                return "bg-green-500/20 text-green-400";
            case "VOIDED":
                return "bg-red-500/20 text-red-400";
            case "REFUNDED":
                return "bg-blue-500/20 text-blue-400";
            default:
                return "bg-gray-500/20 text-gray-400";
        }
    };

    return (
        <div className='space-y-6'>
            {/* Filters */}
            <div className='flex flex-wrap gap-3'>
                <div className='flex gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Sale:
                    </span>
                    {["all", "completed", "voided", "refunded"].map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
                                statusFilter === s
                                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {s === "all" ? "All" : s}
                        </button>
                    ))}
                </div>
                <div className='flex gap-2'>
                    <span className='text-text-secondary text-sm self-center mr-1'>
                        Payment:
                    </span>
                    {["all", "paid", "partial", "pending"].map((m) => (
                        <button
                            key={m}
                            onClick={() => setPaymentFilter(m)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
                                paymentFilter === m
                                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                    : "bg-surface border border-white/10 text-text-secondary hover:bg-white/5"
                            }`}
                        >
                            {m === "all" ? "All" : m}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && sales.length === 0 && (
                <div className='bg-surface rounded-2xl border border-white/10 p-6'>
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className='flex items-center gap-4 py-4 border-b border-white/5 animate-pulse'
                        >
                            <div className='h-4 bg-surface-light rounded w-24' />
                            <div className='h-4 bg-surface-light rounded w-32' />
                            <div className='h-4 bg-surface-light rounded w-20' />
                        </div>
                    ))}
                </div>
            )}

            {/* Sales Table */}
            {sales.length > 0 && (
                <div className='dashboard-card bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='text-left text-text-secondary text-sm bg-surface-light'>
                                    <th className='p-4 font-medium'>
                                        Sale Code
                                    </th>
                                    <th className='p-4 font-medium'>
                                        Customer
                                    </th>
                                    <th className='p-4 font-medium'>Items</th>
                                    <th className='p-4 font-medium'>Amount</th>
                                    <th className='p-4 font-medium'>Payment</th>
                                    <th className='p-4 font-medium'>Status</th>
                                    <th className='p-4 font-medium'>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sales.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        className='border-t border-white/5 hover:bg-white/5 transition-colors'
                                    >
                                        <td className='p-4 font-mono text-sm text-purple-400'>
                                            {sale.sale_code}
                                        </td>
                                        <td className='p-4'>
                                            <div className='flex items-center gap-2'>
                                                <div className='w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold'>
                                                    {(
                                                        sale.customer?.name ||
                                                        "W"
                                                    )
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className='text-sm'>
                                                        {sale.customer?.name ||
                                                            "Walk-in"}
                                                    </span>
                                                    {sale.customer?.phone && (
                                                        <p className='text-text-secondary text-xs'>
                                                            {
                                                                sale.customer
                                                                    .phone
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className='p-4 text-text-secondary text-sm'>
                                            {sale.item_count || 0} items
                                        </td>
                                        <td className='p-4'>
                                            <p className='font-medium text-green-400'>
                                                ৳
                                                {parseFloat(
                                                    sale.total_amount || 0,
                                                ).toLocaleString()}
                                            </p>
                                            {sale.discount_amount > 0 && (
                                                <p className='text-text-secondary text-xs'>
                                                    -৳
                                                    {parseFloat(
                                                        sale.discount_amount,
                                                    ).toLocaleString()}{" "}
                                                    disc.
                                                </p>
                                            )}
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-2 py-1 rounded-lg text-xs font-medium ${getPaymentStatusColor(sale.payment_status)}`}
                                            >
                                                {sale.payment_status}
                                            </span>
                                        </td>
                                        <td className='p-4'>
                                            <span
                                                className={`px-2 py-1 rounded-lg text-xs font-medium ${getSaleStatusColor(sale.sale_status)}`}
                                            >
                                                {sale.sale_status}
                                            </span>
                                        </td>
                                        <td className='p-4 text-text-secondary text-sm'>
                                            {new Date(
                                                sale.created_at,
                                            ).toLocaleDateString("en-GB", {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                            <br />
                                            <span className='text-xs'>
                                                {new Date(
                                                    sale.created_at,
                                                ).toLocaleTimeString("en-GB", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Empty */}
            {!loading && sales.length === 0 && (
                <div className='text-center py-12 bg-surface rounded-2xl border border-white/10'>
                    <p className='text-4xl mb-3'>💰</p>
                    <p className='text-text-secondary'>No sales found</p>
                    <p className='text-text-secondary text-sm mt-1'>
                        Complete a sale from the POS tab to see it here
                    </p>
                </div>
            )}

            {/* Pagination */}
            {sales.length > 0 && (
                <div className='flex justify-center gap-2'>
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Previous
                    </button>
                    <span className='px-4 py-2 text-text-secondary text-sm'>
                        Page {page} of {Math.ceil(total / 20) || 1}
                    </span>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page * 20 >= total}
                        className='px-4 py-2 bg-surface border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:bg-white/5 transition-colors'
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
