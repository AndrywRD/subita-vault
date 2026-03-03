import type { Metadata } from "next";
import { Cormorant_Garamond, Space_Grotesk } from "next/font/google";

import { SiteHeader } from "@/components/SiteHeader";

import "./globals.css";

const bodyFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body"
});

const headingFont = Cormorant_Garamond({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-heading"
});

export const metadata: Metadata = {
  title: "SUBITA Vault",
  description: "Arquivo editorial de video"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${bodyFont.variable} ${headingFont.variable}`}>
        <SiteHeader />
        <main className="site-main">
          <div className="page-frame">{children}</div>
        </main>
      </body>
    </html>
  );
}
