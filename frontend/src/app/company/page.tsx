"use client";
import Link from "next/link";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";

type Row = { id: string; title: string; status: string; cities: string; minutes: number; booklets: number };
const STATUS: Record<string, string> = { draft: "Draft", review_ready: "Ready to publish", published: "Marking open", locked: "Shortlist locked" };

export default function Page() {
  const { data, error, reload } = useLoad(() => call<Row[]>("company", "/company/papers"), "papers");
  return (
    <div className="page">
      <div className="page-head"><h1>Your papers</h1><Link className="btn solid" href="/company/new">Set a new paper</Link></div>
      <ErrorNote message={error} retry={reload} />
      {!data && !error && <Loading />}
      <div className="paper-list">
        {data?.map((p) => {
          const live = p.status === "published" || p.status === "locked";
          const body = <><b>{p.title}</b><span>{p.cities}</span><span>{p.booklets} booklets</span><em data-status={p.status}>{STATUS[p.status]}</em></>;
          return <Link key={p.id} className="sheet paper-row" href={live ? `/company/${p.id}` : `/company/new?paper=${p.id}`}>{body}</Link>;
        })}
      </div>
    </div>
  );
}
