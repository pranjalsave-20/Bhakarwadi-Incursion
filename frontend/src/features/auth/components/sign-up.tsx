"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { HOME, rememberHome, switchTo } from "@/lib/session";
import { useLoad } from "@/lib/use-load";
import type { Me, Role } from "@/types/api";
import { PasswordField } from "./password-field";
import { SlipPreview } from "./slip-preview";

type Invite = { role: Role; org_name: string } | null;

export function SignUp({ invite = "" }: { invite?: string }) {
  const team = useLoad<Invite>(() => (invite ? call<Invite>(`/invites/${encodeURIComponent(invite)}`) : Promise.resolve(null)), invite || "none");
  const [role, setRole] = useState<"student" | "company">("student");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const joining = team.data;
  const asCompany = !invite && role === "company";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const me = await call<Me>("/auth/sign-up", "POST", { ...Object.fromEntries(new FormData(e.currentTarget)), role, invite_token: invite });
      rememberHome(me);
      switchTo(HOME[me.role]);
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  if (invite && !joining) return <div className="page narrow">{team.error ? <><h1>This invitation cannot be used</h1><p>{team.error} Ask your teammate for a new link.</p><Link className="btn solid" href="/login">Sign in</Link></> : <Loading />}</div>;
  return (
    <div className="auth">
      <section>
        <h1>{joining ? `Join ${joining.org_name}` : "Create account"}</h1>
        {!invite && (
          <fieldset className="who">
            <legend>I want to</legend>
            {([["student", "Prove my skill"], ["company", "Hire by skill"]] as const).map(([k, text]) => <label key={k}><input type="radio" name="kind" checked={role === k} onChange={() => setRole(k)} /><i className="bubble" data-on={role === k} aria-hidden />{text}</label>)}
          </fieldset>
        )}
        <ErrorNote message={error} />
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="email">{role === "company" || invite ? "Work email" : "Email"}</label><input id="email" name="email" type="email" required maxLength={120} autoComplete="email" /></div>
          {asCompany && (
            <>
              <div className="field"><label htmlFor="company">Company name</label><input id="company" name="company" required minLength={2} maxLength={80} autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
              <div className="field"><label htmlFor="website">Company website</label><input id="website" name="website" type="url" placeholder="https://" maxLength={200} aria-describedby="website-h" /><small id="website-h">A reviewer checks this before you can publish a paper.</small></div>
            </>
          )}
          <PasswordField name="password" label="Password" fresh />
          <button className="btn solid big" disabled={busy}>{busy ? "Creating" : joining ? "Join the team" : "Create account"}</button>
        </form>
        <p>Already have an account? <Link href="/login">Sign in</Link></p>
      </section>
      <SlipPreview rows={[["Name", name], asCompany ? ["Company", company] : ["College", ""]]} note={asCompany || joining ? "Examiners see only this code, never the slip above." : "Companies see only this code until you agree to share your name."} />
    </div>
  );
}
