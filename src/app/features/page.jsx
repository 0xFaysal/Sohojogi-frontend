import { FeaturesHero } from "@/components/sections/features/FeaturesHero";
import { CoreFeatures } from "@/components/sections/features/CoreFeatures";
import { CreditScoreFeature } from "@/components/sections/features/CreditScoreFeature";
import { DigitalKhata } from "@/components/sections/features/DigitalKhata";
import { HowItWorks } from "@/components/sections/features/HowItWorks";
import { FeaturesCTA } from "@/components/sections/features/FeaturesCTA";

export const metadata = {
    title: "Features - Sohojogi | Digital Khata, Credit Score & Micro-Loans",
    description: "Explore Sohojogi's powerful features: Digital Khata system, transparent credit scoring, instant shop verification, secure payments, and micro-loan facilities.",
};

export default function FeaturesPage() {
    return (
        <>
            <FeaturesHero />
            <CoreFeatures />
            <CreditScoreFeature />
            <DigitalKhata />
            <HowItWorks />
            <FeaturesCTA />
        </>
    );
}
