"use client";

import {Hero} from "@/components/layout/Hero";
import {BankPartners} from "@/components/sections/BankPartners";
import {JourneyCards} from "@/components/sections/JourneyCards";

export default function Home() {
    return (
        <>
            <Hero />
            <BankPartners />
            <JourneyCards />

            <div className='h-screen w-full'>
                <h1>Scroll down to see the Navbar hide and show on scroll.</h1>
            </div>
        </>
    );
}
