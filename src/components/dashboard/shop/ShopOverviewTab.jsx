"use client";

export function ShopOverviewTab({
    dashboard,
    loading,
    setActiveTab,
    getTrustColor,
    getStatusColor,
}) {
    const summary = dashboard?.summary || {};
    const payments = dashboard?.payments || {};
    const customers = dashboard?.customers || {};
    const products = dashboard?.products || {};
    const today = dashboard?.today || {};
    const recentDues = dashboard?.recent?.dues || [];
    const recentPayments = dashboard?.recent?.payments || [];

    const totalOutstanding = parseFloat(summary.total_outstanding) || 0;
    const collectedMonth = parseFloat(payments.month_collected) || 0;
    const collectedToday = parseFloat(payments.today_collected) || 0;
    const totalDue = totalOutstanding + collectedMonth;
    const collectionRate =
        totalDue > 0 ? ((collectedMonth / totalDue) * 100).toFixed(1) : "0.0";

    if (loading && !dashboard) {
        return (
            <div className='space-y-6'>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className='bg-surface rounded-2xl p-5 border border-white/10 animate-pulse'
                        >
                            <div className='h-4 bg-surface-light rounded w-24 mb-3' />
                            <div className='h-8 bg-surface-light rounded w-20' />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            {/* Stats Grid */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center'>
                            <span className='text-green-400 text-lg'>৳</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Collected (Month)
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        ৳{collectedMonth.toLocaleString()}
                    </p>
                    <p className='text-green-400 text-sm mt-1'>
                        ৳{collectedToday.toLocaleString()} today
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center'>
                            <span className='text-yellow-400 text-lg'>⏳</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Outstanding Baki
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        ৳{totalOutstanding.toLocaleString()}
                    </p>
                    <p className='text-yellow-400 text-sm mt-1'>
                        {summary.total_active_dues || 0} active dues
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center'>
                            <span className='text-blue-400 text-lg'>👥</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Total Customers
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>{customers.total || 0}</p>
                    <p className='text-blue-400 text-sm mt-1'>
                        {customers.active || 0} active,{" "}
                        {customers.new_this_month || 0} new
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center'>
                            <span className='text-red-400 text-lg'>⚠️</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Overdue
                        </span>
                    </div>
                    <p className='text-2xl font-bold text-red-400'>
                        {summary.overdue_count || 0}
                    </p>
                    <p className='text-red-400 text-sm mt-1'>
                        ৳
                        {(
                            parseFloat(summary.overdue_amount) || 0
                        ).toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Second Row - Product & POS Stats */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center'>
                            <span className='text-purple-400 text-lg'>📦</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Products
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>{products.total || 0}</p>
                    <p className='text-purple-400 text-sm mt-1'>
                        {products.low_stock || 0} low stock
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center'>
                            <span className='text-emerald-400 text-lg'>🛒</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            POS Sales Today
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {today.pos?.sales_count || 0}
                    </p>
                    <p className='text-emerald-400 text-sm mt-1'>
                        ৳
                        {(parseFloat(today.pos?.revenue) || 0).toLocaleString()}
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center'>
                            <span className='text-cyan-400 text-lg'>💰</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            Payments Today
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {payments.today_payments || 0}
                    </p>
                    <p className='text-cyan-400 text-sm mt-1'>
                        ৳{collectedToday.toLocaleString()} collected
                    </p>
                </div>

                <div className='dashboard-card bg-surface rounded-2xl p-5 border border-white/10'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center'>
                            <span className='text-orange-400 text-lg'>📊</span>
                        </div>
                        <span className='text-text-secondary text-sm'>
                            This Month Dues
                        </span>
                    </div>
                    <p className='text-2xl font-bold'>
                        {summary.this_month_dues || 0}
                    </p>
                    <p className='text-orange-400 text-sm mt-1'>
                        ৳
                        {(
                            parseFloat(summary.this_month_due_amount) || 0
                        ).toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Charts Row */}
            <div className='grid lg:grid-cols-2 gap-6'>
                {/* Baki Overview */}
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <h3 className='font-semibold text-lg mb-6'>
                        Baki Collection Overview
                    </h3>
                    <div className='space-y-4'>
                        <div>
                            <div className='flex justify-between mb-2'>
                                <span className='text-text-secondary'>
                                    Collected (This Month)
                                </span>
                                <span className='font-medium'>
                                    ৳{collectedMonth.toLocaleString()}
                                </span>
                            </div>
                            <div className='h-3 bg-surface-light rounded-full overflow-hidden'>
                                <div
                                    className='h-full bg-linear-to-r from-green-500 to-emerald-500 rounded-full transition-all'
                                    style={{
                                        width: `${totalDue > 0 ? (collectedMonth / totalDue) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                        </div>
                        <div>
                            <div className='flex justify-between mb-2'>
                                <span className='text-text-secondary'>
                                    Outstanding
                                </span>
                                <span className='font-medium'>
                                    ৳{totalOutstanding.toLocaleString()}
                                </span>
                            </div>
                            <div className='h-3 bg-surface-light rounded-full overflow-hidden'>
                                <div
                                    className='h-full bg-linear-to-r from-yellow-500 to-orange-500 rounded-full transition-all'
                                    style={{
                                        width: `${totalDue > 0 ? (totalOutstanding / totalDue) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                        </div>
                        <div className='pt-4 border-t border-white/10'>
                            <div className='flex justify-between'>
                                <span className='text-text-secondary'>
                                    Collection Rate
                                </span>
                                <span className='text-green-400 font-bold'>
                                    {collectionRate}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Top Products Today */}
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <div className='flex justify-between items-center mb-6'>
                        <h3 className='font-semibold text-lg'>
                            Top Products Today
                        </h3>
                        <button
                            onClick={() => setActiveTab("products")}
                            className='text-purple-400 text-sm hover:underline'
                        >
                            View All
                        </button>
                    </div>
                    <div className='space-y-4'>
                        {(today.top_products || []).length === 0 ? (
                            <p className='text-text-secondary text-sm text-center py-6'>
                                No sales today yet
                            </p>
                        ) : (
                            today.top_products.slice(0, 5).map((product, i) => (
                                <div
                                    key={product.id || i}
                                    className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                                >
                                    <div className='flex items-center gap-3'>
                                        <div className='w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-sm font-bold text-purple-400'>
                                            #{i + 1}
                                        </div>
                                        <div>
                                            <p className='font-medium text-sm'>
                                                {product.product_name}
                                            </p>
                                            <p className='text-text-secondary text-xs'>
                                                {product.quantity_sold} sold
                                            </p>
                                        </div>
                                    </div>
                                    <p className='font-medium text-green-400'>
                                        ৳
                                        {parseFloat(
                                            product.revenue || 0,
                                        ).toLocaleString()}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className='grid lg:grid-cols-2 gap-6'>
                {/* Recent Dues */}
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <div className='flex justify-between items-center mb-6'>
                        <h3 className='font-semibold text-lg'>Recent Dues</h3>
                        <button
                            onClick={() => setActiveTab("baki")}
                            className='text-purple-400 text-sm hover:underline'
                        >
                            View All
                        </button>
                    </div>
                    {recentDues.length === 0 ? (
                        <p className='text-text-secondary text-sm text-center py-6'>
                            No recent dues
                        </p>
                    ) : (
                        <div className='space-y-3'>
                            {recentDues.slice(0, 5).map((due) => (
                                <div
                                    key={due.id}
                                    className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {due.customer_name ||
                                                `${due.first_name || ""} ${due.last_name || ""}`.trim()}
                                        </p>
                                        <p className='text-text-secondary text-xs'>
                                            {due.due_code} •{" "}
                                            {new Date(
                                                due.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className='text-right'>
                                        <p className='font-medium'>
                                            ৳
                                            {parseFloat(
                                                due.original_amount ||
                                                    due.amount ||
                                                    0,
                                            ).toLocaleString()}
                                        </p>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(due.status)}`}
                                        >
                                            {due.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Payments */}
                <div className='dashboard-card bg-surface rounded-2xl p-6 border border-white/10'>
                    <div className='flex justify-between items-center mb-6'>
                        <h3 className='font-semibold text-lg'>
                            Recent Payments
                        </h3>
                        <button
                            onClick={() => setActiveTab("transactions")}
                            className='text-purple-400 text-sm hover:underline'
                        >
                            View All
                        </button>
                    </div>
                    {recentPayments.length === 0 ? (
                        <p className='text-text-secondary text-sm text-center py-6'>
                            No recent payments
                        </p>
                    ) : (
                        <div className='space-y-3'>
                            {recentPayments.slice(0, 5).map((payment) => (
                                <div
                                    key={payment.id}
                                    className='flex items-center justify-between p-3 bg-surface-light rounded-xl'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {payment.customer_name ||
                                                `${payment.first_name || ""} ${payment.last_name || ""}`.trim()}
                                        </p>
                                        <p className='text-text-secondary text-xs'>
                                            {payment.payment_code} •{" "}
                                            {payment.payment_method}
                                        </p>
                                    </div>
                                    <div className='text-right'>
                                        <p className='font-medium text-green-400'>
                                            ৳
                                            {parseFloat(
                                                payment.amount || 0,
                                            ).toLocaleString()}
                                        </p>
                                        <p className='text-text-secondary text-xs'>
                                            {new Date(
                                                payment.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
