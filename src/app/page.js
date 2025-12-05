"use client";

import {Hero} from "@/components/layout/Hero";

export default function Home() {
    return (
        <>
            <Hero />
            <div className='h-[200vh] w-full'>
                <h1>Scroll down to see the Navbar hide and show on scroll.</h1>
            </div>
        </>
    );
}
