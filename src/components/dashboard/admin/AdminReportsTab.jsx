"use client";

export function AdminReportsTab() {
    const reports = [
        { id: 1, icon: "📈", title: "Growth Report", desc: "User & Shop growth", color: "blue" },
        { id: 2, icon: "💰", title: "Financial Report", desc: "Revenue & transactions", color: "green" },
        { id: 3, icon: "📊", title: "Credit Report", desc: "Baki & credit analysis", color: "yellow" },
        { id: 4, icon: "🏪", title: "Shop Performance", desc: "Shop analytics", color: "purple" },
        { id: 5, icon: "⚠️", title: "Risk Report", desc: "Defaults & disputes", color: "red" },
        { id: 6, icon: "📋", title: "Custom Report", desc: "Build your own", color: "cyan" },
    ];

    const getColorClasses = (color) => {
        const colors = {
            blue: "bg-blue-500/20 text-blue-400",
            green: "bg-green-500/20 text-green-400",
            yellow: "bg-yellow-500/20 text-yellow-400",
            purple: "bg-purple-500/20 text-purple-400",
            red: "bg-red-500/20 text-red-400",
            cyan: "bg-cyan-500/20 text-cyan-400",
        };
        return colors[color] || colors.blue;
    };

    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reports.map((report) => (
                    <div key={report.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-12 h-12 rounded-xl ${getColorClasses(report.color).split(' ')[0]} flex items-center justify-center text-2xl`}>
                                {report.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold">{report.title}</h3>
                                <p className="text-text-secondary text-sm">{report.desc}</p>
                            </div>
                        </div>
                        <button className={`w-full py-2 ${getColorClasses(report.color)} rounded-xl text-sm font-medium hover:opacity-80 transition-opacity`}>
                            {report.title === "Custom Report" ? "Create Report" : "Generate Report"}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
