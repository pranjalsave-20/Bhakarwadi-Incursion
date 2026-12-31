"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { HoldButton } from "@/components/ui/hold-button";
import { Struck } from "@/components/shared/struck";
import { COMPANY_STEPS, Steps } from "@/components/ui/steps";
import { ErrorNote } from "@/components/ui/state";
import { call, stream } from "@/lib/api-client";
import { useSession } from "@/providers/session";
import type { Campaign, Paper } from "@/types/api";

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
      await stream(`/company/papers/${c.id}/prepare`, (e) => {
        if (e.event === "step") setSteps((all) => all.map((s) => (s.key === e.key ? { ...s, ...(e as Partial<Step>) } : s)));
        if (e.event === "result") setPaper(e.paper as Paper);
        if (e.event === "error") setError(e.message as string);
      });
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  useEffect(() => {
    if (!paperId) return;
    call<Campaign>(`/company/papers/${paperId}`).then((c) => {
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
      await prepare(await call<Campaign>("/company/papers", "POST", { ...f, ...numbers, ai_allowed: f.ai_allowed === "yes" }));
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <div className="page">
      <h1>{campaign ? campaign.title : "New paper"}</h1>
      <Steps items={COMPANY_STEPS} current={campaign ? 1 : 0} label="Paper progress" />
      <ErrorNote message={error} retry={campaign && !busy ? () => prepare(campaign) : undefined} />
      {!campaign && !paperId && <Brief onSubmit={submit} busy={busy} />}
      {campaign && (
        <div className="studio">
          <section className="sheet">
            <h2>Your brief, cleaned</h2>
            <Struck text={campaign.brief} strikes={paper?.strikes ?? []} />
            {paper && paper.strikes.length > 0 && <ul className="why">{paper.strikes.map((s) => <li key={s.start}><b>{s.text}</b>{s.why}.</li>)}</ul>}
            {paper && paper.questions.length > 0 && <><h3>Worth adding</h3><ul className="plain">{paper.questions.map((q) => <li key={q}>{q}</li>)}</ul></>}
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
            {!paper && !busy && <button className="btn solid" onClick={() => prepare(campaign)}>Prepare the test</button>}
          </section>
          {paper && <Approval campaign={campaign} paper={paper} onError={setError} />}
        </div>
      )}
    </div>
  );
}

function Brief({ onSubmit, busy }: { onSubmit: (e: FormEvent<HTMLFormElement>) => void; busy: boolean }) {
  const { me } = useSession();
  const sample = (text: string) => (me.demo ? text : "");
  return (
    <form className="sheet brief-form" onSubmit={onSubmit}>
      <label className="wide">Job title<input name="title" required minLength={3} maxLength={120} defaultValue={sample("Java Developer, Payments")} placeholder="Java Developer" /></label>
      <label className="wide">What will they do?<textarea name="brief" required minLength={20} maxLength={3000} rows={4} defaultValue={sample(SAMPLE)} placeholder="Paste your job description" /></label>
      <label>City<input name="cities" required maxLength={120} defaultValue={sample("Mumbai, Nagpur")} placeholder="Pune" /></label>
      <label>Test length, minutes<input name="minutes" type="number" min={20} max={180} defaultValue={45} required /></label>
      <details className="wide more">
        <summary>More options</summary>
        <div>
          <label>Work style<select name="mode" defaultValue="Hybrid"><option>On-site</option><option>Hybrid</option><option>Remote</option></select></label>
          <label>Job type<select name="employment"><option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option></select></label>
          <label>Who can apply<select name="eligibility"><option>Final-year students and graduates</option><option>Current students</option><option>Graduates only</option></select></label>
          <label>AI tools<select name="ai_allowed"><option value="yes">Allowed</option><option value="no">Not allowed</option></select></label>
          <label>Pay from, lakh a year<input name="salary_min" type="number" min={0} max={200} step={0.5} defaultValue={7} required /></label>
          <label>Pay up to, lakh a year<input name="salary_max" type="number" min={0} max={200} step={0.5} defaultValue={10} required /></label>
          <label>Openings<input name="openings" type="number" min={1} max={500} defaultValue={4} required /></label>
          <label>Shortlist size<input name="shortlist_size" type="number" min={1} max={50} defaultValue={2} required /></label>
        </div>
      </details>
      <button className="btn solid big" disabled={busy}>{busy ? "Preparing" : "Prepare the test"}</button>
    </form>
  );
}

function Approval({ campaign, paper, onError }: { campaign: Campaign; paper: Paper; onError: (m: string) => void }) {
  const router = useRouter();
  const { me } = useSession();
  const [rubric, setRubric] = useState(campaign.rubric);
  const [cohort, setCohort] = useState(me.demo);
  const [busy, setBusy] = useState(false);
  const verified = me.org?.status === "verified";
  const total = Object.values(rubric).reduce((a, b) => a + b, 0);
  const names: Record<string, string> = { correctness: "Works correctly", performance: "Handles load", edge: "Handles odd input", mutation: "Adapts to change", quality: "Readable and safe", explanation: "Explains the work" };
  const publish = async () => {
    setBusy(true);
    try {
      await call(`/company/papers/${campaign.id}/publish`, "POST", { rubric, with_cohort: cohort });
      router.push(`/company/${campaign.id}`);
    } catch (e) { onError((e as Error).message); setBusy(false); }
  };
  return (
    <>
      <section className="sheet">
        <h2>Task check</h2>
        <ul className="proof">{paper.validation.map((v) => <li key={v.name} data-ok={v.ok}><i className="bubble" data-on={v.ok} aria-hidden /><span>{v.name}</span><em>{v.passed} of {v.count} tests</em></li>)}</ul>
        {paper.valid && <ul className="sections">{paper.sections.map((s) => <li key={s.name} style={{ flexGrow: s.minutes }}><b>{s.minutes} min</b>{s.name}</li>)}</ul>}
        {paper.uncovered.length > 0 && <p className="gap">Not tested: {paper.uncovered.join(", ")}.</p>}
      </section>
      <section className="sheet">
        <h2>Marks</h2>
        <div className="rubric">
          {Object.keys(names).map((k) => (
            <label key={k}>{names[k]}<input type="number" min={0} max={100} value={rubric[k]} onChange={(e) => setRubric({ ...rubric, [k]: Math.round(Number(e.target.value)) })} /></label>
          ))}
          <p data-bad={total !== 100}>Total {total} of 100</p>
        </div>
        {me.demo && <label className="tick"><input type="checkbox" checked={cohort} onChange={(e) => setCohort(e.target.checked)} /> Add three invented candidates</label>}
        {!verified && <p className="gap">Draft saved. You can publish once a reviewer verifies {campaign.company}.</p>}
        <HoldButton onHold={publish} disabled={busy || !verified || total !== 100 || !paper.valid}>{busy ? "Publishing" : "Hold to publish"}</HoldButton>
        <p className="facts">Task and marks freeze once published.</p>
      </section>
    </>
  );
}
