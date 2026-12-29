import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "@fontsource-variable/spline-sans-mono/index.css";
import "@fontsource/kalam/400.css";
import "./globals.css";
import { Filling } from "@/components/ui/filling";
import { LanguageProvider } from "@/providers/language";

export const metadata: Metadata = {
  title: { default: "SkillProof: mark the work, tear off the name", template: "%s | SkillProof" },
  description: "Blind, skill-first hiring. Candidates fix real code. Names stay sealed until the marks are locked.",
};
export const viewport: Viewport = { themeColor: "#e6ebf0" };

// Runs before paint, so the opening plays once per tab and never flashes on a later visit.
const SKIP_INTRO = `try{if(sessionStorage.getItem("skillproof.intro"))document.documentElement.dataset.intro="done"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKIP_INTRO }} /></head>
      <body>
        <LanguageProvider>
          <a className="skip" href="#main">Skip to content</a>
          <Suspense fallback={<div className="waiting"><Filling /></div>}>{children}</Suspense>
        </LanguageProvider>
      </body>
    </html>
  );
}
