"use client";
import Link from "next/link";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useSession } from "@/providers/session";
import type { PaperRow } from "@/types/api";

const STATUS = { draft: "Draft", review_ready: "Ready to publish", published: "Open", locked: "Locked" };
const href = (p: PaperRow) => (p.status === "published" || p.status === "locked" ? `/company/${p.id}` : `/company/new?paper=${p.id}`);
const sum = (rows: PaperRow[], key: "booklets" | "handed_in" | "to_mark" | "flags") => rows.reduce((n, r) => n + r[key], 0);

export function Dashboard() {
  const { me } = useSession();
  const { data, error, reload } = useLoad(() => call<PaperRow[]>("/company/papers"), "papers");
  const org = me.org!;
  return (
    <div className="page">
      <div className="page-head"><h1>Papers</h1><Link className="btn solid" href="/company/new">New paper</Link></div>
      <ErrorNote message={error} retry={reload} />
      {org.status === "pending" && <p className="banner"><b>Verification pending.</b> Draft now, publish after the check.</p>}
      {org.status === "rejected" && <p className="banner"><b>{org.name} could not be verified.</b> {org.reason} <Link href="/settings">Update company details</Link></p>}
      {!data && !error && <Loading rows={6} />}
      {data && data.length === 0 && (
        <section className="sheet empty">
          <h2>Set your first paper</h2>
          <p>Paste a job description. We turn it into a fair coding test.</p>
          <Link className="btn solid" href="/company/new">New paper</Link>
        </section>
      )}
      {data && data.length > 0 && (
        <>
          <dl className="tally">
            <div><dt>Open papers</dt><dd>{data.filter((p) => p.status === "published").length}</dd></div>
            <div><dt>Booklets handed in</dt><dd>{sum(data, "handed_in")}</dd></div>
            <div data-act={sum(data, "to_mark") > 0}><dt>Waiting for your marks</dt><dd>{sum(data, "to_mark")}</dd></div>
            <div><dt>Flags with a reviewer</dt><dd>{sum(data, "flags")}</dd></div>
          </dl>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Papers">
            <table className="table">
              <thead><tr><th scope="col">Paper</th><th scope="col">Status</th><th scope="col">Booklets</th><th scope="col">Next step</th><th scope="col">Created</th></tr></thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id}>
                    <th scope="row"><Link href={href(p)}>{p.title}</Link><small>{p.cities}</small></th>
                    <td><span className="tag" data-status={p.status}>{STATUS[p.status]}</span></td>
                    <td>{p.handed_in} of {p.booklets} handed in</td>
                    <td><Link className="next-link" href={p.status === "locked" || p.status === "published" ? `/company/${p.id}` : href(p)}>{p.status === "draft" ? "Prepare the paper" : p.status === "review_ready" ? "Check and publish" : p.status === "locked" ? "Ask for names" : p.to_mark ? `Mark ${p.to_mark}` : p.flags ? "Wait for the reviewer" : p.handed_in ? "Lock the shortlist" : "Wait for candidates"}</Link></td>
                    <td>{new Date(p.created_at).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
