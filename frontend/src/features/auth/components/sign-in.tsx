"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorNote } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { rememberHome, safeNext, switchTo } from "@/lib/session";
import { useLoad } from "@/lib/use-load";
import type { Me, SampleAccount } from "@/types/api";
import { PasswordField } from "./password-field";
import { SlipPreview } from "./slip-preview";

export function SignIn() {
  const next = useSearchParams().get("next");
  const samples = useLoad(() => call<SampleAccount[]>("/auth/demo"), "samples");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const enter = async (path: string, body: unknown, who: string) => {
    setBusy(who); setError("");
    try {
      const me = await call<Me>(path, "POST", body);
      rememberHome(me);
      switchTo(safeNext(next, me.role));
    } catch (e) { setError((e as Error).message); setBusy(""); }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); enter("/auth/sign-in", Object.fromEntries(new FormData(e.currentTarget)), "form"); };

  return (
    <div className="auth">
      <section>
        <h1>Sign in</h1>
        {next && <p>Sign in to open that page.</p>}
        <ErrorNote message={error || samples.error} />
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
          <PasswordField name="password" label="Password" />
          <button className="btn solid big" disabled={!!busy}>{busy === "form" ? "Signing in" : "Sign in"}</button>
        </form>
        <p>New here? <Link href="/signup">Create account</Link></p>
      </section>
      {samples.data?.length ? (
        <section id="samples" className="samples">
          <h2>Or open a sample account</h2>
          <p>Invented people, no password. Good for looking around.</p>
          <ul>{samples.data.map((s) => <li key={s.key}><button onClick={() => enter("/auth/demo", { key: s.key }, s.key)} disabled={!!busy}><b>{s.label}</b><span>{busy === s.key ? "Opening" : s.detail}</span></button></li>)}</ul>
        </section>
      ) : <SlipPreview rows={[["Name", ""], ["College", ""]]} note="Your name stays above this line." />}
    </div>
  );
}
