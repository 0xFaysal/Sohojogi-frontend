"use client";

import {useState, useEffect, useCallback} from "react";
import api, {BASE_URL} from "@/services/api";
import {
    SearchIcon,
    XIcon,
    CheckIcon,
    EyeIcon,
} from "@/components/dashboard/shared";

const SERVER_URL = BASE_URL.replace(/\/api\/v1$/, "");

// ─── Status helpers ──────────────────────────────────────
const STATUS_COLORS = {
    ACTIVE: "text-green-400 bg-green-500/20",
    APPROVED: "text-green-400 bg-green-500/20",
    EMAIL_VERIFIED: "text-blue-400 bg-blue-500/20",
    SUBMITTED: "text-cyan-400 bg-cyan-500/20",
    PENDING: "text-yellow-400 bg-yellow-500/20",
    SUSPENDED: "text-yellow-400 bg-yellow-500/20",
    REJECTED: "text-red-400 bg-red-500/20",
    CLOSED: "text-gray-400 bg-gray-500/20",
};

const getStatusColor = (s) =>
    STATUS_COLORS[s] || "text-gray-400 bg-gray-500/20";

// ─── Reusable UI Components ─────────────────────────────
function Modal({open, onClose, title, children, wide}) {
    if (!open) return null;
    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/60 backdrop-blur-sm'
                onClick={onClose}
            />
            <div
                className={`relative bg-surface border border-white/10 rounded-2xl shadow-2xl w-full ${wide ? "max-w-5xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}
            >
                <div className='sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface rounded-t-2xl'>
                    <h2 className='text-xl font-bold'>{title}</h2>
                    <button
                        onClick={onClose}
                        className='p-2 hover:bg-white/10 rounded-lg transition-colors'
                    >
                        <XIcon />
                    </button>
                </div>
                <div className='p-6'>{children}</div>
            </div>
        </div>
    );
}

function InfoCard({label, value, icon}) {
    return (
        <div className='bg-background rounded-lg p-3 border border-white/5'>
            <p className='text-xs text-text-secondary mb-1'>
                {icon && <span className='mr-1'>{icon}</span>}
                {label}
            </p>
            <p className='font-medium text-sm truncate'>{value || "—"}</p>
        </div>
    );
}

function StatCard({label, value, color = "text-white", sub}) {
    return (
        <div className='bg-background rounded-lg p-3 border border-white/5 text-center'>
            <p className={`text-xl font-bold ${color}`}>{value}</p>
            <p className='text-xs text-text-secondary mt-1'>{label}</p>
            {sub && <p className='text-xs text-text-secondary'>{sub}</p>}
        </div>
    );
}

function SectionTitle({title}) {
    return (
        <h3 className='text-sm font-semibold text-text-secondary uppercase tracking-wider border-b border-white/5 pb-2 mb-3'>
            {title}
        </h3>
    );
}

function EmptyState({text}) {
    return (
        <div className='text-center py-8 text-text-secondary text-sm opacity-60'>
            {text}
        </div>
    );
}

function FormField({label, children}) {
    return (
        <div>
            <label className='block text-sm font-medium text-text-secondary mb-1'>
                {label}
            </label>
            {children}
        </div>
    );
}

// ─── View Shop Detail Content ────────────────────────────
function ViewShopContent({shopId, onApprove}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await api.get(`/admin/shops/manage/${shopId}/details`);
            if (res.error) {
                console.error("Failed to load shop details", res.error);
            } else {
                setData(res.data?.data || res.data);
            }
            setLoading(false);
        })();
    }, [shopId]);

    if (loading)
        return (
            <div className='flex justify-center py-12'>
                <div className='animate-spin w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full' />
            </div>
        );
    if (!data)
        return (
            <div className='text-center py-8 text-red-400'>
                Failed to load shop details
            </div>
        );

    const {
        shopName,
        shopCode,
        email,
        phone,
        logo,
        status,
        tradeLicense,
        tinNumber,
        emailVerified,
        lastLogin,
        shopType,
        owner,
        location,
        approval,
        statistics: stats,
        documents,
        recentCustomers,
        recentDues,
        recentActivity,
        activeSessions,
        loginAttempts,
        subscriptionHistory,
        createdAt,
        updatedAt,
    } = data;

    const tabs = [
        {id: "overview", label: "Overview"},
        {id: "financial", label: "Financial", count: stats?.activeDues || 0},
        {
            id: "customers",
            label: "Customers",
            count: stats?.totalCustomers || 0,
        },
        {id: "documents", label: "Documents", count: documents?.length || 0},
        {id: "security", label: "Security", count: activeSessions?.length || 0},
        {id: "activity", label: "Activity"},
    ];

    return (
        <div className='space-y-4'>
            {/* ── Profile Header ── */}
            <div className='flex items-start gap-4'>
                <div className='w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl shrink-0 overflow-hidden'>
                    {logo ? (
                        <img
                            src={
                                logo.startsWith("http")
                                    ? logo
                                    : `${SERVER_URL}${logo}`
                            }
                            alt=''
                            className='w-full h-full object-cover'
                        />
                    ) : (
                        "🏪"
                    )}
                </div>
                <div className='flex-1 min-w-0'>
                    <h3 className='text-lg font-bold truncate'>{shopName}</h3>
                    <p className='text-text-secondary text-sm'>{shopCode}</p>
                    <div className='flex flex-wrap gap-2 mt-1'>
                        <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(status)}`}
                        >
                            {status}
                        </span>
                        {emailVerified && (
                            <span className='px-2 py-0.5 rounded text-xs text-green-400 bg-green-500/10 border border-green-500/20'>
                                Email ✓
                            </span>
                        )}
                        {shopType?.name && (
                            <span className='px-2 py-0.5 rounded text-xs text-purple-400 bg-purple-500/10 border border-purple-500/20'>
                                {shopType.icon || "🏷️"} {shopType.name}
                            </span>
                        )}
                    </div>
                    {status === "EMAIL_VERIFIED" && onApprove && (
                        <div className='flex gap-2 mt-2'>
                            <button
                                onClick={() => onApprove(shopId, "APPROVE")}
                                className='px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors flex items-center gap-1'
                            >
                                <CheckIcon /> Approve
                            </button>
                            <button
                                onClick={() => onApprove(shopId, "REJECT")}
                                className='px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30 transition-colors flex items-center gap-1'
                            >
                                <XIcon /> Reject
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Tab Nav ── */}
            <div className='flex gap-1 border-b border-white/10 overflow-x-auto'>
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === t.id ? "text-red-400 border-b-2 border-red-400" : "text-text-secondary hover:text-white"}`}
                    >
                        {t.label}{" "}
                        {t.count !== undefined && t.count > 0 && (
                            <span className='ml-1 px-1.5 py-0.5 bg-white/10 rounded text-xs'>
                                {t.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* ── OVERVIEW ── */}
            {activeTab === "overview" && (
                <div className='space-y-5'>
                    <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                        <StatCard
                            label='Customers'
                            value={stats?.totalCustomers || 0}
                            color='text-blue-400'
                        />
                        <StatCard
                            label='Revenue'
                            value={`৳${(stats?.totalRevenue || 0).toLocaleString()}`}
                            color='text-green-400'
                        />
                        <StatCard
                            label='Active Dues'
                            value={stats?.activeDues || 0}
                            color='text-yellow-400'
                        />
                        <StatCard
                            label='Rating'
                            value={stats?.avgRating || "0.0"}
                            color='text-purple-400'
                            sub={`${stats?.totalReviews || 0} reviews`}
                        />
                    </div>

                    <SectionTitle title='Shop Information' />
                    <div className='grid grid-cols-2 gap-2'>
                        <InfoCard label='Email' value={email} icon='📧' />
                        <InfoCard label='Phone' value={phone} icon='📞' />
                        <InfoCard
                            label='Trade License'
                            value={tradeLicense}
                            icon='📜'
                        />
                        <InfoCard
                            label='TIN Number'
                            value={tinNumber}
                            icon='🔢'
                        />
                        <InfoCard
                            label='Last Login'
                            value={
                                lastLogin
                                    ? new Date(lastLogin).toLocaleString()
                                    : "Never"
                            }
                            icon='🕐'
                        />
                        <InfoCard
                            label='Created'
                            value={new Date(createdAt).toLocaleDateString()}
                            icon='📅'
                        />
                    </div>

                    {location && (
                        <>
                            <SectionTitle title='Location' />
                            <div className='grid grid-cols-2 gap-2'>
                                <InfoCard
                                    label='Division'
                                    value={location.division}
                                    icon='📍'
                                />
                                <InfoCard
                                    label='District'
                                    value={location.district}
                                    icon='🏙️'
                                />
                                <InfoCard
                                    label='Thana'
                                    value={location.thana}
                                    icon='🏘️'
                                />
                                <InfoCard
                                    label='Post Office'
                                    value={location.postOffice}
                                />
                            </div>
                            {location.address && (
                                <div className='bg-background rounded-lg p-3 border border-white/5 text-sm'>
                                    {location.address}
                                </div>
                            )}
                        </>
                    )}

                    <SectionTitle title='Owner Information' />
                    <div className='flex items-center gap-3 bg-background rounded-lg p-3 border border-white/5'>
                        <div className='w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shrink-0 overflow-hidden'>
                            {owner?.photo ? (
                                <img
                                    src={
                                        owner.photo.startsWith("http")
                                            ? owner.photo
                                            : `${SERVER_URL}${owner.photo}`
                                    }
                                    alt=''
                                    className='w-full h-full object-cover'
                                />
                            ) : (
                                (owner?.name || "?").charAt(0).toUpperCase()
                            )}
                        </div>
                        <div className='flex-1 min-w-0'>
                            <p className='font-medium text-sm truncate'>
                                {owner?.name}
                            </p>
                            <p className='text-xs text-text-secondary'>
                                {owner?.email} • {owner?.phone}
                            </p>
                            {owner?.nid && (
                                <p className='text-xs text-text-secondary'>
                                    NID: {owner.nid}
                                </p>
                            )}
                        </div>
                    </div>

                    {approval?.approvedBy && (
                        <>
                            <SectionTitle title='Approval' />
                            <div className='grid grid-cols-2 gap-2'>
                                <InfoCard
                                    label='Approved By'
                                    value={approval.approvedBy}
                                    icon='✅'
                                />
                                <InfoCard
                                    label='Approved At'
                                    value={
                                        approval.approvedAt
                                            ? new Date(
                                                  approval.approvedAt,
                                              ).toLocaleString()
                                            : "—"
                                    }
                                    icon='📅'
                                />
                            </div>
                        </>
                    )}
                    {approval?.rejectionReason && (
                        <div className='bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400'>
                            <strong>Rejection Reason:</strong>{" "}
                            {approval.rejectionReason}
                        </div>
                    )}
                </div>
            )}

            {/* ── FINANCIAL ── */}
            {activeTab === "financial" && (
                <div className='space-y-5'>
                    <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
                        <StatCard
                            label='Total Revenue'
                            value={`৳${(stats?.totalRevenue || 0).toLocaleString()}`}
                            color='text-green-400'
                        />
                        <StatCard
                            label='This Month'
                            value={`৳${(stats?.revenueThisMonth || 0).toLocaleString()}`}
                            color='text-emerald-400'
                        />
                        <StatCard
                            label='Total Payments'
                            value={stats?.totalPayments || 0}
                            color='text-blue-400'
                        />
                        <StatCard
                            label='Active Dues'
                            value={stats?.activeDues || 0}
                            color='text-yellow-400'
                        />
                        <StatCard
                            label='Due Amount'
                            value={`৳${(stats?.totalDueAmount || 0).toLocaleString()}`}
                            color='text-orange-400'
                        />
                        <StatCard
                            label='Overdue'
                            value={stats?.overdueDues || 0}
                            color='text-red-400'
                        />
                    </div>

                    <SectionTitle
                        title={`Recent Dues (${recentDues?.length || 0})`}
                    />
                    {recentDues && recentDues.length > 0 ? (
                        <div className='space-y-2'>
                            {recentDues.map((d) => (
                                <div
                                    key={d.id}
                                    className='bg-background rounded-lg p-3 border border-white/5 flex items-center justify-between'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {d.customerName}
                                        </p>
                                        <p className='text-xs text-text-secondary'>
                                            {d.dueCode} • Due:{" "}
                                            {d.dueDate
                                                ? new Date(
                                                      d.dueDate,
                                                  ).toLocaleDateString()
                                                : "—"}
                                        </p>
                                    </div>
                                    <div className='text-right'>
                                        <p className='font-medium text-sm'>
                                            ৳
                                            {parseFloat(
                                                d.amount,
                                            ).toLocaleString()}
                                        </p>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(d.status)}`}
                                        >
                                            {d.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No dues found' />
                    )}

                    {subscriptionHistory && subscriptionHistory.length > 0 && (
                        <>
                            <SectionTitle title='Subscription History' />
                            <div className='space-y-2'>
                                {subscriptionHistory.map((s, i) => (
                                    <div
                                        key={i}
                                        className='bg-background rounded-lg p-3 border border-white/5 flex items-center justify-between'
                                    >
                                        <div>
                                            <p className='font-medium text-sm'>
                                                Plan: {s.planId || "—"} (
                                                {s.billingCycle})
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {s.startDate
                                                    ? new Date(
                                                          s.startDate,
                                                      ).toLocaleDateString()
                                                    : "—"}{" "}
                                                →{" "}
                                                {s.endDate
                                                    ? new Date(
                                                          s.endDate,
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${getStatusColor(s.status)}`}
                                        >
                                            {s.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* ── CUSTOMERS ── */}
            {activeTab === "customers" && (
                <div className='space-y-5'>
                    <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
                        <StatCard
                            label='Total Customers'
                            value={stats?.totalCustomers || 0}
                            color='text-blue-400'
                        />
                        <StatCard
                            label='New This Month'
                            value={stats?.newCustomersThisMonth || 0}
                            color='text-green-400'
                        />
                        <StatCard
                            label='Products'
                            value={stats?.totalProducts || 0}
                            color='text-purple-400'
                        />
                    </div>

                    <SectionTitle
                        title={`Recent Customers (${recentCustomers?.length || 0})`}
                    />
                    {recentCustomers && recentCustomers.length > 0 ? (
                        <div className='space-y-2'>
                            {recentCustomers.map((c) => (
                                <div
                                    key={c.id}
                                    className='bg-background rounded-lg p-3 border border-white/5 flex items-center justify-between'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {c.name}
                                        </p>
                                        <p className='text-xs text-text-secondary'>
                                            {c.phone} • {c.transactions}{" "}
                                            transactions
                                        </p>
                                    </div>
                                    <div className='text-right'>
                                        <p
                                            className={`font-medium text-sm ${c.dueBalance > 0 ? "text-yellow-400" : "text-green-400"}`}
                                        >
                                            ৳
                                            {parseFloat(
                                                c.dueBalance,
                                            ).toLocaleString()}
                                        </p>
                                        <p className='text-xs text-text-secondary'>
                                            Joined{" "}
                                            {new Date(
                                                c.joinedAt,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No customers yet' />
                    )}
                </div>
            )}

            {/* ── DOCUMENTS ── */}
            {activeTab === "documents" && (
                <div className='space-y-5'>
                    <SectionTitle
                        title={`Documents (${documents?.length || 0})`}
                    />
                    {documents && documents.length > 0 ? (
                        <div className='space-y-2'>
                            {documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div className='flex items-center gap-3'>
                                            <div className='w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-lg'>
                                                {doc.documentType ===
                                                "TRADE_LICENSE"
                                                    ? "📜"
                                                    : doc.documentType ===
                                                        "TIN_CERTIFICATE"
                                                      ? "📋"
                                                      : "📄"}
                                            </div>
                                            <div>
                                                <p className='font-medium text-sm'>
                                                    {(
                                                        doc.documentType || ""
                                                    ).replace(/_/g, " ")}
                                                </p>
                                                <p className='text-xs text-text-secondary'>
                                                    {doc.mimeType} •{" "}
                                                    {doc.fileSize
                                                        ? (
                                                              doc.fileSize /
                                                              1024
                                                          ).toFixed(1) + " KB"
                                                        : "—"}
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded text-xs ${doc.verificationStatus === "VERIFIED" ? "bg-green-500/20 text-green-400" : doc.verificationStatus === "REJECTED" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}
                                        >
                                            {doc.verificationStatus}
                                        </span>
                                    </div>
                                    <div className='flex items-center justify-between mt-2 text-xs text-text-secondary'>
                                        <span>
                                            Uploaded:{" "}
                                            {new Date(
                                                doc.createdAt,
                                            ).toLocaleString()}
                                        </span>
                                        {doc.verifiedAt && (
                                            <span>
                                                Verified:{" "}
                                                {new Date(
                                                    doc.verifiedAt,
                                                ).toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    {doc.rejectionReason && (
                                        <p className='text-xs text-red-400 mt-1 p-2 bg-red-500/10 rounded'>
                                            Reason: {doc.rejectionReason}
                                        </p>
                                    )}
                                    {doc.fileUrl &&
                                        (() => {
                                            const url = doc.fileUrl.startsWith(
                                                "http",
                                            )
                                                ? doc.fileUrl
                                                : `${SERVER_URL}${doc.fileUrl}`;
                                            return (
                                                <div className='mt-3'>
                                                    <img
                                                        src={url}
                                                        alt={doc.documentType}
                                                        className='max-h-48 max-w-full object-contain rounded-lg border border-white/10 bg-black/20'
                                                        onError={(e) => {
                                                            e.target.style.display =
                                                                "none";
                                                            e.target
                                                                .nextElementSibling &&
                                                                (e.target.nextElementSibling.style.display =
                                                                    "flex");
                                                        }}
                                                    />
                                                    <div className='hidden items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400'>
                                                        <span>
                                                            ⚠️ File not found on
                                                            server
                                                        </span>
                                                    </div>
                                                    <a
                                                        href={url}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className='inline-block mt-2 text-xs text-blue-400 hover:underline'
                                                    >
                                                        View Full Size →
                                                    </a>
                                                </div>
                                            );
                                        })()}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No documents uploaded' />
                    )}
                </div>
            )}

            {/* ── SECURITY ── */}
            {activeTab === "security" && (
                <div className='space-y-5'>
                    <SectionTitle
                        title={`Active Sessions (${activeSessions?.length || 0})`}
                    />
                    {activeSessions && activeSessions.length > 0 ? (
                        <div className='space-y-2'>
                            {activeSessions.map((s) => (
                                <div
                                    key={s.id}
                                    className='bg-background rounded-lg p-3 border border-white/5'
                                >
                                    <div className='flex items-center justify-between'>
                                        <div>
                                            <p className='font-medium text-sm'>
                                                {s.device || "Unknown Device"}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                IP: {s.ip}
                                            </p>
                                        </div>
                                        <div className='text-right text-xs text-text-secondary'>
                                            <p>
                                                Started:{" "}
                                                {new Date(
                                                    s.startedAt,
                                                ).toLocaleString()}
                                            </p>
                                            <p>
                                                Last:{" "}
                                                {new Date(
                                                    s.lastActivity,
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No active sessions' />
                    )}

                    <SectionTitle
                        title={`Login Attempts (${loginAttempts?.length || 0})`}
                    />
                    {loginAttempts && loginAttempts.length > 0 ? (
                        <div className='space-y-2'>
                            {loginAttempts.map((la) => (
                                <div
                                    key={la.id}
                                    className='bg-background rounded-lg p-3 border border-white/5 flex items-center justify-between'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {la.identifier}
                                        </p>
                                        <p className='text-xs text-text-secondary'>
                                            IP: {la.ip} •{" "}
                                            {new Date(
                                                la.timestamp,
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 rounded text-xs ${la.success ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
                                    >
                                        {la.success
                                            ? "Success"
                                            : la.failureReason || "Failed"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No login attempts' />
                    )}
                </div>
            )}

            {/* ── ACTIVITY ── */}
            {activeTab === "activity" && (
                <div className='space-y-5'>
                    <SectionTitle title='Recent Activity' />
                    {recentActivity && recentActivity.length > 0 ? (
                        <div className='space-y-2'>
                            {recentActivity.map((a, i) => (
                                <div
                                    key={i}
                                    className='bg-background rounded-lg p-3 border border-white/5 flex items-center justify-between'
                                >
                                    <div>
                                        <p className='font-medium text-sm'>
                                            {(a.action || "").replace(
                                                /_/g,
                                                " ",
                                            )}
                                        </p>
                                        <p className='text-xs text-text-secondary'>
                                            {a.entityType} •{" "}
                                            {new Date(
                                                a.timestamp,
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState text='No activity recorded' />
                    )}
                </div>
            )}
        </div>
    );
}

// ─── Suspend Form ────────────────────────────────────────
function SuspendShopForm({shop, onSubmit, loading}) {
    const [reason, setReason] = useState("");
    const [duration, setDuration] = useState(0);
    return (
        <div className='space-y-4'>
            <div className='bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-sm text-yellow-400'>
                You are about to suspend <strong>{shop.shopName}</strong>. The
                shop will lose access immediately.
            </div>
            <FormField label='Reason *'>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder='Why is this shop being suspended?'
                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                />
            </FormField>
            <FormField label='Duration (days, 0 = indefinite)'>
                <input
                    type='number'
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    min={0}
                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                />
            </FormField>
            <button
                disabled={!reason.trim() || loading}
                onClick={() => onSubmit({reason, durationDays: duration})}
                className='w-full py-2.5 bg-yellow-500/20 text-yellow-400 rounded-xl font-medium hover:bg-yellow-500/30 transition-colors disabled:opacity-50'
            >
                {loading ? "Suspending..." : "Suspend Shop"}
            </button>
        </div>
    );
}

// ─── Delete Form ─────────────────────────────────────────
function DeleteShopForm({shop, onSubmit, loading}) {
    const [reason, setReason] = useState("");
    const [confirm, setConfirm] = useState("");
    return (
        <div className='space-y-4'>
            <div className='bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400'>
                This will permanently mark <strong>{shop.shopName}</strong> as
                deleted. This action cannot be easily undone.
            </div>
            <FormField label='Reason *'>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder='Why is this shop being deleted?'
                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                />
            </FormField>
            <FormField label={`Type "${shop.shopName}" to confirm`}>
                <input
                    type='text'
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                />
            </FormField>
            <button
                disabled={
                    !reason.trim() || confirm !== shop.shopName || loading
                }
                onClick={() => onSubmit({reason})}
                className='w-full py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50'
            >
                {loading ? "Deleting..." : "Delete Shop"}
            </button>
        </div>
    );
}

// ─── Reject Form ─────────────────────────────────────────
function RejectForm({shop, onSubmit, loading}) {
    const [reason, setReason] = useState("");
    return (
        <div className='space-y-4'>
            <div className='bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400'>
                Rejecting <strong>{shop.shopName}</strong>. The shop owner will
                be notified.
            </div>
            <FormField label='Rejection Reason * (min 10 characters)'>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder='Explain why this shop registration is being rejected...'
                    className='w-full px-3 py-2 bg-background border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-sm'
                />
            </FormField>
            <button
                disabled={reason.trim().length < 10 || loading}
                onClick={() => onSubmit({rejection_reason: reason})}
                className='w-full py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50'
            >
                {loading ? "Rejecting..." : "Reject Shop"}
            </button>
        </div>
    );
}

// ═════════════════════════════════════════════════════════
// Main AdminShopsTab Component
// ═════════════════════════════════════════════════════════
export function AdminShopsTab() {
    const [shops, setShops] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [toast, setToast] = useState(null);

    // Modals
    const [viewShop, setViewShop] = useState(null);
    const [suspendShop, setSuspendShop] = useState(null);
    const [deleteShop, setDeleteShop] = useState(null);
    const [rejectShop, setRejectShop] = useState(null);

    const showToast = useCallback((msg, type = "success") => {
        setToast({msg, type});
        setTimeout(() => setToast(null), 3000);
    }, []);

    // ── Fetch shops ──
    const fetchShops = useCallback(async () => {
        setLoading(true);
        const res = await api.get(
            `/admin/shops/manage/list?${new URLSearchParams({page, limit: 20, ...(searchQuery && {search: searchQuery}), ...(statusFilter && {status: statusFilter})})}`,
        );
        if (res.error) {
            showToast("Failed to load shops", "error");
        } else {
            const d = res.data?.data || res.data;
            setShops(d.shops || []);
            setPagination(d.pagination || null);
        }
        setLoading(false);
    }, [page, searchQuery, statusFilter, showToast]);

    // ── Fetch stats ──
    const fetchStats = useCallback(async () => {
        const res = await api.get("/admin/shops/manage/stats");
        if (!res.error) setStats(res.data?.data || res.data);
    }, []);

    useEffect(() => {
        fetchShops();
    }, [fetchShops]);
    useEffect(() => {
        fetchStats();
    }, [fetchStats]);
    useEffect(() => {
        setPage(1);
    }, [searchQuery, statusFilter]);

    // ── Actions ──
    const handleApprove = async (shopId, action) => {
        if (action === "REJECT") {
            const shop = shops.find((s) => s.id === shopId);
            setRejectShop(shop || {id: shopId, shopName: "Shop"});
            return;
        }
        setActionLoading(true);
        const res = await api.post(`/admin/shops/${shopId}/approve`, {
            action: "APPROVE",
        });
        if (res.error) {
            showToast(res.error || "Action failed", "error");
        } else {
            showToast("Shop approved successfully!");
            fetchShops();
            fetchStats();
            setViewShop(null);
        }
        setActionLoading(false);
    };

    const handleReject = async (data) => {
        setActionLoading(true);
        const res = await api.post(`/admin/shops/${rejectShop.id}/approve`, {
            action: "REJECT",
            ...data,
        });
        if (res.error) {
            showToast(res.error || "Rejection failed", "error");
        } else {
            showToast("Shop rejected.");
            fetchShops();
            fetchStats();
            setRejectShop(null);
            setViewShop(null);
        }
        setActionLoading(false);
    };

    const handleSuspend = async (data) => {
        setActionLoading(true);
        const res = await api.post(
            `/admin/shops/manage/${suspendShop.id}/suspend`,
            data,
        );
        if (res.error) {
            showToast(res.error || "Suspension failed", "error");
        } else {
            showToast("Shop suspended.");
            fetchShops();
            fetchStats();
            setSuspendShop(null);
        }
        setActionLoading(false);
    };

    const handleUnsuspend = async (shop) => {
        setActionLoading(true);
        const res = await api.post(`/admin/shops/manage/${shop.id}/unsuspend`);
        if (res.error) {
            showToast(res.error || "Failed", "error");
        } else {
            showToast("Shop reactivated.");
            fetchShops();
            fetchStats();
        }
        setActionLoading(false);
    };

    const handleDelete = async (data) => {
        setActionLoading(true);
        const res = await api.delete(`/admin/shops/manage/${deleteShop.id}`, {
            body: data,
        });
        if (res.error) {
            showToast(res.error || "Deletion failed", "error");
        } else {
            showToast("Shop deleted.");
            fetchShops();
            fetchStats();
            setDeleteShop(null);
        }
        setActionLoading(false);
    };

    const overview = stats?.overview || {};

    return (
        <div className='space-y-6'>
            {/* ── Toast ── */}
            {toast && (
                <div
                    className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${toast.type === "error" ? "bg-red-500/90 text-white" : "bg-green-500/90 text-white"}`}
                >
                    {toast.msg}
                </div>
            )}

            {/* ── Stats Bar ── */}
            {stats && (
                <div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3'>
                    <div
                        className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center cursor-pointer hover:border-white/20'
                        onClick={() => setStatusFilter("")}
                    >
                        <p className='text-2xl font-bold text-white'>
                            {overview.total || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>
                            Total Shops
                        </p>
                    </div>
                    <div
                        className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center cursor-pointer hover:border-green-500/30'
                        onClick={() => setStatusFilter("ACTIVE")}
                    >
                        <p className='text-2xl font-bold text-green-400'>
                            {overview.active || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>Active</p>
                    </div>
                    <div
                        className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center cursor-pointer hover:border-blue-500/30'
                        onClick={() => setStatusFilter("EMAIL_VERIFIED")}
                    >
                        <p className='text-2xl font-bold text-blue-400'>
                            {overview.pendingApproval || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>
                            Pending Approval
                        </p>
                    </div>
                    <div
                        className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center cursor-pointer hover:border-yellow-500/30'
                        onClick={() => setStatusFilter("SUSPENDED")}
                    >
                        <p className='text-2xl font-bold text-yellow-400'>
                            {overview.suspended || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>Suspended</p>
                    </div>
                    <div
                        className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center cursor-pointer hover:border-red-500/30'
                        onClick={() => setStatusFilter("REJECTED")}
                    >
                        <p className='text-2xl font-bold text-red-400'>
                            {overview.rejected || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>Rejected</p>
                    </div>
                    <div className='dashboard-card bg-surface rounded-xl p-4 border border-white/10 text-center'>
                        <p className='text-2xl font-bold text-cyan-400'>
                            {stats.growth?.newThisMonth || 0}
                        </p>
                        <p className='text-xs text-text-secondary'>
                            New This Month
                        </p>
                    </div>
                </div>
            )}

            {/* ── Search & Filters ── */}
            <div className='flex flex-col sm:flex-row gap-3'>
                <div className='flex-1 relative'>
                    <input
                        type='text'
                        placeholder='Search shops, owners, licenses...'
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className='w-full pl-12 pr-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none'
                    />
                    <div className='absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary'>
                        <SearchIcon />
                    </div>
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className='px-4 py-3 bg-surface border border-white/10 rounded-xl focus:border-red-500 focus:outline-none text-sm'
                >
                    <option value=''>All Statuses</option>
                    <option value='ACTIVE'>Active</option>
                    <option value='EMAIL_VERIFIED'>Pending Approval</option>
                    <option value='SUSPENDED'>Suspended</option>
                    <option value='REJECTED'>Rejected</option>
                    <option value='CLOSED'>Closed</option>
                </select>
            </div>

            {/* ── Shop List ── */}
            {loading ? (
                <div className='flex justify-center py-16'>
                    <div className='animate-spin w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full' />
                </div>
            ) : shops.length === 0 ? (
                <div className='text-center py-16 text-text-secondary'>
                    <p className='text-4xl mb-3'>🏪</p>
                    <p>No shops found</p>
                </div>
            ) : (
                <div className='bg-surface rounded-2xl border border-white/10 overflow-hidden'>
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='border-b border-white/10 text-left'>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase'>
                                        Shop
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase hidden md:table-cell'>
                                        Owner
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase hidden lg:table-cell'>
                                        Type
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase hidden lg:table-cell'>
                                        Location
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase'>
                                        Status
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase hidden md:table-cell'>
                                        Customers
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase hidden md:table-cell'>
                                        Revenue
                                    </th>
                                    <th className='px-4 py-3 text-xs font-medium text-text-secondary uppercase'>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-white/5'>
                                {shops.map((shop) => (
                                    <tr
                                        key={shop.id}
                                        className='hover:bg-white/[0.02] transition-colors'
                                    >
                                        <td className='px-4 py-3'>
                                            <div className='flex items-center gap-3'>
                                                <div className='w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold shrink-0 overflow-hidden'>
                                                    {shop.logo ? (
                                                        <img
                                                            src={
                                                                shop.logo.startsWith(
                                                                    "http",
                                                                )
                                                                    ? shop.logo
                                                                    : `${SERVER_URL}${shop.logo.startsWith("/") ? "" : "/uploads/"}${shop.logo}`
                                                            }
                                                            alt=''
                                                            className='w-full h-full object-cover'
                                                        />
                                                    ) : (
                                                        "🏪"
                                                    )}
                                                </div>
                                                <div className='min-w-0'>
                                                    <p className='font-medium text-sm truncate'>
                                                        {shop.shopName}
                                                    </p>
                                                    <p className='text-xs text-text-secondary truncate'>
                                                        {shop.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className='px-4 py-3 hidden md:table-cell'>
                                            <p className='text-sm'>
                                                {shop.owner?.name}
                                            </p>
                                            <p className='text-xs text-text-secondary'>
                                                {shop.owner?.phone}
                                            </p>
                                        </td>
                                        <td className='px-4 py-3 hidden lg:table-cell text-sm'>
                                            {shop.shopType?.name || "—"}
                                        </td>
                                        <td className='px-4 py-3 hidden lg:table-cell text-xs text-text-secondary'>
                                            {[
                                                shop.location?.thana,
                                                shop.location?.district,
                                            ]
                                                .filter(Boolean)
                                                .join(", ") || "—"}
                                        </td>
                                        <td className='px-4 py-3'>
                                            <span
                                                className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(shop.status)}`}
                                            >
                                                {shop.status}
                                            </span>
                                        </td>
                                        <td className='px-4 py-3 hidden md:table-cell text-sm'>
                                            {shop.stats?.customers || 0}
                                        </td>
                                        <td className='px-4 py-3 hidden md:table-cell text-sm'>
                                            ৳
                                            {(
                                                shop.stats?.revenue || 0
                                            ).toLocaleString()}
                                        </td>
                                        <td className='px-4 py-3'>
                                            <div className='flex items-center gap-1'>
                                                <button
                                                    onClick={() =>
                                                        setViewShop(shop)
                                                    }
                                                    title='View'
                                                    className='p-1.5 hover:bg-blue-500/20 rounded-lg text-blue-400 transition-colors'
                                                >
                                                    <EyeIcon />
                                                </button>
                                                {shop.status ===
                                                    "EMAIL_VERIFIED" && (
                                                    <button
                                                        onClick={() =>
                                                            handleApprove(
                                                                shop.id,
                                                                "APPROVE",
                                                            )
                                                        }
                                                        title='Approve'
                                                        className='p-1.5 hover:bg-green-500/20 rounded-lg text-green-400 transition-colors'
                                                    >
                                                        <CheckIcon />
                                                    </button>
                                                )}
                                                {shop.status === "ACTIVE" && (
                                                    <button
                                                        onClick={() =>
                                                            setSuspendShop(shop)
                                                        }
                                                        title='Suspend'
                                                        className='p-1.5 hover:bg-yellow-500/20 rounded-lg text-yellow-400 transition-colors text-xs font-bold'
                                                    >
                                                        ⏸
                                                    </button>
                                                )}
                                                {shop.status ===
                                                    "SUSPENDED" && (
                                                    <button
                                                        onClick={() =>
                                                            handleUnsuspend(
                                                                shop,
                                                            )
                                                        }
                                                        title='Unsuspend'
                                                        className='p-1.5 hover:bg-green-500/20 rounded-lg text-green-400 transition-colors text-xs font-bold'
                                                    >
                                                        ▶
                                                    </button>
                                                )}
                                                {shop.status !== "DELETED" && (
                                                    <button
                                                        onClick={() =>
                                                            setDeleteShop(shop)
                                                        }
                                                        title='Delete'
                                                        className='p-1.5 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors'
                                                    >
                                                        <XIcon />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className='flex items-center justify-between px-4 py-3 border-t border-white/10'>
                            <p className='text-xs text-text-secondary'>
                                Showing {(page - 1) * 20 + 1}–
                                {Math.min(page * 20, pagination.total)} of{" "}
                                {pagination.total}
                            </p>
                            <div className='flex gap-1'>
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => p - 1)}
                                    className='px-3 py-1 bg-white/5 rounded-lg text-sm hover:bg-white/10 disabled:opacity-30'
                                >
                                    ← Prev
                                </button>
                                <button
                                    disabled={page >= pagination.totalPages}
                                    onClick={() => setPage((p) => p + 1)}
                                    className='px-3 py-1 bg-white/5 rounded-lg text-sm hover:bg-white/10 disabled:opacity-30'
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── View Detail Modal ── */}
            <Modal
                open={!!viewShop}
                onClose={() => setViewShop(null)}
                title='Shop Details'
                wide
            >
                {viewShop && (
                    <ViewShopContent
                        shopId={viewShop.id}
                        onApprove={handleApprove}
                    />
                )}
            </Modal>

            {/* ── Suspend Modal ── */}
            <Modal
                open={!!suspendShop}
                onClose={() => setSuspendShop(null)}
                title='Suspend Shop'
            >
                {suspendShop && (
                    <SuspendShopForm
                        shop={suspendShop}
                        onSubmit={handleSuspend}
                        loading={actionLoading}
                    />
                )}
            </Modal>

            {/* ── Delete Modal ── */}
            <Modal
                open={!!deleteShop}
                onClose={() => setDeleteShop(null)}
                title='Delete Shop'
            >
                {deleteShop && (
                    <DeleteShopForm
                        shop={deleteShop}
                        onSubmit={handleDelete}
                        loading={actionLoading}
                    />
                )}
            </Modal>

            {/* ── Reject Modal ── */}
            <Modal
                open={!!rejectShop}
                onClose={() => setRejectShop(null)}
                title='Reject Shop'
            >
                {rejectShop && (
                    <RejectForm
                        shop={rejectShop}
                        onSubmit={handleReject}
                        loading={actionLoading}
                    />
                )}
            </Modal>
        </div>
    );
}
