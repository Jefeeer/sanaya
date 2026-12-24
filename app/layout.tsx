import type { Metadata, Viewport } from "next";
import { Albert_Sans, Reem_Kufi } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert", display: "swap" });

// Headings: round, drawn-with-a-compass letters that sit well next to the Sanaya logo.
const kufi = Reem_Kufi({ subsets: ["latin"], variable: "--font-kufi", display: "swap" });

const title = "Sanaya Catering | Catering and Events Venue in Tagaytay";
const description =
  "Catering for weddings, debuts and company events in Tagaytay from ₱1,199 per guest, with our own air-conditioned venue. Build your event and see the price as you go.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  keywords: ["catering in Tagaytay", "Tagaytay wedding catering", "Sanaya Events Place", "Tagaytay wedding venue", "debut venue Tagaytay", "corporate events Tagaytay"],
  openGraph: { title, description, url: "/", siteName: "Sanaya Catering", locale: "en_PH", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#fbfbf8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PH" className={`${albert.variable} ${kufi.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
