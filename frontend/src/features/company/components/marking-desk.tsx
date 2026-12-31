"use client";
import { LockSimple } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState, type FormEvent } from "react";
import { CodeGrid, MarksTable, TestList } from "@/components/shared/booklet";
import { ErrorNote, Loading } from "@/components/ui/state";
import { ApiError, call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import type { Booklet, Identity, MarkRow } from "@/types/api";
import { Replay } from "./replay";

export function MarkingDesk({ paperId, alias, locked, onMarked }: { paperId: string; alias: string; locked: boolean; onMarked: () => void }) {
  const path = `/company/papers/${paperId}/booklets/${alias}`;
  const { data: b, error, reload, setData } = useLoad(() => call<Booklet>(path), path);
  if (!b) return error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={10} />;
  if (b.stage !== "handed_in") return <p className="sheet">{alias} is still writing.</p>;
  const human = b.marks!.rows.filter((r) => r.by === "examiner");
  const saved = (next: Booklet) => { setData(next); onMarked(); };
  return (
    <div className="desk">
      <section className="sheet front">
        <Counterfoil path={path} />
        <div className="front-row"><CodeGrid alias={alias} /><p className="front-total"><b>{b.marks!.total}</b>{b.marks!.complete ? "out of 100" : "so far, out of 100"}</p></div>
        <MarksTable marks={b.marks!} />
      </section>
      <div className="desk-side">
        <section>
          <h2>{human.every((r) => r.value !== null) ? "Your marks" : "Give your marks"}</h2>
          {human.map((r) => <MarkForm key={r.key} row={r} path={path} locked={locked} onSaved={saved}>{r.key === "explanation" && <blockquote>{b.explanation || "The candidate left this blank."}</blockquote>}</MarkForm>)}
        </section>
        {b.follow_up && <section><h2>Interview questions</h2><ul className="plain">{b.follow_up.questions.map((q) => <li key={q}>{q}</li>)}</ul></section>}
      </div>
      <details className="wide fold big"><summary>Replay how the code was written</summary><Replay points={b.timeline} /></details>
      <details className="wide fold big"><summary>All {b.tests.length} tests: {b.tests.filter((x) => x.status === "pass").length} passed</summary><TestList tests={b.tests} /></details>
    </div>
  );
}

/** Sealed until the server says otherwise. The name never reaches the browser before that. */
function Counterfoil({ path }: { path: string }) {
  const still = useReducedMotion();
  const [person, setPerson] = useState<Identity | null>(null);
  const [refusal, setRefusal] = useState("");
  const [tries, setTries] = useState(0);
  const ask = async () => {
    setTries((n) => n + 1);
    try { setPerson(await call<Identity>(`${path}/identity`)); setRefusal(""); } catch (e) {
      setRefusal(e instanceof ApiError && e.status === 403 ? `403. ${e.message}` : (e as Error).message);
    }
  };
  if (person) return (
    <motion.dl className="foil open" initial={still ? false : { y: -90, rotate: -6, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 140, damping: 18 }}>
      <div><dt>Name</dt><dd>{person.name}</dd></div><div><dt>College</dt><dd>{person.college}</dd></div>
      <div><dt>Degree</dt><dd>{person.degree}, CGPA {person.cgpa}</dd></div><div><dt>Email</dt><dd>{person.email}</dd></div>
    </motion.dl>
  );
  return (
    <motion.div className="foil" key={tries} animate={tries && !still ? { x: [0, -6, 5, -3, 0] } : undefined} transition={{ duration: 0.3 }}>
      <LockSimple size={22} weight="fill" aria-hidden />
      <p aria-live="polite">{refusal || "Name sealed"}</p>
      <button className="btn" onClick={ask}>Open the slip</button>
    </motion.div>
  );
}

function MarkForm({ row, path, locked, onSaved, children }: { row: MarkRow; path: string; locked: boolean; onSaved: (b: Booklet) => void; children?: React.ReactNode }) {
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(row.value === null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      onSaved(await call<Booklet>(`${path}/marks`, "POST", { criterion: row.key, value: Number(f.get("value")), reason: f.get("reason") }));
      setEditing(false); setError("");
    } catch (err) { setError((err as Error).message); }
  };
  return (
    <div className="mark-form">
      <h3>{row.label}</h3>
      {children}
      {row.checks && row.checks.length > 0 && <details className="fold"><summary>Automatic checks: {row.checks.filter((c) => c.ok).length} of {row.checks.length} pass</summary><ul className="checks">{row.checks.map((c) => <li key={c.text} data-ok={c.ok}>{c.text}</li>)}</ul></details>}
      {!editing ? (
        <p className="ink given"><b>{row.value}/{row.max}</b> {row.reason} {!locked && <button className="link" onClick={() => setEditing(true)}>Change</button>}</p>
      ) : (
        <form onSubmit={submit}>
          <label>Marks out of {row.max}<input name="value" type="number" min={0} max={row.max} step={0.5} required defaultValue={row.value ?? (row.proposed != null ? Math.round(row.proposed * 2) / 2 : undefined)} /></label>
          <label>Why<input name="reason" required minLength={5} maxLength={500} defaultValue={row.reason} placeholder="One line" /></label>
          <button className="btn solid">Save</button>
        </form>
      )}
      <ErrorNote message={error} />
    </div>
  );
}
