import type { Metadata } from "next";
import { Bricolage_Grotesque, Fraunces } from "next/font/google";

import "@/app/globals.css";
import { SiteHeader } from "@/components/site-header";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-sans"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif"
});

export const metadata: Metadata = {
  title: "SliceMatic",
  description: "Pizza ordering for SliceMatic in New Ashok Nagar."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${fraunces.variable}`}>
      <body className="min-h-screen font-sans">
        <SiteHeader />
        <main>{children}</main>
      </body>
    </html>
  );
}
