"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/uiStore";

// Register plugins
gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother);

export function SmoothScroll({ children }) {
    const isReady = useUIStore((state) => state.isAppReady);
    const wrapperRef = useRef(null);
    const contentRef = useRef(null);
    const smootherRef = useRef(null);

    useGSAP(() => {
        if (!isReady || !wrapperRef.current || !contentRef.current) return;

        // Premium ScrollSmoother configuration
        smootherRef.current = ScrollSmoother.create({
            wrapper: wrapperRef.current,
            content: contentRef.current,
            
            // Premium smooth feel - higher value = more buttery
            smooth: 2,
            
            // Enable parallax effects with data-speed and data-lag attributes
            effects: true,
            
            // Smooth touch scrolling (premium feel on mobile)
            smoothTouch: 0.1,
            
            // Normalize scroll for consistent behavior
            normalizeScroll: true,
            
            // Prevents issues with mobile keyboard/resize
            ignoreMobileResize: true,
            
            // Speed multiplier (1 = normal, <1 = slower scroll)
            speed: 0.9,
            
            // Custom easing for premium feel
            onUpdate: (self) => {
                // Apply subtle velocity-based effects
                const velocity = self.getVelocity();
                const normalizedVelocity = Math.min(Math.abs(velocity) / 3000, 1);
                
                // Add subtle scale effect to content based on scroll velocity
                gsap.to(contentRef.current, {
                    scale: 1 - normalizedVelocity * 0.005,
                    duration: 0.3,
                    ease: "power2.out",
                    overwrite: "auto",
                });
            },
            
            onStop: () => {
                // Reset scale when scrolling stops
                gsap.to(contentRef.current, {
                    scale: 1,
                    duration: 0.5,
                    ease: "elastic.out(1, 0.5)",
                });
            },
        });

        // Set custom easing for smoother momentum
        ScrollTrigger.config({
            limitCallbacks: true,
            ignoreMobileResize: true,
        });

        // Update ScrollTrigger when smoother is ready
        ScrollTrigger.refresh();

        return () => {
            if (smootherRef.current) {
                smootherRef.current.kill();
                smootherRef.current = null;
            }
        };
    }, { dependencies: [isReady] });

    return (
        <div id="smooth-wrapper" ref={wrapperRef}>
            <div id="smooth-content" ref={contentRef}>
                {children}
            </div>
        </div>
    );
}
