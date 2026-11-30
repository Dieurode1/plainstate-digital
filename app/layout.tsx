import type { Metadata } from "next";
import { Inter_Tight, DM_Mono } from "next/font/google";
import "./globals.css";
import { ScrollToTop } from "./components/ScrollToTop";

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
  title: "Plainstate Digital | AI business intelligence",
  description:
    "AI agents and automation that help South Florida businesses understand their numbers and make better decisions.",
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
      </body>
    </html>
  );
}
