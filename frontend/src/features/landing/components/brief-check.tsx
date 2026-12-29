"use client";
import { useState, type FormEvent } from "react";
import { Struck } from "@/components/shared/struck";
import { ErrorNote } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import type { Strike } from "@/types/api";

const SAMPLE = "Backend developer for our orders team. You will write SQL and keep REST APIs fast. Only IIT/NIT graduates, CGPA above 8. Young and energetic people preferred.";
type Reply = { strikes: Strike[]; skills: { id: string; label: string }[] };

export function BriefCheck() {
  const [text, setText] = useState(SAMPLE);
  const [checked, setChecked] = useState<{ text: string; reply: Reply } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const brief = text.trim(); // the server trims too, and strike positions must match
    setBusy(true); setError("");
    try { setChecked({ text: brief, reply: await call<Reply>("/brief-check", "POST", { brief }) }); } catch (err) { setError((err as Error).message); }
    setBusy(false);
  };
  const n = checked?.reply.strikes.length ?? 0;
  return (
    <section id="check" className="band check">
      <div>
        <h2>Is your job ad testing skill?</h2>
        <p>Paste one. We cross out the filters that say nothing about the work. Nothing is stored.</p>
      </div>
      <form className="sheet" onSubmit={submit}>
        <label>Job ad<textarea rows={5} maxLength={3000} required value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button className="btn solid" disabled={busy || !text.trim()}>{busy ? "Checking" : "Check this ad"}</button>
        <ErrorNote message={error} />
        <div aria-live="polite">
          {checked && (
            <>
              <h3>{n === 0 ? "No filters found" : n === 1 ? "1 filter crossed out" : `${n} filters crossed out`}</h3>
              <Struck key={checked.text} text={checked.text} strikes={checked.reply.strikes} />
              <p className="facts">{checked.reply.skills.length ? `Skills we can test: ${checked.reply.skills.map((s) => s.label).join(", ")}.` : "We found no skill to test. Describe the daily work."}</p>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
