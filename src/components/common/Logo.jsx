"use client";

import Link from "next/link";

export function Logo({ size = "default" }) {
    const sizes = {
        small: "text-lg",
        default: "text-xl",
        large: "text-2xl",
    };

    return (
        <Link href="/" className="flex items-center gap-1 group">
            {/* Icon */}
            <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-pink flex items-center justify-center transform group-hover:scale-105 transition-transform">
                    <span className="text-white font-bold text-sm">স</span>
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-accent to-pink blur-md opacity-40 -z-10" />
            </div>
            
            {/* Text */}
            <span 
                className={`${sizes[size]} font-bold tracking-tight ml-1`}
                style={{ fontFamily: "var(--font-logo)" }}
            >
                <span className="text-fg">সহ</span>
                <span className="gradient-text">যোগী</span>
            </span>
        </Link>
    );
}
