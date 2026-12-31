"use client";
import Link from "next/link";
import { useState } from "react";
import { Bubbles, CodeGrid, MarksTable } from "@/components/shared/booklet";
import { Steps } from "@/components/ui/steps";
import { ErrorNote } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { translate } from "@/lib/server-text";
import { useLanguage } from "@/providers/language";
import type { OwnBooklet } from "@/types/api";
import { candidateSteps } from "./candidate-steps";

export function Result({ b, update, reload }: { b: OwnBooklet; update: (b: OwnBooklet) => void; reload: () => void }) {
  const { t, lang } = useLanguage();
  const tr = translate(lang);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const answer = async (value: string) => {
    try { update(await call(`/student/booklets/${b.id}/disclosure`, "POST", { answer: value })); } catch (e) { setError((e as Error).message); }
  };
  const respond = async () => {
    try { await call(`/student/cases/${b.case!.id}/reply`, "POST", { text: reply }); reload(); } catch (e) { setError((e as Error).message); }
  };
  const d = b.disclosure;
  return (
    <div className="page">
      <p><Link href="/student">{t("back")}</Link></p>
      <Steps items={candidateSteps(t)} current={b.marks!.complete ? 4 : 3} label={t("steps")} />
      <ErrorNote message={error} />
      {d?.status === "requested" && (
        <section className="sheet ask">
          <h2>{t("name_ask")}</h2>
          <p>{b.campaign.company}. {t("purpose")}: {d.purpose}</p>
          <button className="btn solid" onClick={() => answer("granted")}>{t("share")}</button>
          <button className="btn" onClick={() => answer("declined")}>{t("keep")}</button>
        </section>
      )}
      {d?.status === "granted" && <section className="sheet ask"><p>{t("shared")} {new Date(d.expires_at!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.</p><button className="btn" onClick={() => answer("revoked")}>{t("revoke")}</button></section>}
      {d && ["declined", "revoked"].includes(d.status) && <p className="sheet ask">{t(d.status as "declined" | "revoked")}</p>}
      {b.case?.status === "response_requested" && (
        <section className="sheet ask">
          <h2>{t("case_ask")}</h2><p>{t("case_text")}</p>
          <textarea aria-label={t("send")} rows={3} value={reply} onChange={(e) => setReply(e.target.value)} />
          <button className="btn solid" disabled={reply.trim().length < 5} onClick={respond}>{t("send")}</button>
        </section>
      )}
      {b.case && ["open", "in_review"].includes(b.case.status) && <p className="sheet ask">{t("case_wait")}</p>}

      <div className="result-grid">
        <section className="sheet torn">
          <div className="front-row"><CodeGrid alias={b.alias} /><div className="front-total"><h1>{t("result_title")}</h1><b>{b.marks!.total}</b></div></div>
          <MarksTable marks={b.marks!} tr={tr} />
          {!b.marks!.complete && <p>{t("pending")}</p>}
        </section>
        <section>
          <h2>{t("skills")}</h2>
          <ul className="dna">
            {b.skills!.map((s) => (
              <li key={s.skill}>
                <details>
                  <summary><b>{tr(s.skill)}</b><Bubbles tests={s.evidence} /><span>{s.passed}/{s.evidence.length}</span></summary>
                  <ul>{s.evidence.map((e) => <li key={e.label} data-ok={e.ok}>{tr(e.label)}</li>)}</ul>
                </details>
                {s.practice && <p><b>{t("practice")}:</b> {tr(s.practice)}</p>}
              </li>
            ))}
          </ul>
          <h2>{t("next")}</h2>
          <ul className="roles">
            {b.opportunities!.map((r) => (
              <li key={r.title}><b>{tr(r.title)}</b>
                {r.have.length > 0 && <span>{t("have")}: {r.have.map(tr).join(", ")}</span>}
                {r.missing.length > 0 && <span>{t("missing")}: {r.missing.map(tr).join(", ")}</span>}
              </li>
            ))}
          </ul>
          
        </section>
      </div>
    </div>
  );
}
