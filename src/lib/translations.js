export const translations = {
    en: {
        // Navbar
        nav: {
            home: "Home",
            about: "About",
            features: "Features",
            contact: "Contact",
            login: "Login",
            register: "Register",
        },

        // Hero Section
        hero: {
            trustBadge: "Trusted by",
            trustBadgeUsers: "5,000+",
            trustBadgeSuffix: "users",
            titleLine1: "Your Trust,",
            titleLine2: "Now Bankable",
            subtitle:
                "Transform your daily trust into portable credit. Digital Khata, Credit Score, and Micro-Loan facilities.",
            ctaStart: "Get Started",
            ctaLearn: "Learn More",

            // Stats
            statUsers: "Active Users",
            statShops: "Registered Shops",
            statRepayment: "On-time Repayment",
            statRating: "User Rating",

            // Bottom bar
            digitalKhata: "Digital Khata",
            securePayment: "Secure Payment",
            creditScore: "Credit Score",
            microLoan: "Micro Loan",
            verification: "Verification",
        },

        // Cards
        cards: {
            creditScore: "Credit Score",
            good: "Good - Tier A",
            digitalKhata: "Digital Khata",
            karimStore: "Karim Store",
            payment: "Payment",
            shopVerify: "Shop Verification",
            verified: "Verified",
            rahimGrocery: "Rahim Grocery",
            mirpur: "Mirpur, Dhaka",
            creditLimit: "Credit Limit",
            microLoan: "Micro Loan",
            approved: "Approved",
            bakiSuccess: "Baki Payment Successful!",
        },

        // Preloader
        preloader: {
            tagline: "Your companion in trust.",
        },

        // Bank Partners
        partners: {
            badge: "Trusted Partners",
            title: "Partnered with Leading Banks",
            subtitle:
                "We collaborate with Bangladesh's most trusted financial institutions to bring you secure and reliable services.",
            secure: "Bank-grade Security",
            instant: "Instant Transfers",
            trusted: "15+ Partner Banks",
        },
    },

    bn: {
        // Navbar
        nav: {
            home: "হোম",
            about: "আমাদের সম্পর্কে",
            features: "সুবিধাসমূহ",
            contact: "যোগাযোগ",
            login: "লগইন",
            register: "রেজিস্টার",
        },

        // Hero Section
        hero: {
            trustBadge: "",
            trustBadgeUsers: "৫,০০০+",
            trustBadgeSuffix: "ব্যবহারকারীর বিশ্বাস",
            titleLine1: "বিশ্বাসকে করুন",
            titleLine2: "ব্যাংকযোগ্য",
            subtitle:
                "আপনার প্রতিদিনের সততাকে পোর্টেবল বিশ্বাসে রূপান্তর করুন। ডিজিটাল খাতা, ক্রেডিট স্কোর এবং মাইক্রো-লোন সুবিধা।",
            ctaStart: "শুরু করুন",
            ctaLearn: "আরও জানুন",

            // Stats
            statUsers: "সক্রিয় ব্যবহারকারী",
            statShops: "নিবন্ধিত দোকান",
            statRepayment: "সময়মতো পরিশোধ",
            statRating: "ব্যবহারকারী রেটিং",

            // Bottom bar
            digitalKhata: "ডিজিটাল খাতা",
            securePayment: "নিরাপদ পেমেন্ট",
            creditScore: "ক্রেডিট স্কোর",
            microLoan: "মাইক্রো লোন",
            verification: "যাচাইকরণ",
        },

        // Cards
        cards: {
            creditScore: "ক্রেডিট স্কোর",
            good: "ভালো - Tier A",
            digitalKhata: "ডিজিটাল খাতা",
            karimStore: "করিম স্টোর",
            payment: "পরিশোধ",
            shopVerify: "দোকান যাচাই",
            verified: "যাচাইকৃত",
            rahimGrocery: "রহিম গ্রোসারি",
            mirpur: "মিরপুর, ঢাকা",
            creditLimit: "ক্রেডিট সীমা",
            microLoan: "মাইক্রো লোন",
            approved: "অনুমোদিত",
            bakiSuccess: "বাকি পরিশোধ সফল!",
        },

        // Preloader
        preloader: {
            tagline: "আপনার বিপদে আপনার পাশে",
        },

        // Bank Partners
        partners: {
            badge: "বিশ্বস্ত অংশীদার",
            title: "দেশের শীর্ষ ব্যাংকগুলোর সাথে অংশীদারিত্ব",
            subtitle:
                "বাংলাদেশের সবচেয়ে বিশ্বস্ত আর্থিক প্রতিষ্ঠানগুলোর সাথে আমরা কাজ করি, আপনার জন্য নিরাপদ ও নির্ভরযোগ্য সেবা নিশ্চিত করতে।",
            secure: "ব্যাংক-মানের নিরাপত্তা",
            instant: "তাৎক্ষণিক লেনদেন",
            trusted: "১৫+ অংশীদার ব্যাংক",
        },
    },
};

// Helper function to get nested translation
export function getTranslation(lang, key) {
    const keys = key.split(".");
    let value = translations[lang];
    
    for (const k of keys) {
        if (value && value[k]) {
            value = value[k];
        } else {
            return key; // Return key if translation not found
        }
    }
    
    return value;
}
