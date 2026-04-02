import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SessionProvider } from "@/components/session-provider";
import { GamificationProvider } from "@/components/gamification-provider";
import { SearchPalette } from "@/components/search-palette";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LearnAnything",
  description: "AI-powered adaptive learning platform",
  manifest: "/manifest.json",
  themeColor: "#a78bfa",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "LearnAnything",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen antialiased">
        <SessionProvider>
          <GamificationProvider>
            {children}
            <SearchPalette />
          </GamificationProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
