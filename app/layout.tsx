import type { Metadata } from "next";
import { Inter_Tight, DM_Mono } from "next/font/google";
import "./globals.css";
import { ScrollToTop } from "./components/ScrollToTop";
import GuidesLoader from "./components/GuidesLoader";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.plainstatedigital.com"),
  title: "Plainstate Digital | AI set up and run for your business",
  description:
    "We find the right AI tools for your business, connect them to what you already use and keep them running. Start with a free 30-minute review.",
  applicationName: "Plainstate Digital",
  openGraph: {
    type: "website",
    siteName: "Plainstate Digital",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body className={`${interTight.variable} ${dmMono.variable} antialiased`}>
        <ScrollToTop />
        {children}
        <GuidesLoader />
      </body>
    </html>
  );
}
