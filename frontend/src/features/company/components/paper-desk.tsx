"use client";
import Link from "next/link";
import { useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import type { BookletSummary, Campaign } from "@/types/api";
import { MarkingDesk } from "./marking-desk";
import { ShortlistDesk } from "./shortlist-desk";

export function PaperDesk({ id }: { id: string }) {
  const [tab, setTab] = useState<"booklets" | "shortlist">("booklets");
  const [picked, setPicked] = useState<string | null>(null);
  const { data, error, reload } = useLoad(async () => {
    const [paper, list] = await Promise.all([call<Campaign>("company", `/company/papers/${id}`), call<BookletSummary[]>("company", `/company/papers/${id}/booklets`)]);
    return { paper, list };
  }, id);
  if (!data) return <div className="page">{error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={8} />}</div>;
  const { paper, list } = data;
  const current = picked ?? list.find((b) => b.stage === "handed_in")?.alias ?? null;
  return (
    <div className="page">
      <p><Link href="/company">All papers</Link></p>
      <div className="page-head">
        <h1>{paper.title}</h1>
        <div className="tabs" role="group" aria-label="View">
          <button aria-pressed={tab === "booklets"} onClick={() => setTab("booklets")}>Booklets</button>
          <button aria-pressed={tab === "shortlist"} onClick={() => { setTab("shortlist"); reload(); }}>Shortlist</button>
        </div>
      </div>
      <ErrorNote message={error} retry={reload} />
      {tab === "shortlist" ? <ShortlistDesk id={id} openBooklet={(a) => { setPicked(a); setTab("booklets"); }} /> : (
        <div className="marking">
          <nav className="pile" aria-label="Booklets">
            {list.map((b) => (
              <button key={b.alias} aria-current={b.alias === current} onClick={() => setPicked(b.alias)}>
                <b>{b.alias}</b>
                <span>{b.stage !== "handed_in" ? "Still writing" : b.marks!.complete ? `${b.marks!.total} marks` : "Needs marking"}</span>
                {b.case_status && !["cleared", "inconclusive", "confirmed"].includes(b.case_status) && <em>With reviewer</em>}
              </button>
            ))}
          </nav>
          {current ? <MarkingDesk key={current} paperId={id} alias={current} locked={paper.status === "locked"} onMarked={reload} />
            : <p className="sheet">No booklet is handed in yet. It will appear here when a candidate finishes.</p>}
        </div>
      )}
    </div>
  );
}
