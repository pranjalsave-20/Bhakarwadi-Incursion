import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "@fontsource-variable/spline-sans-mono/index.css";
import "@fontsource/kalam/400.css";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { LanguageProvider } from "@/providers/language";

export const metadata: Metadata = {
  title: "SkillProof: mark the work, tear off the name",
  description: "Blind, skill-first hiring. Candidates fix real code. Names stay sealed until the marks are locked.",
};
export const viewport: Viewport = { themeColor: "#e6ebf0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <a className="skip" href="#main">Skip to content</a>
          <Suspense fallback={<div className="top" />}><Header /></Suspense>
          <main id="main"><Suspense>{children}</Suspense></main>
        </LanguageProvider>
      </body>
    </html>
  );
}
