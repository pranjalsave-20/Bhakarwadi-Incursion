"use client";
import { useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useSession } from "@/providers/session";
import type { AdminView, CaseView, Fairness } from "@/types/api";

type Row = { id: string; title: string; company: string; status: string };

export function ReviewDesk() {
  const papers = useLoad(() => call<Row[]>("/admin/papers"), "papers");
  const { me } = useSession();
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = chosen || papers.data?.[0]?.id || "";
  const reset = async () => {
    setBusy(true); setError("");
    try { await call("/admin/reset", "POST"); setChosen(""); await papers.reload(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  return (
    <div className="page">
      <div className="page-head">
        <h1>Review</h1>
        <div className="head-tools">
          {papers.data && papers.data.length > 1 && <select aria-label="Paper" value={id} onChange={(e) => setChosen(e.target.value)}>{papers.data.map((p) => <option key={p.id} value={p.id}>{p.title}, {p.company}</option>)}</select>}
          {me.demo && <button className="btn" onClick={reset} disabled={busy}>{busy ? "Resetting" : "Reset sample data"}</button>}
        </div>
      </div>
      <ErrorNote message={error || papers.error} retry={papers.reload} />
      {id && !busy ? <Desk key={id} id={id} /> : !papers.error && <Loading rows={6} />}
    </div>
  );
}

function Desk({ id }: { id: string }) {
  const { data, error, reload } = useLoad(() => call<AdminView>(`/admin/papers/${id}`), id);
  const [tab, setTab] = useState<"flags" | "swap" | "log" | null>(null);
  if (!data) return error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={8} />;
  const open = data.cases.filter((c) => !DONE[c.status]).length;
  const shown = tab ?? (open ? "flags" : "swap");
  const swapped = data.fairness?.passed;
  return (
    <>
      <div className="tabs" role="group" aria-label="Section">
        <button aria-pressed={shown === "flags"} onClick={() => setTab("flags")}>Flags {open > 0 && <small>{open}</small>}</button>
        <button aria-pressed={shown === "swap"} onClick={() => setTab("swap")}>Name-swap check {swapped === undefined ? "" : swapped ? "✓" : "✗"}</button>
        <button aria-pressed={shown === "log"} onClick={() => setTab("log")}>Log</button>
      </div>
      {shown === "flags" && (
        <section className="stack">
          {data.cases.length === 0 && <p className="sheet empty-note">No flags. Every hand-in matches its last save.</p>}
          {data.cases.map((c) => <Case key={c.id} c={c} reload={reload} />)}
        </section>
      )}
      {shown === "swap" && <NameSwap id={id} report={data.fairness} reload={reload} />}
      {shown === "log" && (
        <section>
          <p className="facts">{data.chain_ok ? "Chain intact. No entry was changed." : "Chain broken. An entry was changed."}</p>
          <ol className="audit" tabIndex={0}>{data.audit.toReversed().map((a) => <li key={a.seq}><time>{new Date(a.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time><b>{a.actor}</b><span>{a.action.replaceAll(".", " ").replaceAll("_", " ")}</span><span>{a.detail}</span><code>{a.hash.slice(0, 8)}</code></li>)}</ol>
        </section>
      )}
    </>
  );
}

const DONE: Record<string, string> = { cleared: "Cleared", inconclusive: "Not conclusive", confirmed: "Breach confirmed" };

function Case({ c, reload }: { c: CaseView; reload: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const post = async (to: string, body?: unknown) => {
    try { await call(`/admin/cases/${c.id}/${to}`, "POST", body); reload(); } catch (e) { setError((e as Error).message); }
  };
  return (
    <article className="sheet case">
      <h3>{c.alias}: hand-in differs from last save</h3>
      <dl className="hashes"><div><dt>Last save</dt><dd><code>{c.saved_hash.slice(0, 12)}</code>{c.tests_saved && ` ${c.tests_saved[0]} of ${c.tests_saved[1]} tests`}</dd></div><div><dt>Handed in</dt><dd><code>{c.artifact_hash.slice(0, 12)}</code> {c.tests_final[0]} of {c.tests_final[1]} tests</dd></div></dl>
      <pre className="diff">{c.diff.slice(2).map((l, i) => <span key={i} data-kind={l[0]}>{l || " "}{"\n"}</span>)}</pre>
      <p className="facts">Often harmless, like a lost network.</p>
      {c.response && <blockquote>{c.response}<cite>{c.alias}{c.simulated_reply && ", scripted reply for the demo"}</cite></blockquote>}
      {c.status === "open" && <button className="btn solid" onClick={() => post("ask")}>Ask the candidate</button>}
      {c.status === "response_requested" && <p><b>Waiting for the candidate to reply.</b> <button className="link" onClick={reload}>Check again</button></p>}
      {c.status === "in_review" && (
        <div className="decide">
          <label>Your reason<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="At least 10 characters" /></label>
          {(["cleared", "inconclusive", "confirmed"] as const).map((d) => <button key={d} className={d === "cleared" ? "btn solid" : "btn"} disabled={reason.trim().length < 10} onClick={() => post("decide", { decision: d, reason })}>{{ cleared: "Clear", inconclusive: "Not conclusive", confirmed: "Confirm breach" }[d]}</button>)}
        </div>
      )}
      {DONE[c.status] && <p className="ink"><b>{DONE[c.status]}.</b> {c.decision_reason}</p>}
      <ErrorNote message={error} />
    </article>
  );
}

function NameSwap({ id, report, reload }: { id: string; report: Fairness | null; reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    setBusy(true); setError("");
    try { await call(`/admin/papers/${id}/fairness`, "POST"); reload(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  return (
    <section>
      <div className="sheet">
        <p>Puts every other name on each booklet and marks it again. Work marks must not move.</p>
        {report && (
          <>
            <table className="swap">
              <thead><tr><th scope="col">Booklet</th><th scope="col">Résumé score moves</th><th scope="col">Work marks move</th></tr></thead>
              <tbody>{report.swaps.map((s) => <tr key={s.alias}><th scope="row">{s.alias}</th><td><i style={{ width: `${s.resume_change * 2}px` }} aria-hidden />{s.resume_change}</td><td>{s.blind_change}</td></tr>)}</tbody>
            </table>
            <ul className="proof">{report.checks.map((c) => <li key={c.name} data-ok={c.ok}><i className="bubble" data-on={c.ok} aria-hidden /><span>{c.name}<small>{c.detail}</small></span><em>{c.ok ? "Passed" : "Failed"}</em></li>)}</ul>
          </>
        )}
        <ErrorNote message={error} />
        <button className="btn solid" onClick={run} disabled={busy}>{busy ? "Checking every booklet" : report ? "Run again" : "Run the check"}</button>
      </div>
    </section>
  );
}
