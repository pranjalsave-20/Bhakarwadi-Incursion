"use client";
import Link from "next/link";
import { useState } from "react";
import { HoldButton } from "@/components/ui/hold-button";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import type { Shortlist } from "@/types/api";
import { RankShift } from "./rank-shift";

const ASKED: Record<string, string> = { requested: "Waiting for the candidate", granted: "Name shared", declined: "Name stays sealed", revoked: "Sharing stopped", expired: "Sharing ended" };

export function ShortlistDesk({ id, openBooklet }: { id: string; openBooklet: (alias: string) => void }) {
  const path = `/company/papers/${id}`;
  const { data: s, error, reload, setData } = useLoad(() => call<Shortlist>("company", `${path}/shortlist`), path);
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState("");
  if (!s) return error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={6} />;
  const post = async (to: string, body: unknown) => {
    try { setData(await call<Shortlist>("company", `${path}${to}`, "POST", body)); setProblem(""); } catch (e) { setProblem((e as Error).message); }
  };
  const ready = s.gates.every((g) => g.ok);

  if (!s.lock) return (
    <div className="lock-grid">
      <section className="sheet">
        <h2>Order by work, so far</h2>
        <ol className="ranks">
          {s.ranked.map((r, i) => (
            <li key={r.alias} data-in={i < s.size}><button className="link" onClick={() => openBooklet(r.alias)}>{r.alias}</button><b>{r.marks!.total}</b>{!r.marks!.complete && <span>marking not finished</span>}</li>
          ))}
        </ol>
        {s.ranked.length === 0 && <p>No booklet is handed in yet.</p>}
        <p className="facts">The first {s.size} make the shortlist. Equal totals are ordered by the change-request marks.</p>
      </section>
      <section className="sheet">
        <h2>Before you can lock</h2>
        <ul className="gates">{s.gates.map((g) => <li key={g.key} data-ok={g.ok}><i className="bubble" data-on={g.ok} aria-hidden /><b>{g.name}</b><span>{g.ok ? "Done" : g.detail || "Waiting"}</span>{!g.ok && g.key !== "marks" && <Link href="/admin">Go to reviewer</Link>}</li>)}</ul>
        <ErrorNote message={problem} />
        <label>Why this shortlist is fair to use<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="At least 10 characters" /></label>
        <HoldButton disabled={!ready || reason.trim().length < 10} onHold={() => post("/lock", { reason })}>Hold to lock marks</HoldButton>
        <p className="facts">Locking freezes every mark. Only after this can you ask a candidate for a name.</p>
      </section>
    </div>
  );

  const c = s.comparison!;
  return (
    <>
      <ErrorNote message={problem} />
      <RankShift comparison={c} />
      <section className="sheet">
        <h2>Ask for names</h2>
        <ul className="names">
          {c.blind_top.map((a) => {
            const d = s.disclosures?.[a];
            return (
              <li key={a}><b>{a}</b>
                {!d || d.status === "expired" ? <button className="btn" onClick={() => post("/disclosures", { alias: a, purpose: "Invitation to a technical interview" })}>Ask to interview</button> : <span>{ASKED[d.status]}</span>}
                {d?.status === "granted" && <button className="btn solid" onClick={() => openBooklet(a)}>Open the booklet</button>}
              </li>
            );
          })}
        </ul>
        <button className="link" onClick={reload}>Check for replies</button>
        <p className="facts">Locked {new Date(s.lock.at).toLocaleString()}. Snapshot {s.lock.hash.slice(0, 12)}. Reason: {s.lock.reason}</p>
      </section>
    </>
  );
}
