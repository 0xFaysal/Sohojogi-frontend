"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";

export function BankReportsTab() {
    const [activeReport, setActiveReport] = useState(null);
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generatingPdf, setGeneratingPdf] = useState(false);
    const [dateRange, setDateRange] = useState({
        start_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
        end_date: new Date().toISOString().split('T')[0]
    });
    const [reportHistory, setReportHistory] = useState([]);

    const reportTypes = [
        { 
            id: "loan-summary", 
            label: "Loan Summary Report", 
            description: "Overview of all loans with amounts and status",
            icon: "📈",
            color: "blue"
        },
        { 
            id: "disbursement", 
            label: "Disbursement Report", 
            description: "Detailed loan disbursements by date",
            icon: "💰",
            color: "green"
        },
        { 
            id: "repayment", 
            label: "Repayment Report", 
            description: "EMI collections and repayment status",
            icon: "💳",
            color: "cyan"
        },
        { 
            id: "overdue", 
            label: "Overdue Report", 
            description: "Pending and overdue EMI details",
            icon: "⚠️",
            color: "red"
        },
        { 
            id: "applications", 
            label: "Applications Report", 
            description: "Loan application statistics",
            icon: "📋",
            color: "purple"
        },
    ];

    useEffect(() => {
        fetchReportHistory();
    }, []);

    const fetchReportHistory = async () => {
        try {
            const response = await api.get("/bank/reports/history?limit=10");
            setReportHistory(response.data?.data?.reports || []);
        } catch (err) {
            console.error("Error fetching report history:", err);
        }
    };

    const generateReport = async (reportType) => {
        try {
            setLoading(true);
            setActiveReport(reportType);
            setReportData(null);

            const params = new URLSearchParams({
                start_date: dateRange.start_date,
                end_date: dateRange.end_date
            });

            const response = await api.get(`/bank/reports/${reportType}?${params}`);
            setReportData(response.data?.data);
        } catch (err) {
            console.error("Error generating report:", err);
            alert("Failed to generate report");
        } finally {
            setLoading(false);
        }
    };

    const downloadPdf = async () => {
        if (!activeReport || !reportData) return;

        try {
            setGeneratingPdf(true);
            
            const response = await api.post("/bank/reports/generate-pdf", {
                report_type: activeReport,
                start_date: dateRange.start_date,
                end_date: dateRange.end_date,
                data: reportData
            });

            // Create download link for PDF
            const pdfUrl = response.data?.data?.pdf_url;
            if (pdfUrl) {
                window.open(pdfUrl, '_blank');
            } else {
                // Generate client-side PDF using report data
                generateClientPdf();
            }

            await fetchReportHistory();
        } catch (err) {
            console.error("Error generating PDF:", err);
            // Fallback to client-side PDF generation
            generateClientPdf();
        } finally {
            setGeneratingPdf(false);
        }
    };

    const generateClientPdf = () => {
        // Create printable HTML and open in new window for printing
        const reportTitle = reportTypes.find(r => r.id === activeReport)?.label || "Report";
        const printWindow = window.open('', '_blank');
        
        let tableContent = '';
        
        if (activeReport === "loan-summary" && reportData?.summary) {
            tableContent = `
                <table style="width:100%; border-collapse: collapse; margin-top: 20px;">
                    <tr style="background: #f0f0f0;">
                        <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Metric</th>
                        <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Value</th>
                    </tr>
                    <tr><td style="border: 1px solid #ddd; padding: 12px;">Total Loans</td><td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${reportData.summary.total_loans || 0}</td></tr>
                    <tr><td style="border: 1px solid #ddd; padding: 12px;">Active Loans</td><td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${reportData.summary.active_loans || 0}</td></tr>
                    <tr><td style="border: 1px solid #ddd; padding: 12px;">Total Amount</td><td style="border: 1px solid #ddd; padding: 12px; text-align: right;">৳${parseFloat(reportData.summary.total_amount || 0).toLocaleString()}</td></tr>
                    <tr><td style="border: 1px solid #ddd; padding: 12px;">Total Repaid</td><td style="border: 1px solid #ddd; padding: 12px; text-align: right;">৳${parseFloat(reportData.summary.total_repaid || 0).toLocaleString()}</td></tr>
                    <tr><td style="border: 1px solid #ddd; padding: 12px;">Outstanding</td><td style="border: 1px solid #ddd; padding: 12px; text-align: right;">৳${parseFloat(reportData.summary.total_outstanding || 0).toLocaleString()}</td></tr>
                </table>
            `;
        } else if (activeReport === "disbursement" && reportData?.disbursements) {
            tableContent = `
                <table style="width:100%; border-collapse: collapse; margin-top: 20px;">
                    <tr style="background: #f0f0f0;">
                        <th style="border: 1px solid #ddd; padding: 12px;">Date</th>
                        <th style="border: 1px solid #ddd; padding: 12px;">Application ID</th>
                        <th style="border: 1px solid #ddd; padding: 12px;">User</th>
                        <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Amount</th>
                    </tr>
                    ${(reportData.disbursements || []).map(d => `
                        <tr>
                            <td style="border: 1px solid #ddd; padding: 12px;">${new Date(d.disbursed_at).toLocaleDateString()}</td>
                            <td style="border: 1px solid #ddd; padding: 12px;">${d.application_id}</td>
                            <td style="border: 1px solid #ddd; padding: 12px;">${d.user_name}</td>
                            <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">৳${parseFloat(d.amount).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </table>
            `;
        } else if (activeReport === "overdue" && reportData?.overdue_emis) {
            tableContent = `
                <table style="width:100%; border-collapse: collapse; margin-top: 20px;">
                    <tr style="background: #f0f0f0;">
                        <th style="border: 1px solid #ddd; padding: 12px;">User</th>
                        <th style="border: 1px solid #ddd; padding: 12px;">Due Date</th>
                        <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Amount</th>
                        <th style="border: 1px solid #ddd; padding: 12px;">Days Overdue</th>
                    </tr>
                    ${(reportData.overdue_emis || []).map(e => `
                        <tr>
                            <td style="border: 1px solid #ddd; padding: 12px;">${e.user_name}</td>
                            <td style="border: 1px solid #ddd; padding: 12px;">${new Date(e.due_date).toLocaleDateString()}</td>
                            <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">৳${parseFloat(e.amount).toLocaleString()}</td>
                            <td style="border: 1px solid #ddd; padding: 12px;">${e.days_overdue || 0}</td>
                        </tr>
                    `).join('')}
                </table>
            `;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${reportTitle}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; }
                    h1 { color: #333; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
                    .meta { color: #666; margin-bottom: 20px; }
                </style>
            </head>
            <body>
                <h1>${reportTitle}</h1>
                <div class="meta">
                    <p>Period: ${dateRange.start_date} to ${dateRange.end_date}</p>
                    <p>Generated: ${new Date().toLocaleString()}</p>
                </div>
                ${tableContent}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const formatCurrency = (amount) => {
        const num = parseFloat(amount || 0);
        return `৳${num.toLocaleString()}`;
    };

    const getColorClasses = (color) => {
        const colors = {
            blue: "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30",
            green: "bg-green-500/20 text-green-400 hover:bg-green-500/30",
            cyan: "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30",
            red: "bg-red-500/20 text-red-400 hover:bg-red-500/30",
            purple: "bg-purple-500/20 text-purple-400 hover:bg-purple-500/30",
        };
        return colors[color] || colors.blue;
    };

    return (
        <div className="space-y-6">
            {/* Date Range Selector */}
            <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                <h3 className="font-semibold mb-4">Report Date Range</h3>
                <div className="flex flex-wrap gap-4">
                    <div>
                        <label className="block text-sm text-text-secondary mb-1">Start Date</label>
                        <input
                            type="date"
                            value={dateRange.start_date}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start_date: e.target.value }))}
                            className="px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-text-secondary mb-1">End Date</label>
                        <input
                            type="date"
                            value={dateRange.end_date}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end_date: e.target.value }))}
                            className="px-4 py-2 bg-surface-light border border-white/10 rounded-xl focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <div className="flex items-end gap-2">
                        <button
                            onClick={() => {
                                const today = new Date();
                                setDateRange({
                                    start_date: new Date(today.setMonth(today.getMonth() - 1)).toISOString().split('T')[0],
                                    end_date: new Date().toISOString().split('T')[0]
                                });
                            }}
                            className="px-4 py-2 bg-surface-light rounded-xl text-sm hover:bg-white/10"
                        >
                            Last Month
                        </button>
                        <button
                            onClick={() => {
                                const today = new Date();
                                setDateRange({
                                    start_date: new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0],
                                    end_date: new Date().toISOString().split('T')[0]
                                });
                            }}
                            className="px-4 py-2 bg-surface-light rounded-xl text-sm hover:bg-white/10"
                        >
                            This Year
                        </button>
                    </div>
                </div>
            </div>

            {/* Report Types Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reportTypes.map((report) => (
                    <div key={report.id} className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-12 h-12 rounded-xl ${getColorClasses(report.color).split(' ')[0]} flex items-center justify-center text-2xl`}>
                                {report.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold">{report.label}</h3>
                                <p className="text-text-secondary text-sm">{report.description}</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => generateReport(report.id)}
                            disabled={loading && activeReport === report.id}
                            className={`w-full py-2 ${getColorClasses(report.color)} rounded-xl text-sm font-medium transition-colors disabled:opacity-50`}
                        >
                            {loading && activeReport === report.id ? "Generating..." : "Generate Report"}
                        </button>
                    </div>
                ))}
            </div>

            {/* Report Results */}
            {reportData && (
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-semibold text-lg">
                            {reportTypes.find(r => r.id === activeReport)?.label}
                        </h3>
                        <button
                            onClick={downloadPdf}
                            disabled={generatingPdf}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50"
                        >
                            {generatingPdf ? (
                                <>
                                    <span className="animate-spin">⏳</span>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    📄 Download PDF
                                </>
                            )}
                        </button>
                    </div>

                    {/* Loan Summary Report */}
                    {activeReport === "loan-summary" && reportData.summary && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-4 bg-surface-light rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Loans</p>
                                    <p className="text-2xl font-bold">{reportData.summary.total_loans || 0}</p>
                                </div>
                                <div className="p-4 bg-surface-light rounded-xl">
                                    <p className="text-text-secondary text-sm">Active Loans</p>
                                    <p className="text-2xl font-bold text-green-400">{reportData.summary.active_loans || 0}</p>
                                </div>
                                <div className="p-4 bg-surface-light rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Amount</p>
                                    <p className="text-2xl font-bold">{formatCurrency(reportData.summary.total_amount)}</p>
                                </div>
                                <div className="p-4 bg-surface-light rounded-xl">
                                    <p className="text-text-secondary text-sm">Outstanding</p>
                                    <p className="text-2xl font-bold text-yellow-400">{formatCurrency(reportData.summary.total_outstanding)}</p>
                                </div>
                            </div>
                            
                            {reportData.by_status && (
                                <div>
                                    <h4 className="font-medium mb-3">By Status</h4>
                                    <div className="grid grid-cols-3 gap-4">
                                        {reportData.by_status.map((item, idx) => (
                                            <div key={idx} className="p-3 bg-surface-light rounded-lg">
                                                <p className="text-sm text-text-secondary">{item.status}</p>
                                                <p className="font-bold">{item.count} loans</p>
                                                <p className="text-sm">{formatCurrency(item.total_amount)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Disbursement Report */}
                    {activeReport === "disbursement" && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <div className="p-4 bg-green-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Disbursed</p>
                                    <p className="text-2xl font-bold text-green-400">{formatCurrency(reportData.total_disbursed)}</p>
                                </div>
                                <div className="p-4 bg-blue-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Disbursements</p>
                                    <p className="text-2xl font-bold text-blue-400">{reportData.total_count || 0}</p>
                                </div>
                                <div className="p-4 bg-cyan-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Average Amount</p>
                                    <p className="text-2xl font-bold text-cyan-400">{formatCurrency(reportData.avg_amount)}</p>
                                </div>
                            </div>

                            {reportData.disbursements && reportData.disbursements.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                                <th className="pb-3 font-medium">Date</th>
                                                <th className="pb-3 font-medium">Application</th>
                                                <th className="pb-3 font-medium">User</th>
                                                <th className="pb-3 font-medium text-right">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {reportData.disbursements.slice(0, 20).map((d, idx) => (
                                                <tr key={idx} className="text-sm">
                                                    <td className="py-3">{new Date(d.disbursed_at).toLocaleDateString()}</td>
                                                    <td className="py-3">#{d.application_id}</td>
                                                    <td className="py-3">{d.user_name}</td>
                                                    <td className="py-3 text-right font-medium">{formatCurrency(d.amount)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Repayment Report */}
                    {activeReport === "repayment" && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4 mb-6">
                                <div className="p-4 bg-green-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Collected</p>
                                    <p className="text-xl font-bold text-green-400">{formatCurrency(reportData.total_collected)}</p>
                                </div>
                                <div className="p-4 bg-blue-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Payments</p>
                                    <p className="text-xl font-bold text-blue-400">{reportData.total_payments || 0}</p>
                                </div>
                                <div className="p-4 bg-yellow-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Pending EMIs</p>
                                    <p className="text-xl font-bold text-yellow-400">{reportData.pending_emis || 0}</p>
                                </div>
                                <div className="p-4 bg-emerald-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">On-time Rate</p>
                                    <p className="text-xl font-bold text-emerald-400">{reportData.on_time_rate || 0}%</p>
                                </div>
                            </div>

                            {reportData.repayments && reportData.repayments.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                                <th className="pb-3 font-medium">Date</th>
                                                <th className="pb-3 font-medium">User</th>
                                                <th className="pb-3 font-medium">EMI #</th>
                                                <th className="pb-3 font-medium text-right">Amount</th>
                                                <th className="pb-3 font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {reportData.repayments.slice(0, 20).map((r, idx) => (
                                                <tr key={idx} className="text-sm">
                                                    <td className="py-3">{new Date(r.paid_at).toLocaleDateString()}</td>
                                                    <td className="py-3">{r.user_name}</td>
                                                    <td className="py-3">#{r.emi_number}</td>
                                                    <td className="py-3 text-right font-medium">{formatCurrency(r.amount)}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs ${
                                                            r.payment_status === 'ON_TIME' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                        }`}>
                                                            {r.payment_status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Overdue Report */}
                    {activeReport === "overdue" && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <div className="p-4 bg-red-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Overdue</p>
                                    <p className="text-2xl font-bold text-red-400">{formatCurrency(reportData.total_overdue)}</p>
                                </div>
                                <div className="p-4 bg-yellow-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Overdue EMIs</p>
                                    <p className="text-2xl font-bold text-yellow-400">{reportData.overdue_count || 0}</p>
                                </div>
                                <div className="p-4 bg-orange-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Avg Days Overdue</p>
                                    <p className="text-2xl font-bold text-orange-400">{reportData.avg_days_overdue || 0}</p>
                                </div>
                            </div>

                            {reportData.overdue_emis && reportData.overdue_emis.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left text-text-secondary text-sm border-b border-white/10">
                                                <th className="pb-3 font-medium">User</th>
                                                <th className="pb-3 font-medium">Phone</th>
                                                <th className="pb-3 font-medium">Due Date</th>
                                                <th className="pb-3 font-medium text-right">Amount</th>
                                                <th className="pb-3 font-medium">Days Overdue</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {reportData.overdue_emis.map((e, idx) => (
                                                <tr key={idx} className="text-sm">
                                                    <td className="py-3">{e.user_name}</td>
                                                    <td className="py-3">{e.user_phone}</td>
                                                    <td className="py-3">{new Date(e.due_date).toLocaleDateString()}</td>
                                                    <td className="py-3 text-right font-medium text-red-400">{formatCurrency(e.amount)}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs ${
                                                            e.days_overdue > 30 ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                                                        }`}>
                                                            {e.days_overdue} days
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Applications Report */}
                    {activeReport === "applications" && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4 mb-6">
                                <div className="p-4 bg-blue-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Total Applications</p>
                                    <p className="text-2xl font-bold text-blue-400">{reportData.total_applications || 0}</p>
                                </div>
                                <div className="p-4 bg-green-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Approved</p>
                                    <p className="text-2xl font-bold text-green-400">{reportData.approved || 0}</p>
                                </div>
                                <div className="p-4 bg-red-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Rejected</p>
                                    <p className="text-2xl font-bold text-red-400">{reportData.rejected || 0}</p>
                                </div>
                                <div className="p-4 bg-yellow-500/10 rounded-xl">
                                    <p className="text-text-secondary text-sm">Pending</p>
                                    <p className="text-2xl font-bold text-yellow-400">{reportData.pending || 0}</p>
                                </div>
                            </div>

                            {reportData.by_product && reportData.by_product.length > 0 && (
                                <div>
                                    <h4 className="font-medium mb-3">By Product</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {reportData.by_product.map((p, idx) => (
                                            <div key={idx} className="p-4 bg-surface-light rounded-xl">
                                                <p className="font-medium">{p.product_name}</p>
                                                <p className="text-2xl font-bold">{p.count}</p>
                                                <p className="text-sm text-text-secondary">{formatCurrency(p.total_amount)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Report History */}
            {reportHistory.length > 0 && (
                <div className="dashboard-card bg-surface rounded-2xl p-6 border border-white/10">
                    <h3 className="font-semibold text-lg mb-4">Recently Generated Reports</h3>
                    <div className="space-y-3">
                        {reportHistory.map((report, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-surface-light rounded-xl">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">📄</span>
                                    <div>
                                        <p className="font-medium">{report.report_name}</p>
                                        <p className="text-text-secondary text-sm">
                                            {new Date(report.generated_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                {report.file_path && (
                                    <a 
                                        href={report.file_path}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm hover:bg-blue-500/30"
                                    >
                                        Download
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
