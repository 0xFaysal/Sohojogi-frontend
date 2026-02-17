"use client";

// Simple SVG Line Chart Component
const SimpleLineChart = ({ data }) => {
    const height = 150;
    const width = 300;
    const padding = 20;

    const maxScore = Math.max(...data.map(d => d.score)) + 20;
    const minScore = Math.min(...data.map(d => d.score)) - 20;
    const range = maxScore - minScore;

    const points = data.map((d, i) => {
        const x = padding + (i * ((width - (padding * 2)) / (data.length - 1)));
        const y = height - padding - (((d.score - minScore) / range) * (height - (padding * 2)));
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full h-full flex flex-col justify-end">
             <div className="relative w-full h-[150px]">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    {/* Grid lines */}
                    <line x1={padding} y1={padding} x2={width-padding} y2={padding} stroke="currentColor" strokeOpacity="0.1" />
                    <line x1={padding} y1={height/2} x2={width-padding} y2={height/2} stroke="currentColor" strokeOpacity="0.1" />
                    <line x1={padding} y1={height-padding} x2={width-padding} y2={height-padding} stroke="currentColor" strokeOpacity="0.1" />
                    
                    {/* The Line */}
                    <polyline
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={points}
                        className="text-primary"
                    />
                    
                    {/* Data Points */}
                    {data.map((d, i) => {
                         const x = padding + (i * ((width - (padding * 2)) / (data.length - 1)));
                         const y = height - padding - (((d.score - minScore) / range) * (height - (padding * 2)));
                         return (
                            <circle key={i} cx={x} cy={y} r="4" className="fill-primary" />
                         );
                    })}
                </svg>
            </div>
            <div className="flex justify-between px-2 mt-2 text-xs text-text-secondary">
                {data.map((d, i) => (
                    <span key={i}>{d.month}</span>
                ))}
            </div>
        </div>
    );
};

// Simple SVG Doughnut Chart Component
const SimpleDoughnutChart = ({ data }) => {
    const getCoordinatesForPercent = (percent) => {
        const x = Math.cos(2 * Math.PI * percent);
        const y = Math.sin(2 * Math.PI * percent);
        return [x, y];
    };

    let cumulativePercent = 0;
    const slices = data.map((slice) => {
        const startPercent = cumulativePercent;
        const sliceVal = slice.value / 100;
        // eslint-disable-next-line react-hooks/immutability
        cumulativePercent += sliceVal;
        const endPercent = startPercent + sliceVal;

        const [startX, startY] = getCoordinatesForPercent(startPercent);
        const [endX, endY] = getCoordinatesForPercent(endPercent);

        // Convert to SVG path commands
        const largeArcFlag = slice.value > 50 ? 1 : 0;
        
        // Using a radius of 1 for calculation, scaling in SVG
        const pathData = [
            `M ${startX} ${startY}`,
            `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            `L 0 0`,
        ].join(' ');

        return { ...slice, pathData };
    });

    return (
        <div className="relative w-32 h-32 mx-auto">
            <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full h-full -rotate-90">
                {slices.map((slice, index) => (
                    <path
                        key={index}
                        d={slice.pathData}
                        fill="currentColor"
                        className={slice.color} 
                    />
                ))}
                {/* Center hole for doughnut effect */}
                <circle cx="0" cy="0" r="0.6" className="fill-surface" />
            </svg>
        </div>
    );
};


export function UserOverviewTab({ user, getCreditScoreColor }) {
     // Mock data for demonstration - in a real app these would come from the API/User object
    const creditPoints = 1250;
    
    const scoreHistory = [
        { month: 'Sep', score: 650 },
        { month: 'Oct', score: 665 },
        { month: 'Nov', score: 680 },
        { month: 'Dec', score: 710 },
        { month: 'Jan', score: 705 },
        { month: 'Feb', score: user.creditScore || 720 },
    ];

    const spendingBreakdown = [
        { label: 'Pharmacies', value: 40, color: 'text-blue-500', bg: 'bg-blue-500' },
        { label: 'Groceries', value: 35, color: 'text-emerald-500', bg: 'bg-emerald-500' },
        { label: 'Electronics', value: 25, color: 'text-purple-500', bg: 'bg-purple-500' },
    ];

    return (
        <div className="space-y-6">
            {/* 1. Top Metrics Row (Quick Glances) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Credit Score & Tier */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Credit Score</span>
                        <span className="text-2xl">📊</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <p className={`text-3xl font-bold ${getCreditScoreColor(user.creditScore)}`}>
                            {user.creditScore}
                        </p>
                        <span className="text-sm font-medium text-text-secondary">Tier {user.creditTier}</span>
                    </div>
                    <p className="text-xs text-text-secondary mt-1">Excellent Standing</p>
                </div>

                {/* Pending Dues */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Pending Dues</span>
                        <span className="text-2xl">⏳</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-400">
                        ৳{user.totalBaki.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                        <p className="text-xs font-semibold text-red-400">Due in 2 Days</p>
                    </div>
                </div>

                {/* Total Paid */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Total Paid</span>
                        <span className="text-2xl">✅</span>
                    </div>
                    <p className="text-2xl font-bold text-text-primary">
                        ৳{user.totalPaid.toLocaleString()}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">This Month</p>
                </div>

                 {/* Total Credit Points (New) */}
                 <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-text-secondary text-sm">Credit Points</span>
                        <span className="text-2xl">🌟</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-400">
                        {creditPoints.toLocaleString()}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">Earned from on-time payments</p>
                </div>
            </div>

            {/* 2. Middle Section (Visual Analytics & Graphs) */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Score Trend (Line Chart) */}
                <div className="lg:col-span-2 dash-element p-6 bg-surface rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-semibold">Score Trend</h3>
                            <p className="text-xs text-text-secondary">6-Month History</p>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-400">
                            <span>▲ 35 pts</span>
                            <span className="text-text-secondary text-xs">vs last 6 months</span>
                        </div>
                    </div>
                    <div className="h-48 w-full">
                        <SimpleLineChart data={scoreHistory} />
                    </div>
                </div>

                {/* Spending Breakdown (Doughnut Chart) */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <h3 className="font-semibold mb-6">Spending Breakdown</h3>
                    <div className="flex flex-col items-center">
                         <SimpleDoughnutChart data={spendingBreakdown} />
                        
                        <div className="w-full mt-6 space-y-3">
                            {spendingBreakdown.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-3 h-3 rounded-full ${item.bg}`}></div>
                                        <span className="text-text-secondary">{item.label}</span>
                                    </div>
                                    <span className="font-medium">{item.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment History & Notifications Container */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Payment History */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <h3 className="font-semibold mb-4">Payment History</h3>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 text-center p-4 bg-green-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-green-400">{user.paymentHistory.onTime}</p>
                            <p className="text-xs text-text-secondary">On Time</p>
                        </div>
                        <div className="flex-1 text-center p-4 bg-yellow-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-yellow-400">{user.paymentHistory.late}</p>
                            <p className="text-xs text-text-secondary">Late</p>
                        </div>
                        <div className="flex-1 text-center p-4 bg-red-500/10 rounded-xl">
                            <p className="text-2xl font-bold text-red-400">{user.paymentHistory.missed}</p>
                            <p className="text-xs text-text-secondary">Missed</p>
                        </div>
                    </div>
                </div>

                {/* Financial Tips */}
                <div className="dash-element p-6 bg-surface rounded-2xl border border-border">
                    <h3 className="font-semibold mb-4">Financial Insights</h3>
                    <div className="space-y-3">
                        {/* Tip 1 - Based on Pharmacy usage */}
                        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                            <div className="flex items-start gap-3">
                                <span className="text-xl">💊</span>
                                <div>
                                    <p className="text-sm font-medium text-blue-400">Healthcare Savings</p>
                                    <p className="text-xs text-text-secondary mt-1">Your pharmacy spending is 40% of credit used. Buying generic medicines could save you up to 15%.</p>
                                </div>
                            </div>
                        </div>

                        {/* Tip 2 - Based on Grocery usage */}
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <div className="flex items-start gap-3">
                                <span className="text-xl">🛒</span>
                                <div>
                                    <p className="text-sm font-medium text-emerald-400">Smart Groceries</p>
                                    <p className="text-xs text-text-secondary mt-1">Consider bulk buying non-perishables at trusted wholesale shops to lower your monthly bill.</p>
                                </div>
                            </div>
                        </div>

                        {/* Tip 3 - General Credit Tip */}
                         <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                            <div className="flex items-start gap-3">
                                <span className="text-xl">💡</span>
                                <div>
                                    <p className="text-sm font-medium text-purple-400">Credit Score Boost</p>
                                    <p className="text-xs text-text-secondary mt-1">Paying off your pending ৳{user.totalBaki?.toLocaleString()} before the due date will boost your score by ~5 points.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
