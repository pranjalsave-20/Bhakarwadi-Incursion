"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, type Lang } from "@/lib/messages";
import { useLanguage } from "@/providers/language";

const PORTALS = [["/student", "Candidate"], ["/company", "Company"], ["/admin", "Reviewer"]] as const;

export function Header() {
  const path = usePathname();
  const { lang, setLang } = useLanguage();
  return (
    <header className="top">
      <Link href="/" className="brand"><span>Skill</span><span>Proof</span></Link>
      <nav aria-label="Portals">
        {PORTALS.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{name}</Link>
        ))}
      </nav>
      <p className="demo-note">Demo with invented people</p>
      {path.startsWith("/student") && (
        <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      )}
    </header>
  );
}
