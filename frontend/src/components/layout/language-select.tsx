"use client";
import { LANGS, type Lang } from "@/lib/messages";
import { useLanguage } from "@/providers/language";

export function LanguageSelect() {
  const { lang, setLang } = useLanguage();
  return (
    <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
      {LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
    </select>
  );
}
