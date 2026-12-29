"use client";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { MESSAGES, type Lang, type MessageKey } from "@/lib/messages";

const KEY = "skillproof.lang", EVENT = "skillproof-lang";
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb); };
const read = (): Lang => { const v = localStorage.getItem(KEY); return v === "hi" || v === "mr" ? v : "en"; };

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: MessageKey) => string }>(null!);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem(KEY, l); window.dispatchEvent(new Event(EVENT)); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => MESSAGES[lang][k] }}>{children}</Ctx.Provider>;
}
export const useLanguage = () => useContext(Ctx);
