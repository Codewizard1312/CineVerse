import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CineVerse — Your World. Your Stories. Your Screen.",
    template: "%s | CineVerse",
  },
  description:
    "CineVerse is an intelligent OTT entertainment and streaming platform featuring adaptive HLS video playback, multi-profile personalization, and a TF-IDF recommendation engine.",
  keywords: ["CineVerse", "OTT", "streaming", "HLS", "recommendations", "movies", "TV shows"],
  openGraph: {
    title: "CineVerse — Intelligent OTT Streaming Platform",
    description: "Your World. Your Stories. Your Screen.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} dark antialiased`}>
      <body className="bg-[#080808] text-white min-h-screen flex flex-col selection:bg-[#E50914] selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
