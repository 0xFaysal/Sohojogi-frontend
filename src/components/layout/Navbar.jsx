"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {useUIStore} from "@/store/uiStore";
import {useEffect, useState, useRef, useSyncExternalStore} from "react";
import {Logo} from "@/components/common/Logo";
import {useLang} from "@/hooks/useLang";
import {useAuthStore} from "@/store/authStore";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Navbar() {
    const {theme, toggleTheme, isAppReady} = useUIStore();
    const {t, lang, toggleLang} = useLang();
    const {isAuthenticated, user} = useAuthStore();
    const pathname = usePathname();
    const [visible, setVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
    const navRef = useRef(null);

    const navLinks = [
        {href: "/", label: t("nav.home")},
        {href: "/about", label: t("nav.about")},
        {href: "/features", label: t("nav.features")},
        {href: "/contact", label: t("nav.contact")},
    ];

    useGSAP(
        () => {
            if (!isAppReady) return;

            gsap.fromTo(
                navRef.current,
                {y: -100, opacity: 0},
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    onComplete: () => {
                        // Clear GSAP inline styles after animation so CSS classes can take over
                        gsap.set(navRef.current, {clearProps: "y"});
                    },
                },
            );
        },
        {dependencies: [isAppReady], scope: navRef},
    );

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY < 10) {
                setVisible(true);
            } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
                // Only hide after scrolling down past 50px
                setVisible(false);
            } else if (lastScrollY > currentScrollY) {
                // Show when scrolling up
                setVisible(true);
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll, {passive: true});
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    return (
        <nav
            ref={navRef}
            className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
                visible ? "translate-y-0" : "-translate-y-full"
            }`}
            style={{opacity: isAppReady ? 1 : 0}}
        >
            <div className='container mx-auto px-4 py-4'>
                <div className='flex h-14 items-center justify-between px-6 bg-surface/80 backdrop-blur-md rounded-full border border-border'>
                    {/* Logo */}
                    <Logo />

                    {/* Nav Links - Center */}
                    <div className='hidden md:flex items-center gap-8'>
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={
                                    pathname === link.href
                                        ? "text-pink-400 font-medium"
                                        : "text-text-secondary hover:text-fg transition-colors"
                                }
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right side - Auth buttons */}
                    <div className='flex items-center gap-3'>
                        {/* Language Toggle */}
                        <button
                            onClick={toggleLang}
                            className='px-3 py-1.5 rounded-full text-xs font-bold hover:bg-surface-alt transition-colors border border-border'
                            aria-label='Toggle language'
                        >
                            {lang === "bn" ? "EN" : "বাং"}
                        </button>

                        <button
                            onClick={toggleTheme}
                            className='p-2 rounded-full hover:bg-surface-alt transition-colors'
                            aria-label='Toggle theme'
                        >
                            {theme === "light" ? (
                                <svg
                                    className='w-5 h-5'
                                    fill='none'
                                    stroke='currentColor'
                                    viewBox='0 0 24 24'
                                >
                                    <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth={2}
                                        d='M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'
                                    />
                                </svg>
                            ) : (
                                <svg
                                    className='w-5 h-5'
                                    fill='none'
                                    stroke='currentColor'
                                    viewBox='0 0 24 24'
                                >
                                    <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth={2}
                                        d='M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'
                                    />
                                </svg>
                            )}
                        </button>

                        {mounted && isAuthenticated ? (
                            <Link
                                href={`/dashboard/${user?.role === "shop" ? "shop" : user?.role === "bank" ? "bank" : user?.role === "SUPER_ADMIN" || user?.role === "ADMIN" || user?.role === "MODERATOR" ? "admin" : "user"}`}
                                className='gradient-btn px-5 py-2 rounded-full text-white text-sm font-medium'
                            >
                                {t("nav.dashboard")}
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href='/auth?type=login'
                                    className='text-text-secondary hover:text-fg transition-colors hidden sm:block'
                                >
                                    {t("nav.login")}
                                </Link>

                                <Link
                                    href='/auth?type=register'
                                    className='gradient-btn px-5 py-2 rounded-full text-white text-sm font-medium'
                                >
                                    {t("nav.register")}
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
