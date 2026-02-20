"use client";

// Icons
const VerifiedIcon = () => (
    <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 20 20'>
        <path
            fillRule='evenodd'
            d='M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
            clipRule='evenodd'
        />
    </svg>
);

const CalendarIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
        />
    </svg>
);

const LocationIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
        />
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
        />
    </svg>
);

const IdCardIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2'
        />
    </svg>
);

const EmailIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
        />
    </svg>
);

const PhoneIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
        />
    </svg>
);

const CreditCardIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
        />
    </svg>
);

const ChartIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
        />
    </svg>
);

const UserIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
        />
    </svg>
);

const HomeIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
        />
    </svg>
);

const BriefcaseIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
        />
    </svg>
);

export function UserDetailsTab({user, getTierColor}) {
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const calculateAge = (dateString) => {
        if (!dateString) return "N/A";
        const today = new Date();
        const birthDate = new Date(dateString);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
            age--;
        }
        return age;
    };

    const maskNID = (nid) => {
        if (!nid) return "N/A";
        return nid.slice(0, 4) + " **** " + nid.slice(-4);
    };

    const getTierBadgeColor = (tier) => {
        const colors = {
            A: "bg-green-500/20 text-green-400 border-green-500/30",
            B: "bg-blue-500/20 text-blue-400 border-blue-500/30",
            C: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
            D: "bg-orange-500/20 text-orange-400 border-orange-500/30",
            F: "bg-red-500/20 text-red-400 border-red-500/30",
        };
        return (
            colors[tier] || "bg-gray-500/20 text-gray-400 border-gray-500/30"
        );
    };

    const getScoreGradient = (score) => {
        if (score >= 750) return "from-green-500 to-emerald-500";
        if (score >= 650) return "from-blue-500 to-cyan-500";
        if (score >= 550) return "from-yellow-500 to-amber-500";
        if (score >= 450) return "from-orange-500 to-red-500";
        return "from-red-500 to-rose-500";
    };

    return (
        <div className='space-y-6 max-w-4xl'>
            {/* Profile Card */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <div className='flex flex-col md:flex-row md:items-start gap-6'>
                    {/* Avatar Section */}
                    <div className='flex flex-col items-center'>
                        <div className='w-24 h-24 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-3xl mb-3'>
                            {user.firstName?.[0]}
                            {user.lastName?.[0]}
                        </div>
                        {user.isVerified && (
                            <div className='flex items-center gap-1 text-green-400 text-sm'>
                                <VerifiedIcon />
                                <span>Verified</span>
                            </div>
                        )}
                    </div>

                    {/* Basic Info */}
                    <div className='flex-1 space-y-4'>
                        <div>
                            <h2 className='text-xl font-bold'>
                                {user.firstName} {user.lastName}
                            </h2>
                            <p className='text-text-secondary text-sm'>
                                Customer Account
                            </p>
                        </div>

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                            <div className='flex items-center gap-3 p-3 bg-surface-alt rounded-xl'>
                                <div className='p-2 bg-purple-500/20 rounded-lg text-purple-400'>
                                    <EmailIcon />
                                </div>
                                <div>
                                    <p className='text-xs text-text-secondary'>
                                        Email Address
                                    </p>
                                    <p className='font-medium text-sm'>
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-3 p-3 bg-surface-alt rounded-xl'>
                                <div className='p-2 bg-blue-500/20 rounded-lg text-blue-400'>
                                    <PhoneIcon />
                                </div>
                                <div>
                                    <p className='text-xs text-text-secondary'>
                                        Phone Number
                                    </p>
                                    <p className='font-medium text-sm'>
                                        {user.phone}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Personal Information */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <UserIcon />
                    Personal Information
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Full Name
                        </p>
                        <p className='font-medium'>
                            {user.firstName} {user.lastName}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Father&apos;s Name
                        </p>
                        <p className='font-medium'>
                            {user.fatherName || "Not provided"}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Mother&apos;s Name
                        </p>
                        <p className='font-medium'>
                            {user.motherName || "Not provided"}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Date of Birth
                        </p>
                        <p className='font-medium'>
                            {formatDate(user.dateOfBirth)}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>Age</p>
                        <p className='font-medium'>
                            {calculateAge(user.dateOfBirth)} years old
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Gender
                        </p>
                        <p className='font-medium'>
                            {user.gender || "Not provided"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <PhoneIcon />
                    Contact Information
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Email Address
                        </p>
                        <p className='font-medium'>{user.email}</p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Primary Phone
                        </p>
                        <p className='font-medium'>{user.phone}</p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Alternate Phone
                        </p>
                        <p className='font-medium'>
                            {user.alternatePhone || "Not provided"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Identity Verification */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <IdCardIcon />
                    Identity Verification
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            National ID (NID)
                        </p>
                        <p className='font-mono font-medium'>
                            {maskNID(user.nid)}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Verification Status
                        </p>
                        <div className='flex items-center gap-2'>
                            {user.isVerified ? (
                                <>
                                    <span className='w-2 h-2 rounded-full bg-green-500'></span>
                                    <span className='font-medium text-green-400'>
                                        Verified
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className='w-2 h-2 rounded-full bg-yellow-500'></span>
                                    <span className='font-medium text-yellow-400'>
                                        Pending
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                    {user.verificationDate && (
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Verified On
                            </p>
                            <p className='font-medium'>
                                {formatDate(user.verificationDate)}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Present Address */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <LocationIcon />
                    Present Address
                </h3>
                {user.presentAddress ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Detailed Address
                            </p>
                            <p className='font-medium'>
                                {user.presentAddress.detailed_address ||
                                    user.presentAddress.house ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Thana/Upazila
                            </p>
                            <p className='font-medium'>
                                {user.presentAddress.thana ||
                                    user.presentAddress.area ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                District
                            </p>
                            <p className='font-medium'>
                                {user.presentAddress.district ||
                                    user.presentAddress.city ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Post Office
                            </p>
                            <p className='font-medium'>
                                {user.presentAddress.post_office ||
                                    user.presentAddress.postCode ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Division
                            </p>
                            <p className='font-medium'>
                                {user.presentAddress.division || "N/A"}
                            </p>
                        </div>
                    </div>
                ) : (
                    <p className='text-text-secondary p-4 bg-surface-alt rounded-xl'>
                        {user.address || "Not provided"}
                    </p>
                )}
            </div>

            {/* Permanent Address */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <HomeIcon />
                    Permanent Address
                </h3>
                {user.permanentAddress ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Detailed Address
                            </p>
                            <p className='font-medium'>
                                {user.permanentAddress.detailed_address ||
                                    user.permanentAddress.house ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Thana/Upazila
                            </p>
                            <p className='font-medium'>
                                {user.permanentAddress.thana ||
                                    user.permanentAddress.area ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                District
                            </p>
                            <p className='font-medium'>
                                {user.permanentAddress.district ||
                                    user.permanentAddress.city ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Post Office
                            </p>
                            <p className='font-medium'>
                                {user.permanentAddress.post_office ||
                                    user.permanentAddress.postCode ||
                                    "N/A"}
                            </p>
                        </div>
                        <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                            <p className='text-xs text-text-secondary mb-1'>
                                Division
                            </p>
                            <p className='font-medium'>
                                {user.permanentAddress.division || "N/A"}
                            </p>
                        </div>
                    </div>
                ) : (
                    <p className='text-text-secondary p-4 bg-surface-alt rounded-xl'>
                        Same as present address
                    </p>
                )}
            </div>

            {/* Occupation & Income */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <BriefcaseIcon />
                    Occupation & Income
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Occupation
                        </p>
                        <p className='font-medium'>
                            {user.occupation || "Not provided"}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Monthly Income
                        </p>
                        <p className='font-medium'>
                            {user.monthlyIncome
                                ? `৳${user.monthlyIncome.toLocaleString()}`
                                : "Not provided"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Account Information */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <CalendarIcon />
                    Account Information
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Account ID
                        </p>
                        <p className='font-mono text-sm'>{user.id}</p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Member Since
                        </p>
                        <p className='font-medium text-sm'>
                            {formatDate(user.joinedDate)}
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl border border-border'>
                        <p className='text-xs text-text-secondary mb-1'>
                            Account Status
                        </p>
                        <div className='flex items-center gap-2'>
                            <span className='w-2 h-2 rounded-full bg-green-500'></span>
                            <span className='font-medium text-sm text-green-400'>
                                Active
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Credit Information */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <CreditCardIcon />
                    Credit Information
                </h3>

                <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                    {/* Credit Score Card */}
                    <div className='p-5 bg-surface-alt rounded-xl border border-border'>
                        <div className='flex items-center justify-between mb-4'>
                            <div>
                                <p className='text-sm text-text-secondary'>
                                    Credit Score
                                </p>
                                <p
                                    className={`text-4xl font-bold bg-linear-to-r ${getScoreGradient(user.creditScore)} bg-clip-text text-transparent`}
                                >
                                    {user.creditScore}
                                </p>
                            </div>
                            <div
                                className={`px-4 py-2 rounded-xl border ${getTierBadgeColor(user.creditTier)}`}
                            >
                                <p className='text-xs mb-0.5'>Credit Tier</p>
                                <p className='text-xl font-bold text-center'>
                                    {user.creditTier}
                                </p>
                            </div>
                        </div>
                        <div className='w-full bg-background rounded-full h-2'>
                            <div
                                className={`h-2 rounded-full bg-linear-to-r ${getScoreGradient(user.creditScore)}`}
                                style={{
                                    width: `${(user.creditScore / 850) * 100}%`,
                                }}
                            />
                        </div>
                        <div className='flex justify-between text-xs text-text-secondary mt-1'>
                            <span>300</span>
                            <span>850</span>
                        </div>
                    </div>

                    {/* Credit Limits */}
                    <div className='p-5 bg-surface-alt rounded-xl border border-border space-y-4'>
                        <div className='flex justify-between items-center'>
                            <span className='text-sm text-text-secondary'>
                                Credit Limit
                            </span>
                            <span className='font-bold'>
                                ৳{(user.creditLimit || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className='flex justify-between items-center'>
                            <span className='text-sm text-text-secondary'>
                                Used Credit
                            </span>
                            <span className='font-bold text-orange-400'>
                                ৳{(user.usedCredit || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className='flex justify-between items-center'>
                            <span className='text-sm text-text-secondary'>
                                Available Credit
                            </span>
                            <span className='font-bold text-green-400'>
                                ৳{(user.availableCredit || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className='pt-2 border-t border-border'>
                            <div className='flex justify-between items-center mb-2'>
                                <span className='text-xs text-text-secondary'>
                                    Usage
                                </span>
                                <span className='text-xs font-medium'>
                                    {user.creditLimit
                                        ? Math.round(
                                              ((user.usedCredit || 0) /
                                                  user.creditLimit) *
                                                  100,
                                          )
                                        : 0}
                                    %
                                </span>
                            </div>
                            <div className='w-full bg-background rounded-full h-2'>
                                <div
                                    className='h-2 rounded-full bg-linear-to-r from-purple-500 to-pink-500'
                                    style={{
                                        width: `${user.creditLimit ? ((user.usedCredit || 0) / user.creditLimit) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment History */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4 flex items-center gap-2'>
                    <ChartIcon />
                    Payment History Summary
                </h3>
                {(() => {
                    const onTime =
                        user.paymentHistory?.onTime ||
                        user.paymentHistory?.on_time ||
                        0;
                    const late =
                        user.paymentHistory?.late ||
                        user.paymentHistory?.late_payments ||
                        0;
                    const missed =
                        user.paymentHistory?.missed ||
                        user.paymentHistory?.missed_payments ||
                        0;
                    const total = onTime + late + missed || 1;
                    return (
                        <>
                            <div className='grid grid-cols-3 gap-4'>
                                <div className='p-4 bg-green-500/10 rounded-xl border border-green-500/20 text-center'>
                                    <p className='text-3xl font-bold text-green-400'>
                                        {onTime}
                                    </p>
                                    <p className='text-sm text-text-secondary mt-1'>
                                        On-Time Payments
                                    </p>
                                </div>
                                <div className='p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20 text-center'>
                                    <p className='text-3xl font-bold text-yellow-400'>
                                        {late}
                                    </p>
                                    <p className='text-sm text-text-secondary mt-1'>
                                        Late Payments
                                    </p>
                                </div>
                                <div className='p-4 bg-red-500/10 rounded-xl border border-red-500/20 text-center'>
                                    <p className='text-3xl font-bold text-red-400'>
                                        {missed}
                                    </p>
                                    <p className='text-sm text-text-secondary mt-1'>
                                        Missed Payments
                                    </p>
                                </div>
                            </div>

                            {/* Payment Performance */}
                            <div className='mt-4 p-4 bg-surface-alt rounded-xl'>
                                <div className='flex justify-between items-center mb-2'>
                                    <span className='text-sm text-text-secondary'>
                                        Payment Performance
                                    </span>
                                    <span className='text-sm font-medium text-green-400'>
                                        {Math.round((onTime / total) * 100)}%
                                        On-Time
                                    </span>
                                </div>
                                <div className='w-full bg-background rounded-full h-3 overflow-hidden flex'>
                                    <div
                                        className='h-3 bg-green-500'
                                        style={{
                                            width: `${(onTime / total) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className='h-3 bg-yellow-500'
                                        style={{
                                            width: `${(late / total) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className='h-3 bg-red-500'
                                        style={{
                                            width: `${(missed / total) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </>
                    );
                })()}
            </div>

            {/* Financial Summary */}
            <div className='dash-element p-6 bg-surface rounded-2xl border border-border'>
                <h3 className='font-semibold mb-4'>Financial Summary</h3>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    <div className='p-4 bg-surface-alt rounded-xl text-center'>
                        <p className='text-2xl font-bold text-purple-400'>
                            ৳{(user.totalPaid || 0).toLocaleString()}
                        </p>
                        <p className='text-xs text-text-secondary mt-1'>
                            Total Paid
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl text-center'>
                        <p className='text-2xl font-bold text-orange-400'>
                            ৳{(user.totalBaki || 0).toLocaleString()}
                        </p>
                        <p className='text-xs text-text-secondary mt-1'>
                            Current Baki
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl text-center'>
                        <p className='text-2xl font-bold text-blue-400'>
                            {user.trustedShops?.length || 0}
                        </p>
                        <p className='text-xs text-text-secondary mt-1'>
                            Trusted Shops
                        </p>
                    </div>
                    <div className='p-4 bg-surface-alt rounded-xl text-center'>
                        <p className='text-2xl font-bold text-green-400'>
                            {user.transactions?.length || 0}
                        </p>
                        <p className='text-xs text-text-secondary mt-1'>
                            Total Transactions
                        </p>
                    </div>
                </div>
            </div>

            {/* Info Notice */}
            <div className='dash-element p-4 bg-blue-500/10 rounded-xl border border-blue-500/20'>
                <div className='flex gap-3'>
                    <div className='p-2 bg-blue-500/20 rounded-lg text-blue-400 h-fit'>
                        <svg
                            className='w-5 h-5'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                            />
                        </svg>
                    </div>
                    <div>
                        <p className='font-medium text-blue-400'>
                            Why can&apos;t I edit my information?
                        </p>
                        <p className='text-sm text-text-secondary mt-1'>
                            For security and verification purposes, personal
                            information can only be changed by contacting our
                            support team with valid documentation (NID copy,
                            proof of address, etc.). This helps protect your
                            account from unauthorized changes and ensures data
                            integrity.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
