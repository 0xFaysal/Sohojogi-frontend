"use client";

import {Hero} from "@/components/layout/Hero";
import {BankPartners} from "@/components/sections/BankPartners";

export default function Home() {
    return (
        <>
            <Hero />
            <BankPartners />

            <div className='h-[100vh] w-full'>
                <h1>Scroll down to see the Navbar hide and show on scroll.</h1>
            </div>
        </>
    );
}
