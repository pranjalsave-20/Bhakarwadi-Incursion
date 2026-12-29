"use client";
import { Buildings, ClipboardText, Files, GearSix, IdentificationCard, PlusSquare, SignOut, UsersThree, type Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ErrorNote } from "@/components/ui/state";
import { Filling } from "@/components/ui/filling";
import { ApiError, call } from "@/lib/api-client";
import { HOME, rememberHome, switchTo } from "@/lib/session";
import { MESSAGES, type MessageKey } from "@/lib/messages";
import { useLanguage } from "@/providers/language";
import { SessionContext } from "@/providers/session";
import type { Me, Role } from "@/types/api";
import { Brand } from "./brand";
import { LanguageSelect } from "./language-select";

const COMPANY: [string, string, Icon][] = [["/company", "Papers", Files], ["/company/new", "New paper", PlusSquare], ["/team", "Team", UsersThree], ["/settings", "Settings", GearSix]];
const ADMIN: [string, string, Icon][] = [["/admin", "Review desk", ClipboardText], ["/admin/companies", "Companies", Buildings], ["/team", "Team", UsersThree], ["/settings", "Settings", GearSix]];
const ORG_STATUS = { pending: "Waiting for verification", verified: "Verified", rejected: "Not verified" };

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { lang, t: translated } = useLanguage();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    call<Me>("/auth/me").then((m) => { if (live) { setMe(m); setError(""); rememberHome(m); } }, (e: ApiError) => {
      if (!live) return;
      if (e.status !== 401) return setError(e.message);
      rememberHome(null);
      switchTo(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    });
    return () => { live = false; };
  }, [attempt]);

  if (!me) return <main id="main" className="waiting">{error ? <ErrorNote message={error} retry={() => setAttempt(attempt + 1)} /> : <Filling label="Opening your desk" />}</main>;

  // Only the candidate pages are translated, so other roles always get English.
  const spoken = me.role === "student" ? lang : "en";
  const t = (k: MessageKey) => (spoken === "en" ? MESSAGES.en[k] : translated(k));

  const signOut = async () => {
    try { await call("/auth/sign-out", "POST"); } catch (e) { if ((e as ApiError).status !== 401) return setError((e as Error).message); }
    rememberHome(null);
    switchTo("/login");
  };
  const student: [string, string, Icon][] = [["/student", t("papers"), Files], ["/student/profile", t("profile"), IdentificationCard], ["/settings", t("settings"), GearSix]];
  const nav = { student, company: COMPANY, admin: ADMIN }[me.role];
  const active = nav.map(([href]) => href).filter((h) => path === h || path.startsWith(`${h}/`)).sort((a, b) => b.length - a.length)[0];
  const area = path.split("/")[1] as Role;
  const wrongArea = area in HOME && area !== me.role;
  // While sitting a paper the menu steps aside, so the code gets the full width.
  const focus = /^\/student\/(?!profile)/.test(path);

  return (
    <SessionContext.Provider value={{ me, setMe }}>
      <div className="shell" lang={spoken} data-focus={focus}>
        <header className="bar">
          <Brand />
          {me.org && <div className="bar-org"><b>{me.org.name}</b><span data-status={me.org.status}>{ORG_STATUS[me.org.status]}</span></div>}
          <nav aria-label="Workspace">
            {nav.map(([href, name, I]) => <Link key={href} href={href} aria-current={href === active ? "page" : undefined}><I size={21} aria-hidden /><span>{name}</span></Link>)}
          </nav>
          <div className="bar-user">
            {me.role === "student" && <LanguageSelect />}
            <p><b>{me.name}</b>{me.demo ? <Link href="/login#samples">{t("switch")}</Link> : <span>{me.email}</span>}</p>
            <button className="link" onClick={signOut}><SignOut size={19} aria-hidden /><span>{t("sign_out")}</span></button>
          </div>
        </header>
        <main id="main">
          {error && <div className="page"><ErrorNote message={error} /></div>}
          {wrongArea ? <div className="page narrow"><h1>This page belongs to another kind of account</h1><p>You are signed in as {me.name}.</p><Link className="btn solid" href={HOME[me.role]}>Go to my desk</Link></div> : children}
        </main>
      </div>
    </SessionContext.Provider>
  );
}
