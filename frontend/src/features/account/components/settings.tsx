"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { ErrorNote } from "@/components/ui/state";
import { PasswordField } from "@/features/auth/components/password-field";
import { call } from "@/lib/api-client";
import { useSession } from "@/providers/session";
import type { Me, Org } from "@/types/api";

export function Settings() {
  const { me, setMe } = useSession();
  return (
    <div className="page settings">
      <h1>Settings</h1>
      {me.demo && <p className="banner"><b>This is a sample account.</b> Create your own account to change these details.</p>}
      <Panel title="Your account" locked={me.demo} save={async (f) => setMe(await call<Me>("/auth/me", "PUT", { name: f.name }))}>
        <div className="field"><label htmlFor="s-name">Name</label><input id="s-name" name="name" defaultValue={me.name} required minLength={2} maxLength={80} autoComplete="name" /></div>
        <div className="field"><label htmlFor="s-email">Email</label><input id="s-email" value={me.email} readOnly aria-describedby="s-email-h" /><small id="s-email-h">You sign in with this email.</small></div>
      </Panel>
      {me.org && (
        <Panel title="Company" locked={me.demo} save={async (f) => setMe({ ...me, org: await call<Org>("/organisation", "PUT", f) })}>
          <div className="field"><label htmlFor="c-name">Company name</label><input id="c-name" name="name" defaultValue={me.org.name} required minLength={2} maxLength={80} /></div>
          <div className="field"><label htmlFor="c-site">Website</label><input id="c-site" name="website" type="url" defaultValue={me.org.website} placeholder="https://" maxLength={200} /></div>
          <div className="field"><label htmlFor="c-about">About</label><textarea id="c-about" name="about" rows={3} defaultValue={me.org.about} maxLength={500} /></div>
          {me.org.status === "verified" && <p className="facts">Changing the name or website sends your company back for verification.</p>}
        </Panel>
      )}
      {!me.demo && (
        <Panel title="Password" action="Change password" clear save={(f) => call("/auth/password", "PUT", f)}>
          <PasswordField name="current" label="Current password" />
          <PasswordField name="new" label="New password" fresh />
          <p className="facts">This signs you out on every other device.</p>
        </Panel>
      )}
    </div>
  );
}

function Panel({ title, children, save, locked, clear, action = "Save" }: { title: string; children: ReactNode; save: (f: Record<string, string>) => Promise<unknown>; locked?: boolean; clear?: boolean; action?: string }) {
  const [state, setState] = useState<"" | "saving" | "saved">("");
  const [error, setError] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("saving"); setError("");
    try { await save(Object.fromEntries(new FormData(form)) as Record<string, string>); setState("saved"); if (clear) form.reset(); } catch (err) { setError((err as Error).message); setState(""); }
  };
  return (
    <form className="sheet" onSubmit={submit} onChange={() => setState("")}>
      <h2>{title}</h2>
      <fieldset disabled={locked}>{children}</fieldset>
      <ErrorNote message={error} />
      {!locked && <div className="save"><button className="btn solid" disabled={state === "saving"}>{state === "saving" ? "Saving" : action}</button><span role="status">{state === "saved" && "Saved"}</span></div>}
    </form>
  );
}
