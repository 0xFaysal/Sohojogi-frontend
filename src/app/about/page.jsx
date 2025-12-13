import {AboutHero} from "@/components/sections/about/AboutHero";
import {Mission} from "@/components/sections/about/Mission";
import {Vision} from "@/components/sections/about/Vision";
import {HowItWorks} from "@/components/sections/about/HowItWorks";
import {WhyChooseUs} from "@/components/sections/about/WhyChooseUs";
import {AboutStats} from "@/components/sections/about/AboutStats";
import {ContactCTA} from "@/components/sections/about/ContactCTA";

export default function AboutPage() {
    return (
        <>
            <AboutHero />
            <AboutStats />
            <Mission />
            <Vision />
            <HowItWorks />
            <WhyChooseUs />
            <ContactCTA />
        </>
    );
}
