"use client";
import { useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useSession } from "@/providers/session";

export function Team() {
  const { me } = useSession();
  const { data, error, reload } = useLoad(() => call<{ id: string; name: string; email: string }[]>("/team"), "team");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState("");
  const invite = async () => {
    setProblem(""); setCopied(false);
    try { setLink(`${window.location.origin}/join/${(await call<{ token: string }>("/team/invites", "POST")).token}`); } catch (e) { setProblem((e as Error).message); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setProblem("Copying was blocked. Select the link and copy it."); }
  };
  return (
    <div className="page">
      <div className="page-head"><h1>Team</h1><button className="btn solid" onClick={invite}>Invite a teammate</button></div>
      <ErrorNote message={error} retry={reload} />
      <ErrorNote message={problem} />
      {link && (
        <section className="sheet">
          <h2>Send this link to your teammate</h2>
          <p>It works once and ends in 7 days. Anyone who has it can join{me.org ? ` ${me.org.name}` : " as a reviewer"}, so send it privately.</p>
          <div className="copy"><input aria-label="Invitation link" readOnly value={link} onFocus={(e) => e.target.select()} /><button className="btn" onClick={copy}>{copied ? "Copied" : "Copy link"}</button></div>
        </section>
      )}
      {!data && !error && <Loading />}
      {data && <div className="table-wrap"><table className="table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th></tr></thead><tbody>{data.map((p) => <tr key={p.id}><th scope="row">{p.name}{p.id === me.id && <small>You</small>}</th><td>{p.email}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
