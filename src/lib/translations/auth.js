// Auth pages translations (login, register, OTP, forgot/reset password)
const auth = {
    en: {
        auth: {
            // Welcome/Selection
            welcomeTitle: "Welcome to Sohojogi",
            welcomeSubtitle: "Choose how you want to continue",
            login: "Sign In",
            loginDesc:
                "Already have an account? Sign in to access your dashboard.",
            register: "Create Account",
            registerDesc: "New here? Create an account to get started.",
            back: "Back",
            backToOptions: "Back to options",

            // Roles
            roleUser: "Customer",
            roleUserDesc:
                "Access your credit score, manage dues, and apply for loans.",
            roleShop: "Shop Owner",
            roleShopDesc:
                "Manage your digital khata, verify customers, and track payments.",
            roleBank: "Bank Agent",
            roleBankDesc:
                "Review loan applications and manage customer credit reports.",
            roleAdmin: "Administrator",
            roleAdminDesc: "System administration and platform management.",
            registerUserDesc: "Build your credit score and access micro-loans.",
            registerShopDesc: "Digitize your khata and grow your business.",

            // Login Page
            loginAs: "Sign in as",
            selectLoginRole: "Select your account type to continue",
            signIn: "Sign In",
            signInSubtitle: "Enter your credentials to access your account",
            welcomeBack: "Welcome Back!",
            loginSideText:
                "Sign in to access your personalized dashboard and manage your financial trust.",
            feature1: "Track your credit score in real-time",
            feature2: "Manage all your transactions digitally",
            feature3: "Secure and encrypted platform",

            // Register Page
            registerAs: "Register as",
            selectRegisterRole: "Choose your account type",
            registerUserTitle: "Start Your Credit Journey",
            registerUserText:
                "Join thousands of users building their financial trust with Sohojogi.",
            registerShopTitle: "Grow Your Business",
            registerShopText:
                "Digitize your khata and reduce credit risks with our verified platform.",
            userBenefit1: "Build a portable credit score",
            userBenefit2: "Shop on credit at 1000+ stores",
            userBenefit3: "Access micro-loans from partner banks",
            shopBenefit1: "Digital khata management",
            shopBenefit2: "Instant customer verification",
            shopBenefit3: "Reduce bad debt with credit insights",
            bankBenefit1: "Review loan applications",
            bankBenefit2: "Manage customer credit reports",
            bankBenefit3: "Secure banking operations",
            bankNoAccount: "Need an account?",
            adminBenefit1: "Manage users, shops & agents",
            adminBenefit2: "Approve registrations & verifications",
            adminBenefit3: "Platform analytics & reports",
            adminAccessNote:
                "Admin access is restricted. Contact the system administrator if you need help.",

            // Form Fields
            email: "Email Address",
            emailPlaceholder: "your@email.com",
            password: "Password",
            passwordPlaceholder: "Enter your password",
            rememberMe: "Remember me",
            forgotPassword: "Forgot password?",
            firstName: "First Name",
            firstNamePlaceholder: "John",
            lastName: "Last Name",
            lastNamePlaceholder: "Doe",
            phone: "Phone Number",
            confirmPassword: "Confirm Password",
            confirmPasswordPlaceholder: "Re-enter your password",
            nid: "NID Number",
            nidPlaceholder: "Enter your National ID number",
            tinNumber: "TIN Number",
            tinNumberPlaceholder: "Enter your Tax Identification Number",
            optional: "Optional",
            passwordHint: "Minimum 8 characters with letters and numbers",
            name: "Name",
            username: "Username",
            usernamePlaceholder: "Choose a username (4-20 chars)",
            usernameHint:
                "4-20 characters, letters, numbers, and underscore only",
            dateOfBirth: "Date of Birth",
            gender: "Gender",
            selectGender: "Select Gender",
            genderMale: "Male",
            genderFemale: "Female",
            genderOther: "Other",
            // Availability check
            checking: "Checking...",
            available: "Available",
            notAvailable: "Already taken",
            basicInfo: "Basic Information",
            personalDetails: "Personal Details",
            presentAddress: "Present Address",
            permanentAddress: "Permanent Address",
            sameAsPresentAddress: "Same as present address",
            nidVerification: "NID Verification",
            nidNumber: "NID Number",
            nidHint: "Your National ID card number (10 or 17 digits)",
            nidFrontImage: "NID Front Image",
            nidBackImage: "NID Back Image",
            uploadNidFront: "Upload NID Front",
            uploadNidBack: "Upload NID Back",
            division: "Division",
            selectDivision: "Select Division",
            district: "District",
            selectDistrict: "Select District",
            thana: "Thana/Upazila",
            selectThana: "Select Thana/Upazila",
            postOffice: "Post Office",
            selectPostOffice: "Select Post Office",
            detailedAddress: "Detailed Address",
            detailedAddressPlaceholder: "House/Road/Village/Area",
            submit: "Submit",
            submitting: "Submitting...",
            uploadImage: "Upload Image",

            // Shop Fields
            ownerName: "Owner's Full Name",
            ownerNamePlaceholder: "Enter shop owner's name",
            shopName: "Shop Name",
            shopNamePlaceholder: "Enter your shop/business name",
            shopCategory: "Shop Category",
            selectCategory: "Select a category",
            shopAddress: "Shop Address",
            shopAddressPlaceholder:
                "Enter complete shop address with area and city",
            tradeLicense: "Trade License Number",
            tradeLicensePlaceholder: "Enter trade license number",
            categoryGrocery: "Grocery Store",
            categoryPharmacy: "Pharmacy",
            categoryElectronics: "Electronics",
            categoryClothing: "Clothing & Fashion",
            categoryRestaurant: "Restaurant & Food",
            categoryHardware: "Hardware Store",
            categoryOther: "Other",
            shopTypeOther: "Shop Type",
            shopTypeOtherPlaceholder: "Please specify your shop type",
            categoryVegetables: "Vegetables",
            shopEmail: "Shop Email",
            shopEmailPlaceholder: "Enter shop email",
            shopPassword: "Password",
            shopPhone: "Shop Phone",
            ownerAndDocuments: "Owner & Documents",
            ownerUsername: "Owner Username",
            ownerUsernamePlaceholder: "Enter verified user account username",
            ownerUsernameHint: "Must be an existing verified user account",
            tinCertificate: "TIN Certificate",
            tradeLicenseImage: "Trade License",
            shopPrerequisite:
                "The shop owner must have a verified user account before registering a shop.",

            // Steps
            step: "Step",
            personalInfo: "Personal Information",
            securityInfo: "Security Setup",
            confirmDetails: "Confirm Details",
            ownerInfo: "Owner Information",
            shopInfo: "Shop Details",
            next: "Next",
            createAccount: "Create Account",
            creating: "Creating...",
            signingIn: "Signing in...",

            // Terms
            agreeTerms: "I agree to the",
            termsLink: "Terms of Service",
            and: "and",
            privacyLink: "Privacy Policy",
            terms1: "By continuing, you agree to our",
            terms2: "and",

            // Other
            orContinueWith: "or continue with",
            noAccount: "Don't have an account?",
            haveAccount: "Already have an account?",

            // Errors
            errorRequired: "Please fill in all required fields",
            errorPasswordMatch: "Passwords do not match",
            errorPasswordLength: "Password must be at least 8 characters",
            errorTerms: "Please agree to the terms and conditions",
            errorInvalidEmail: "Please enter a valid email address",
            errorInvalidPhone:
                "Please enter a valid Bangladeshi phone number (e.g. 01712345678)",
            errorInvalidNID:
                "Please enter a valid NID number (numbers only, min 10 digits)",
            errorInvalidTIN:
                "Please enter a valid TIN number (numbers only, min 9 digits)",
            errorImageType: "Only JPG/PNG images are allowed",
            errorImageSize: "Image must be less than 5MB",
            errorFirstNameMin: "First name must be at least 2 characters",
            errorLastNameMin: "Last name must be at least 2 characters",
            errorInvalidUsername:
                "Username must be 4-20 characters, alphanumeric or underscore",
            errorPasswordWeak:
                "Password must be 8+ chars with uppercase, number, and special character",
            errorAgeMin: "You must be at least 18 years old",
            errorAddressRequired: "All present address fields are required",
            errorDetailedAddressMin:
                "Detailed address must be at least 10 characters",
            errorPermanentAddressRequired:
                "All permanent address fields are required",
            errorNidFrontRequired: "NID front image is required",
            errorNidBackRequired: "NID back image is required",
            errorRegistration: "Registration failed",
            errorNetwork: "Network error. Please try again.",
            errorInvalidResetLink:
                "Invalid reset link. Please request a new password reset.",
            errorShopNameMin: "Shop name must be at least 3 characters",
            errorShopAddressMin: "Shop address must be at least 10 characters",
            errorTinCertRequired: "TIN certificate image is required",
            errorTradeLicenseImageRequired: "Trade license image is required",
            errorInvalidTradeLicense:
                "Trade license must be 5-50 alphanumeric characters or hyphens",
            errorDetailedAddress:
                "Detailed address must be at least 10 characters",
            ownerNotFound: "No verified user found with this username",
            ownerFound: "Verified user found",
            loading: "Loading...",

            // OTP Verification
            verifyAccount: "Verify Your Account",
            verifyIdentity: "Verify Your Identity",
            twoFactorAuth: "Two-Factor Authentication",
            otpSentTo: "We've sent a verification code to",
            secureVerification: "Secure Verification",
            otpSecurityText:
                "Your security is our priority. We use industry-standard encryption to protect your account.",
            otpFeature1: "Bank-grade encryption",
            otpFeature2: "Code expires in 5 minutes",
            otpFeature3: "One-time use code",
            enterOtp: "Enter the 6-digit verification code",
            resendIn: "Resend code in",
            resendOtp: "Resend verification code",
            verifyOtp: "Verify Code",
            verifying: "Verifying...",
            otpIncomplete: "Please enter all 6 digits",
            otpResent: "A new verification code has been sent!",
            didntReceiveOtp: "Didn't receive the code?",
            contactSupport: "Contact Support",

            // Shop approval
            shopPendingTitle: "Email Verified — Awaiting Approval",
            shopPendingText:
                "Your shop email has been verified. An admin will review and approve your registration within 24-48 hours. You'll be notified by email once approved.",
            verifiedSuccess:
                "Account verified successfully! You can now sign in.",

            // Forgot Password
            forgotPasswordTitle: "Forgot Password?",
            forgotPasswordSideText:
                "Don't worry! It happens. We'll help you reset your password securely.",
            forgotStep1: "Enter your email address",
            forgotStep2: "Verify with OTP code",
            forgotStep3: "Create new password",
            backToLogin: "Back to login",
            forgotPasswordHeading: "Reset Password",
            forgotPasswordSubtitle:
                "Enter your email and we'll send you a verification code",
            forgotPasswordEmailHint:
                "We'll send a verification code to this email",
            sendResetCode: "Send Verification Code",
            sending: "Sending...",
            or: "or",
            rememberPassword: "I remember my password",
            createNewAccount: "Create a new account",
            needHelp: "Need help?",

            // Reset Password
            createNewPassword: "Create New Password",
            resetPasswordSideText:
                "Choose a strong password to protect your account. We recommend using a mix of letters, numbers, and symbols.",
            passwordTip1: "At least 8 characters long",
            passwordTip2: "Mix of uppercase & lowercase",
            passwordTip3: "Include numbers & symbols",
            resetPasswordHeading: "Set New Password",
            resetPasswordSubtitle: "Create a strong password for your account",
            newPassword: "New Password",
            newPasswordPlaceholder: "Enter your new password",
            confirmNewPassword: "Confirm New Password",
            confirmNewPasswordPlaceholder: "Re-enter your new password",
            passwordStrength: "Password strength",
            strengthVeryWeak: "Very Weak",
            strengthWeak: "Weak",
            strengthFair: "Fair",
            strengthGood: "Good",
            strengthStrong: "Strong",
            passwordsMatch: "Passwords match",
            resetPassword: "Reset Password",
            resetting: "Resetting...",
            passwordResetSuccess: "Password Reset Successful!",
            passwordResetSuccessText:
                "Your password has been reset successfully. You can now login with your new password.",
            goToLogin: "Go to Login",
        },
    },
    bn: {
        auth: {
            // Welcome/Selection
            welcomeTitle: "সহযোগীতে স্বাগতম",
            welcomeSubtitle: "কীভাবে চালিয়ে যেতে চান তা বেছে নিন",
            login: "সাইন ইন",
            loginDesc:
                "ইতিমধ্যে অ্যাকাউন্ট আছে? আপনার ড্যাশবোর্ড অ্যাক্সেস করতে সাইন ইন করুন।",
            register: "অ্যাকাউন্ট তৈরি",
            registerDesc: "নতুন এখানে? শুরু করতে একটি অ্যাকাউন্ট তৈরি করুন।",
            back: "পিছনে",
            backToOptions: "অপশনে ফিরে যান",

            // Roles
            roleUser: "গ্রাহক",
            roleUserDesc:
                "আপনার ক্রেডিট স্কোর দেখুন, বাকি পরিচালনা করুন এবং ঋণের জন্য আবেদন করুন।",
            roleShop: "দোকান মালিক",
            roleShopDesc:
                "আপনার ডিজিটাল খাতা পরিচালনা করুন, গ্রাহক যাচাই করুন এবং পেমেন্ট ট্র্যাক করুন।",
            roleBank: "ব্যাংক এজেন্ট",
            roleBankDesc:
                "ঋণ আবেদন পর্যালোচনা করুন এবং গ্রাহক ক্রেডিট রিপোর্ট পরিচালনা করুন।",
            roleAdmin: "প্রশাসক",
            roleAdminDesc: "সিস্টেম প্রশাসন এবং প্ল্যাটফর্ম ব্যবস্থাপনা।",
            registerUserDesc:
                "আপনার ক্রেডিট স্কোর তৈরি করুন এবং মাইক্রো-লোন পান।",
            registerShopDesc: "আপনার খাতা ডিজিটাল করুন এবং ব্যবসা বাড়ান।",

            // Login Page
            loginAs: "হিসেবে সাইন ইন",
            selectLoginRole:
                "চালিয়ে যেতে আপনার অ্যাকাউন্টের ধরন নির্বাচন করুন",
            signIn: "সাইন ইন",
            signInSubtitle: "আপনার অ্যাকাউন্ট অ্যাক্সেস করতে আপনার তথ্য দিন",
            welcomeBack: "স্বাগতম!",
            loginSideText:
                "আপনার ব্যক্তিগত ড্যাশবোর্ড অ্যাক্সেস করতে এবং আপনার আর্থিক বিশ্বাস পরিচালনা করতে সাইন ইন করুন।",
            feature1: "রিয়েল-টাইমে আপনার ক্রেডিট স্কোর ট্র্যাক করুন",
            feature2: "আপনার সব লেনদেন ডিজিটালি পরিচালনা করুন",
            feature3: "নিরাপদ এবং এনক্রিপ্টেড প্ল্যাটফর্ম",

            // Register Page
            registerAs: "হিসেবে রেজিস্টার",
            selectRegisterRole: "আপনার অ্যাকাউন্টের ধরন বেছে নিন",
            registerUserTitle: "আপনার ক্রেডিট যাত্রা শুরু করুন",
            registerUserText:
                "হাজার হাজার ব্যবহারকারীর সাথে যোগ দিন যারা সহযোগীতে তাদের আর্থিক বিশ্বাস তৈরি করছে।",
            registerShopTitle: "আপনার ব্যবসা বাড়ান",
            registerShopText:
                "আমাদের যাচাইকৃত প্ল্যাটফর্মে আপনার খাতা ডিজিটাল করুন এবং ক্রেডিট ঝুঁকি কমান।",
            userBenefit1: "একটি বহনযোগ্য ক্রেডিট স্কোর তৈরি করুন",
            userBenefit2: "১০০০+ দোকানে ধারে কেনাকাটা করুন",
            userBenefit3: "অংশীদার ব্যাংক থেকে মাইক্রো-লোন পান",
            shopBenefit1: "ডিজিটাল খাতা ব্যবস্থাপনা",
            shopBenefit2: "তাৎক্ষণিক গ্রাহক যাচাইকরণ",
            shopBenefit3: "ক্রেডিট ইনসাইট দিয়ে খারাপ ঋণ কমান",
            bankBenefit1: "ঋণ আবেদন পর্যালোচনা করুন",
            bankBenefit2: "গ্রাহকের ক্রেডিট রিপোর্ট পরিচালনা করুন",
            bankBenefit3: "নিরাপদ ব্যাংকিং কার্যক্রম",
            bankNoAccount: "অ্যাকাউন্ট দরকার?",
            adminBenefit1: "ব্যবহারকারী, দোকান ও এজেন্ট পরিচালনা",
            adminBenefit2: "নিবন্ধন ও যাচাইকরণ অনুমোদন",
            adminBenefit3: "প্ল্যাটফর্ম বিশ্লেষণ ও প্রতিবেদন",
            adminAccessNote:
                "অ্যাডমিন অ্যাক্সেস সীমিত। সাহায্যের প্রয়োজন হলে সিস্টেম প্রশাসকের সাথে যোগাযোগ করুন।",

            // Form Fields
            email: "ইমেইল ঠিকানা",
            emailPlaceholder: "your@email.com",
            password: "পাসওয়ার্ড",
            passwordPlaceholder: "আপনার পাসওয়ার্ড দিন",
            rememberMe: "মনে রাখুন",
            forgotPassword: "পাসওয়ার্ড ভুলে গেছেন?",
            firstName: "নামের প্রথম অংশ",
            firstNamePlaceholder: "রহিম",
            lastName: "নামের শেষ অংশ",
            lastNamePlaceholder: "উদ্দিন",
            phone: "ফোন নম্বর",
            confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন",
            confirmPasswordPlaceholder: "পুনরায় পাসওয়ার্ড দিন",
            nid: "এনআইডি নম্বর",
            nidPlaceholder: "আপনার জাতীয় পরিচয়পত্র নম্বর দিন",
            tinNumber: "টিআইএন নম্বর",
            tinNumberPlaceholder: "আপনার কর শনাক্তকরণ নম্বর দিন",
            optional: "ঐচ্ছিক",
            passwordHint: "ন্যূনতম ৮ অক্ষর, অক্ষর এবং সংখ্যা সহ",
            name: "নাম",
            username: "ইউজারনেম",
            usernamePlaceholder: "একটি ইউজারনেম বেছে নিন (৪-২০ অক্ষর)",
            usernameHint: "৪-২০ অক্ষর, অক্ষর, সংখ্যা এবং আন্ডারস্কোর",
            dateOfBirth: "জন্ম তারিখ",
            gender: "লিঙ্গ",
            selectGender: "লিঙ্গ নির্বাচন করুন",
            genderMale: "পুরুষ",
            genderFemale: "মহিলা",
            genderOther: "অন্যান্য",
            // Availability check
            checking: "পরীক্ষা করা হচ্ছে...",
            available: "উপলব্ধ",
            notAvailable: "ইতিমধ্যে ব্যবহৃত",
            basicInfo: "মৌলিক তথ্য",
            personalDetails: "ব্যক্তিগত বিবরণ",
            presentAddress: "বর্তমান ঠিকানা",
            permanentAddress: "স্থায়ী ঠিকানা",
            sameAsPresentAddress: "বর্তমান ঠিকানার মতো",
            nidVerification: "এনআইডি যাচাইকরণ",
            nidNumber: "এনআইডি নম্বর",
            nidHint: "আপনার জাতীয় পরিচয়পত্র নম্বর (১০ বা ১৭ সংখ্যা)",
            nidFrontImage: "এনআইডি সামনের ছবি",
            nidBackImage: "এনআইডি পেছনের ছবি",
            uploadNidFront: "এনআইডি সামনের ছবি আপলোড",
            uploadNidBack: "এনআইডি পেছনের ছবি আপলোড",
            division: "বিভাগ",
            selectDivision: "বিভাগ নির্বাচন করুন",
            district: "জেলা",
            selectDistrict: "জেলা নির্বাচন করুন",
            thana: "থানা/উপজেলা",
            selectThana: "থানা/উপজেলা নির্বাচন করুন",
            postOffice: "পোস্ট অফিস",
            selectPostOffice: "পোস্ট অফিস নির্বাচন করুন",
            detailedAddress: "বিস্তারিত ঠিকানা",
            detailedAddressPlaceholder: "বাড়ি/রাস্তা/গ্রাম/এলাকা",
            submit: "জমা দিন",
            submitting: "জমা হচ্ছে...",
            uploadImage: "ছবি আপলোড করুন",

            // Shop Fields
            ownerName: "মালিকের পুরো নাম",
            ownerNamePlaceholder: "দোকান মালিকের নাম দিন",
            shopName: "দোকানের নাম",
            shopNamePlaceholder: "আপনার দোকান/ব্যবসার নাম দিন",
            shopCategory: "দোকানের ক্যাটাগরি",
            selectCategory: "একটি ক্যাটাগরি নির্বাচন করুন",
            shopAddress: "দোকানের ঠিকানা",
            shopAddressPlaceholder:
                "এলাকা এবং শহর সহ সম্পূর্ণ দোকানের ঠিকানা দিন",
            tradeLicense: "ট্রেড লাইসেন্স নম্বর",
            tradeLicensePlaceholder: "ট্রেড লাইসেন্স নম্বর দিন",
            categoryGrocery: "মুদি দোকান",
            categoryPharmacy: "ফার্মেসি",
            categoryElectronics: "ইলেকট্রনিক্স",
            categoryClothing: "পোশাক ও ফ্যাশন",
            categoryRestaurant: "রেস্তোরাঁ ও খাবার",
            categoryHardware: "হার্ডওয়্যার দোকান",
            categoryOther: "অন্যান্য",
            shopTypeOther: "দোকানের ধরন",
            shopTypeOtherPlaceholder: "অনুগ্রহ করে আপনার দোকানের ধরন লিখুন",
            categoryVegetables: "শাকসবজি",
            shopEmail: "দোকানের ইমেইল",
            shopEmailPlaceholder: "দোকানের ইমেইল দিন",
            shopPassword: "পাসওয়ার্ড",
            shopPhone: "দোকানের ফোন",
            ownerAndDocuments: "মালিক ও ডকুমেন্টস",
            ownerUsername: "মালিকের ইউজারনেম",
            ownerUsernamePlaceholder:
                "যাচাইকৃত ব্যবহারকারী অ্যাকাউন্টের ইউজারনেম দিন",
            ownerUsernameHint:
                "একটি বিদ্যমান যাচাইকৃত ব্যবহারকারী অ্যাকাউন্ট হতে হবে",
            tinCertificate: "টিআইএন সার্টিফিকেট",
            tradeLicenseImage: "ট্রেড লাইসেন্স",
            shopPrerequisite:
                "দোকান রেজিস্ট্রেশনের আগে মালিকের একটি যাচাইকৃত ব্যবহারকারী অ্যাকাউন্ট থাকতে হবে।",

            // Steps
            step: "ধাপ",
            personalInfo: "ব্যক্তিগত তথ্য",
            securityInfo: "নিরাপত্তা সেটআপ",
            confirmDetails: "বিবরণ নিশ্চিত করুন",
            ownerInfo: "মালিকের তথ্য",
            shopInfo: "দোকানের বিবরণ",
            next: "পরবর্তী",
            createAccount: "অ্যাকাউন্ট তৈরি করুন",
            creating: "তৈরি হচ্ছে...",
            signingIn: "সাইন ইন হচ্ছে...",

            // Terms
            agreeTerms: "আমি সম্মত",
            termsLink: "সেবার শর্তাবলী",
            and: "এবং",
            privacyLink: "গোপনীয়তা নীতি",
            terms1: "চালিয়ে যাওয়ার মাধ্যমে, আপনি আমাদের সম্মত হচ্ছেন",
            terms2: "এবং",

            // Other
            orContinueWith: "অথবা এর মাধ্যমে চালিয়ে যান",
            noAccount: "অ্যাকাউন্ট নেই?",
            haveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",

            // Errors
            errorRequired: "অনুগ্রহ করে সব প্রয়োজনীয় ক্ষেত্র পূরণ করুন",
            errorPasswordMatch: "পাসওয়ার্ড মিলছে না",
            errorPasswordLength: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষর হতে হবে",
            errorTerms: "অনুগ্রহ করে শর্তাবলীতে সম্মত হন",
            errorInvalidEmail: "অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা দিন",
            errorInvalidPhone:
                "অনুগ্রহ করে একটি সঠিক বাংলাদেশী ফোন নম্বর দিন (যেমন ০১৭১২৩৪৫৬৭৮)",
            errorInvalidNID:
                "অনুগ্রহ করে একটি বৈধ এনআইডি নম্বর দিন (শুধু সংখ্যা, ন্যূনতম ১০ অঙ্ক)",
            errorInvalidTIN:
                "অনুগ্রহ করে একটি বৈধ টিআইএন নম্বর দিন (শুধু সংখ্যা, ন্যূনতম ৯ অঙ্ক)",
            errorImageType: "শুধুমাত্র JPG/PNG ছবি অনুমোদিত",
            errorImageSize: "ছবি ৫MB এর কম হতে হবে",
            errorFirstNameMin: "নামের প্রথম অংশ কমপক্ষে ২ অক্ষর হতে হবে",
            errorLastNameMin: "নামের শেষ অংশ কমপক্ষে ২ অক্ষর হতে হবে",
            errorInvalidUsername:
                "ইউজারনেম ৪-২০ অক্ষর, বর্ণসংখ্যাত্মক বা আন্ডারস্কোর হতে হবে",
            errorPasswordWeak:
                "পাসওয়ার্ড ৮+ অক্ষর, বড় হাতের অক্ষর, সংখ্যা এবং বিশেষ চিহ্ন সহ হতে হবে",
            errorAgeMin: "আপনার বয়স কমপক্ষে ১৮ বছর হতে হবে",
            errorAddressRequired: "সকল বর্তমান ঠিকানা ক্ষেত্র পূরণ করুন",
            errorDetailedAddressMin:
                "বিস্তারিত ঠিকানা কমপক্ষে ১০ অক্ষর হতে হবে",
            errorPermanentAddressRequired:
                "সকল স্থায়ী ঠিকানা ক্ষেত্র পূরণ করুন",
            errorNidFrontRequired: "এনআইডি সামনের ছবি প্রয়োজন",
            errorNidBackRequired: "এনআইডি পেছনের ছবি প্রয়োজন",
            errorRegistration: "রেজিস্ট্রেশন ব্যর্থ হয়েছে",
            errorNetwork: "নেটওয়ার্ক ত্রুটি। আবার চেষ্টা করুন।",
            errorInvalidResetLink:
                "অবৈধ রিসেট লিঙ্ক। অনুগ্রহ করে নতুন পাসওয়ার্ড রিসেট অনুরোধ করুন।",
            errorShopNameMin: "দোকানের নাম কমপক্ষে ৩ অক্ষর হতে হবে",
            errorShopAddressMin: "দোকানের ঠিকানা কমপক্ষে ১০ অক্ষর হতে হবে",
            errorTinCertRequired: "টিআইএন সার্টিফিকেটের ছবি প্রয়োজন",
            errorTradeLicenseImageRequired: "ট্রেড লাইসেন্সের ছবি প্রয়োজন",
            errorInvalidTradeLicense:
                "ট্রেড লাইসেন্স ৫-৫০ আলফানিউমেরিক অক্ষর বা হাইফেন হতে হবে",
            errorDetailedAddress: "বিস্তারিত ঠিকানা কমপক্ষে ১০ অক্ষর হতে হবে",
            ownerNotFound:
                "এই ইউজারনেমে কোনো যাচাইকৃত ব্যবহারকারী পাওয়া যায়নি",
            ownerFound: "যাচাইকৃত ব্যবহারকারী পাওয়া গেছে",
            loading: "লোড হচ্ছে...",

            // OTP Verification
            verifyAccount: "আপনার অ্যাকাউন্ট যাচাই করুন",
            verifyIdentity: "আপনার পরিচয় যাচাই করুন",
            twoFactorAuth: "দুই-স্তরীয় যাচাইকরণ",
            otpSentTo: "আমরা একটি যাচাইকরণ কোড পাঠিয়েছি",
            secureVerification: "নিরাপদ যাচাইকরণ",
            otpSecurityText:
                "আপনার নিরাপত্তা আমাদের অগ্রাধিকার। আমরা আপনার অ্যাকাউন্ট সুরক্ষিত রাখতে শিল্প-মানের এনক্রিপশন ব্যবহার করি।",
            otpFeature1: "ব্যাংক-গ্রেড এনক্রিপশন",
            otpFeature2: "কোড ৫ মিনিটে মেয়াদ শেষ",
            otpFeature3: "একবার ব্যবহারযোগ্য কোড",
            enterOtp: "৬-সংখ্যার যাচাইকরণ কোড লিখুন",
            resendIn: "পুনরায় পাঠাতে অপেক্ষা করুন",
            resendOtp: "যাচাইকরণ কোড পুনরায় পাঠান",
            verifyOtp: "কোড যাচাই করুন",
            verifying: "যাচাই হচ্ছে...",
            otpIncomplete: "অনুগ্রহ করে সব ৬টি অঙ্ক লিখুন",
            otpResent: "একটি নতুন যাচাইকরণ কোড পাঠানো হয়েছে!",
            didntReceiveOtp: "কোড পাননি?",
            contactSupport: "সাপোর্টে যোগাযোগ করুন",

            // Shop approval
            shopPendingTitle: "ইমেইল যাচাই সম্পন্ন — অনুমোদনের অপেক্ষায়",
            shopPendingText:
                "আপনার দোকানের ইমেইল যাচাই হয়েছে। একজন অ্যাডমিন ২৪-৪৮ ঘণ্টার মধ্যে আপনার রেজিস্ট্রেশন পর্যালোচনা ও অনুমোদন করবেন। অনুমোদিত হলে আপনাকে ইমেইলে জানানো হবে।",
            verifiedSuccess:
                "অ্যাকাউন্ট সফলভাবে যাচাই হয়েছে! আপনি এখন সাইন ইন করতে পারেন।",

            // Forgot Password
            forgotPasswordTitle: "পাসওয়ার্ড ভুলে গেছেন?",
            forgotPasswordSideText:
                "চিন্তা করবেন না! এটা হয়। আমরা আপনাকে নিরাপদে পাসওয়ার্ড রিসেট করতে সাহায্য করব।",
            forgotStep1: "আপনার ইমেইল ঠিকানা দিন",
            forgotStep2: "OTP কোড দিয়ে যাচাই করুন",
            forgotStep3: "নতুন পাসওয়ার্ড তৈরি করুন",
            backToLogin: "লগইনে ফিরে যান",
            forgotPasswordHeading: "পাসওয়ার্ড রিসেট করুন",
            forgotPasswordSubtitle:
                "আপনার ইমেইল দিন এবং আমরা আপনাকে একটি যাচাইকরণ কোড পাঠাব",
            forgotPasswordEmailHint: "আমরা এই ইমেইলে একটি যাচাইকরণ কোড পাঠাব",
            sendResetCode: "যাচাইকরণ কোড পাঠান",
            sending: "পাঠানো হচ্ছে...",
            or: "অথবা",
            rememberPassword: "আমার পাসওয়ার্ড মনে আছে",
            createNewAccount: "নতুন অ্যাকাউন্ট তৈরি করুন",
            needHelp: "সাহায্য দরকার?",

            // Reset Password
            createNewPassword: "নতুন পাসওয়ার্ড তৈরি করুন",
            resetPasswordSideText:
                "আপনার অ্যাকাউন্ট সুরক্ষিত রাখতে একটি শক্তিশালী পাসওয়ার্ড বেছে নিন। অক্ষর, সংখ্যা এবং চিহ্নের মিশ্রণ ব্যবহার করার পরামর্শ দেওয়া হচ্ছে।",
            passwordTip1: "কমপক্ষে ৮ অক্ষর",
            passwordTip2: "বড় ও ছোট হাতের অক্ষর",
            passwordTip3: "সংখ্যা ও চিহ্ন যোগ করুন",
            resetPasswordHeading: "নতুন পাসওয়ার্ড সেট করুন",
            resetPasswordSubtitle:
                "আপনার অ্যাকাউন্টের জন্য একটি শক্তিশালী পাসওয়ার্ড তৈরি করুন",
            newPassword: "নতুন পাসওয়ার্ড",
            newPasswordPlaceholder: "আপনার নতুন পাসওয়ার্ড দিন",
            confirmNewPassword: "পাসওয়ার্ড নিশ্চিত করুন",
            confirmNewPasswordPlaceholder: "পুনরায় পাসওয়ার্ড দিন",
            passwordStrength: "পাসওয়ার্ডের শক্তি",
            strengthVeryWeak: "খুব দুর্বল",
            strengthWeak: "দুর্বল",
            strengthFair: "মোটামুটি",
            strengthGood: "ভালো",
            strengthStrong: "শক্তিশালী",
            passwordsMatch: "পাসওয়ার্ড মিলছে",
            resetPassword: "পাসওয়ার্ড রিসেট করুন",
            resetting: "রিসেট হচ্ছে...",
            passwordResetSuccess: "পাসওয়ার্ড সফলভাবে রিসেট হয়েছে!",
            passwordResetSuccessText:
                "আপনার পাসওয়ার্ড সফলভাবে রিসেট হয়েছে। এখন আপনি নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।",
            goToLogin: "লগইনে যান",
        },
    },
};

export default auth;
