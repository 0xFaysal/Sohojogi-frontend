import {Inter} from "next/font/google";
import "./globals.css";
import {ThemeProvider} from "@/components/common/ThemeProvider";
import {AppShell} from "@/components/common/AppShell";

const InterFont = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const metadata = {
    title: "Sohojogi",
    description: "Sohojogi - Your trusted platform",
    icons: {
        icon: "/favicon.svg",
        shortcut: "/favicon.svg",
        apple: "/favicon.svg",
    },
};

export default function RootLayout({children}) {
    return (
        <html lang='en' suppressHydrationWarning>
            <body className={`${InterFont.className} antialiased`}>
                <ThemeProvider>
                    <AppShell>{children}</AppShell>
                </ThemeProvider>
            </body>
        </html>
    );
}
