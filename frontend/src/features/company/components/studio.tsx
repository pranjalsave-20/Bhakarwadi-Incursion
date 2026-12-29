"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { HoldButton } from "@/components/ui/hold-button";
import { ErrorNote } from "@/components/ui/state";
import { call, stream } from "@/lib/api-client";
import type { Campaign, Paper, Strike } from "@/types/api";

const SAMPLE = "Java developer for our payments team. You will debug production incidents, keep REST APIs fast under load, and write SQL. Only IIT/NIT graduates from a premier institute, CGPA above 8.5. Young and energetic people with fluent English preferred.";
type Step = { key: string; name: string; state: "waiting" | "running" | "done"; detail?: string; ms?: number };
const STEPS: Step[] = [
  { key: "requirement", name: "Read the brief", state: "waiting" }, { key: "plan", name: "Plan the sections", state: "waiting" },
  { key: "task", name: "Choose the task", state: "waiting" }, { key: "validate", name: "Prove the task works", state: "waiting" },
];

export function Studio({ paperId }: { paperId?: string }) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [steps, setSteps] = useState(STEPS);
  const [paper, setPaper] = useState<Paper | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const prepare = async (c: Campaign) => {
    setCampaign(c); setPaper(null); setSteps(STEPS); setError(""); setBusy(true);
    try {
      await stream("company", `/company/papers/${c.id}/prepare`, (e) => {
        if (e.event === "step") setSteps((all) => all.map((s) => (s.key === e.key ? { ...s, ...(e as Partial<Step>) } : s)));
        if (e.event === "result") setPaper(e.paper as Paper);
        if (e.event === "error") setError(e.message as string);
      });
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  useEffect(() => {
    if (!paperId) return;
    call<Campaign>("company", `/company/papers/${paperId}`).then((c) => {
      setCampaign(c); setPaper(c.paper);
      if (c.paper) setSteps(STEPS.map((s) => ({ ...s, state: "done" })));
    }, (e: Error) => setError(e.message));
  }, [paperId]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const numbers = Object.fromEntries(["salary_min", "salary_max", "openings", "shortlist_size", "minutes"].map((k) => [k, Number(f[k])]));
    setBusy(true); setError("");
    try {
      await prepare(await call<Campaign>("company", "/company/papers", "POST", { ...f, ...numbers, ai_allowed: f.ai_allowed === "yes" }));
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <div className="page">
      <h1>{campaign ? campaign.title : "Set a new paper"}</h1>
      <ErrorNote message={error} retry={campaign && !busy ? () => prepare(campaign) : undefined} />
      {!campaign && !paperId && <Brief onSubmit={submit} busy={busy} />}
      {campaign && (
        <div className="studio">
          <section className="sheet">
            <h2>The brief</h2>
            <Struck text={campaign.brief} strikes={paper?.strikes ?? []} />
            {paper && paper.strikes.length > 0 && <ul className="why">{paper.strikes.map((s) => <li key={s.start}><b>{s.text}</b>{s.why}.</li>)}</ul>}
            {paper && paper.questions.length > 0 && <><h3>Questions for you</h3><ul className="plain">{paper.questions.map((q) => <li key={q}>{q}</li>)}</ul></>}
          </section>
          <section>
            <ol className="line" aria-live="polite">
              {steps.map((s) => (
                <li key={s.key} data-state={s.state}><b>{s.name}</b>
                  <p>{s.detail ?? (s.state === "running" ? (s.key === "validate" ? "Compiling and running four Java programs" : "Working") : "")}</p>
                  {s.ms != null && s.ms > 50 && <span>{(s.ms / 1000).toFixed(1)} s</span>}
                </li>
              ))}
            </ol>
            {!paper && !busy && <button className="btn solid" onClick={() => prepare(campaign)}>Prepare the paper</button>}
          </section>
          {paper && <Approval campaign={campaign} paper={paper} onError={setError} />}
        </div>
      )}
    </div>
  );
}

function Struck({ text, strikes }: { text: string; strikes: Strike[] }) {
  // Offsets come from Python, which counts code points. Match that here.
  const chars = Array.from(text);
  const parts: React.ReactNode[] = [];
  let at = 0;
  strikes.forEach((s, i) => {
    parts.push(chars.slice(at, s.start).join(""), <del key={s.start} style={{ animationDelay: `${i * 180}ms` }}>{s.text}</del>);
    at = s.end;
  });
  return <p className="brief">{parts}{chars.slice(at).join("")}</p>;
}

function Brief({ onSubmit, busy }: { onSubmit: (e: FormEvent<HTMLFormElement>) => void; busy: boolean }) {
  return (
    <form className="sheet brief-form" onSubmit={onSubmit}>
      <label className="wide">Role<input name="title" required minLength={3} defaultValue="Java Developer, Payments" /></label>
      <label className="wide">Brief, in your own words<textarea name="brief" required minLength={20} maxLength={3000} rows={5} defaultValue={SAMPLE} /></label>
      <label>Cities<input name="cities" required defaultValue="Mumbai, Nagpur" /></label>
      <label>Work style<select name="mode" defaultValue="Hybrid"><option>On-site</option><option>Hybrid</option><option>Remote</option></select></label>
      <label>Job type<select name="employment"><option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option></select></label>
      <label>Who can apply<select name="eligibility"><option>Final-year students and graduates</option><option>Current students</option><option>Graduates only</option></select></label>
      <label>Lowest pay, lakh a year<input name="salary_min" type="number" min={0} max={200} step={0.5} defaultValue={7} required /></label>
      <label>Highest pay, lakh a year<input name="salary_max" type="number" min={0} max={200} step={0.5} defaultValue={10} required /></label>
      <label>Openings<input name="openings" type="number" min={1} max={500} defaultValue={4} required /></label>
      <label>Shortlist size<input name="shortlist_size" type="number" min={1} max={50} defaultValue={2} required /></label>
      <label>Time allowed, minutes<input name="minutes" type="number" min={20} max={180} defaultValue={45} required /></label>
      <label>AI tools<select name="ai_allowed"><option value="yes">Allowed</option><option value="no">Not allowed</option></select></label>
      <button className="btn solid" disabled={busy}>Prepare the paper</button>
    </form>
  );
}

function Approval({ campaign, paper, onError }: { campaign: Campaign; paper: Paper; onError: (m: string) => void }) {
  const router = useRouter();
  const [rubric, setRubric] = useState(campaign.rubric);
  const [cohort, setCohort] = useState(true);
  const [busy, setBusy] = useState(false);
  const total = Object.values(rubric).reduce((a, b) => a + b, 0);
  const names: Record<string, string> = { correctness: "Works correctly", performance: "Handles load", edge: "Handles odd input", mutation: "Adapts to change", quality: "Readable and safe", explanation: "Explains the work" };
  const publish = async () => {
    setBusy(true);
    try {
      await call("company", `/company/papers/${campaign.id}/publish`, "POST", { rubric, with_cohort: cohort });
      router.push(`/company/${campaign.id}`);
    } catch (e) { onError((e as Error).message); setBusy(false); }
  };
  return (
    <>
      <section className="sheet">
        <h2>Proof that the task works</h2>
        <ul className="proof">{paper.validation.map((v) => <li key={v.name} data-ok={v.ok}><i className="bubble" data-on={v.ok} aria-hidden /><span>{v.name}</span><em>{v.passed} of {v.count} tests</em></li>)}</ul>
        {paper.valid && <ul className="sections">{paper.sections.map((s) => <li key={s.name} style={{ flexGrow: s.minutes }}><b>{s.minutes} min</b>{s.name}</li>)}</ul>}
        {paper.uncovered.length > 0 && <p className="gap">This paper does not test {paper.uncovered.join(" or ")}. Do not judge candidates on it.</p>}
      </section>
      <section className="sheet">
        <h2>Marking scheme</h2>
        <div className="rubric">
          {Object.keys(names).map((k) => (
            <label key={k}>{names[k]}<input type="number" min={0} max={100} value={rubric[k]} onChange={(e) => setRubric({ ...rubric, [k]: Math.round(Number(e.target.value)) })} /></label>
          ))}
          <p data-bad={total !== 100}>Total {total} of 100</p>
        </div>
        <label className="tick"><input type="checkbox" checked={cohort} onChange={(e) => setCohort(e.target.checked)} /> Add three invented candidates</label>
        <HoldButton onHold={publish} disabled={busy || total !== 100 || !paper.valid}>{busy ? "Publishing" : "Hold to publish"}</HoldButton>
        <p className="facts">Publishing freezes the task and the marking scheme. Nobody can change them after a candidate starts.</p>
      </section>
    </>
  );
}
