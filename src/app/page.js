

import {Hero} from "@/components/layout/Hero";
import {BankPartners} from "@/components/sections/home/BankPartners";
import {JourneyCards} from "@/components/sections/home/JourneyCards";
import {TextReveal} from "@/components/sections/home/TextReveal";
import {CreditScorePreview} from "@/components/sections/home/CreditScorePreview";
import {Testimonials} from "@/components/sections/home/Testimonials";
import {FAQ} from "@/components/sections/home/FAQ";

export default function Home() {
    return (
        <>
            <Hero />
            <BankPartners />
            <TextReveal />
            <JourneyCards />
            <CreditScorePreview />
            <Testimonials />
            <FAQ />

            <div className='h-screen w-full'>
                <h1>Scroll down to see the Navbar hide and show on scroll.</h1>
            </div>
        </>
    );
}
