"use client";
import Link from "next/link";
import { useState } from "react";
import { COMPANY_STEPS, Steps } from "@/components/ui/steps";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import type { BookletSummary, Campaign } from "@/types/api";
import { MarkingDesk } from "./marking-desk";
import { ShortlistDesk } from "./shortlist-desk";

const CLOSED = ["cleared", "inconclusive", "confirmed"];
const needsMarks = (b: BookletSummary) => b.stage === "handed_in" && !b.marks!.complete;
const flagged = (b: BookletSummary) => !!b.case_status && !CLOSED.includes(b.case_status);

export function PaperDesk({ id }: { id: string }) {
  const [tab, setTab] = useState<"booklets" | "shortlist">("booklets");
  const [picked, setPicked] = useState<string | null>(null);
  const { data, error, reload } = useLoad(async () => {
    const [paper, list] = await Promise.all([call<Campaign>(`/company/papers/${id}`), call<BookletSummary[]>(`/company/papers/${id}/booklets`)]);
    return { paper, list };
  }, id);
  if (!data) return <div className="page">{error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={8} />}</div>;
  const { paper, list } = data;
  const handed = list.filter((b) => b.stage === "handed_in");
  const toMark = list.filter(needsMarks), flags = list.filter(flagged);
  const step = paper.status === "locked" ? 5 : toMark.length || flags.length ? 3 : handed.length ? 4 : 2;
  const current = picked ?? toMark[0]?.alias ?? handed[0]?.alias ?? null;
  const open = (alias: string) => { setPicked(alias); setTab("booklets"); };
  const shortlist = () => { setTab("shortlist"); reload(); };

  const next = {
    2: { text: "Waiting for candidates to hand in." },
    3: toMark.length ? { text: `${toMark.length} booklet${toMark.length > 1 ? "s need" : " needs"} your marks.`, act: "Mark next", go: () => open(toMark[0].alias) } : { text: "Waiting for a reviewer to check a flag." },
    4: { text: "Everything is marked.", act: "Go to shortlist", go: shortlist },
    5: { text: "Shortlist locked. Invite your top candidates.", act: "Invite", go: shortlist },
  }[step]!;

  return (
    <div className="page">
      <p><Link href="/company">All papers</Link></p>
      <div className="page-head">
        <h1>{paper.title}</h1>
        <div className="tabs" role="group" aria-label="View">
          <button aria-pressed={tab === "booklets"} onClick={() => setTab("booklets")}>Booklets <small>{handed.length}</small></button>
          <button aria-pressed={tab === "shortlist"} onClick={shortlist}>Shortlist</button>
        </div>
      </div>
      <Steps items={COMPANY_STEPS} current={step} label="Paper progress" />
      <div className="next" aria-live="polite"><p>{next.text}</p>{"act" in next && !(tab === "shortlist" && step >= 4) && <button className="btn solid" onClick={next.go}>{next.act}</button>}</div>
      <ErrorNote message={error} retry={reload} />
      {tab === "shortlist" ? <ShortlistDesk id={id} openBooklet={open} onChange={reload} /> : (
        <div className="marking">
          <nav className="pile" aria-label="Booklets">
            {list.map((b) => (
              <button key={b.alias} aria-current={b.alias === current} onClick={() => setPicked(b.alias)}>
                <b>{b.alias}</b>
                <span>{b.stage !== "handed_in" ? "Writing" : b.marks!.complete ? `${b.marks!.total} marks` : "To mark"}</span>
                {flagged(b) && <em>Flagged</em>}
              </button>
            ))}
          </nav>
          {current ? <MarkingDesk key={current} paperId={id} alias={current} locked={paper.status === "locked"} onMarked={reload} />
            : <p className="sheet empty-note">No booklets yet.</p>}
        </div>
      )}
    </div>
  );
}
