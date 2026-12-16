import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

// High-contrast display serif, headings only. One static weight keeps the download small.
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const title = "Sanaya Events Place | Wedding & Events Venue in Tagaytay";
const description =
  "Events place in Tagaytay for weddings, debuts, corporate events and private parties, with catering at the heart of every celebration. 582 Maitim 2nd East, Tagaytay City.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  keywords: ["events place in Tagaytay", "Tagaytay wedding venue", "debut venue Tagaytay", "corporate events Tagaytay", "catering Tagaytay"],
  openGraph: { title, description, url: "/", siteName: "Sanaya Events Place", locale: "en_PH", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PH" className={`${hanken.variable} ${bodoni.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
