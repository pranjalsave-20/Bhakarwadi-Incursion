"use client";
import { useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import type { Org } from "@/types/api";

const STATUS = { pending: "Waiting", verified: "Verified", rejected: "Not verified" };

export function Companies() {
  const { data, error, reload } = useLoad(() => call<Org[]>("/admin/companies"), "companies");
  const waiting = data?.filter((o) => o.status === "pending") ?? [];
  return (
    <div className="page">
      <h1>Companies</h1>
      <ErrorNote message={error} retry={reload} />
      {!data && !error && <Loading />}
      {data && waiting.length === 0 && <p className="sheet">No company is waiting for a check.</p>}
      {waiting.map((o) => <Check key={o.id} org={o} reload={reload} />)}
      {data && data.length > waiting.length && (
        <div className="table-wrap"><table className="table">
          <thead><tr><th scope="col">Company</th><th scope="col">Status</th><th scope="col">Reason</th></tr></thead>
          <tbody>{data.filter((o) => o.status !== "pending").map((o) => <tr key={o.id}><th scope="row">{o.name}<small>{o.website}</small></th><td><span className="tag" data-status={o.status}>{STATUS[o.status]}</span></td><td>{o.reason}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}

function Check({ org, reload }: { org: Org; reload: () => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const decide = async (status: string) => {
    try { await call(`/admin/companies/${org.id}/verify`, "POST", { status, reason }); reload(); } catch (e) { setError((e as Error).message); }
  };
  return (
    <section className="sheet">
      <h2>{org.name}</h2>
      <p>{org.website ? <a href={org.website} target="_blank" rel="noreferrer noopener">{org.website}</a> : "No website given."} {org.about}</p>
      <div className="decide">
        <label>What did you check?<input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="At least 5 characters. The company can read this." /></label>
        <button className="btn solid" disabled={reason.trim().length < 5} onClick={() => decide("verified")}>Verify</button>
        <button className="btn" disabled={reason.trim().length < 5} onClick={() => decide("rejected")}>Do not verify</button>
      </div>
      <ErrorNote message={error} />
    </section>
  );
}
