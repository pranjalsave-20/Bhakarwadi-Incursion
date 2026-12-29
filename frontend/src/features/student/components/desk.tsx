"use client";
import Link from "next/link";
import { useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useLanguage } from "@/providers/language";
import type { OpenPaper, OwnBooklet, Profile } from "@/types/api";
import { NameSlip } from "./name-slip";

export function StudentDesk() {
  const { t } = useLanguage();
  const [slip, setSlip] = useState<string | null>(null);
  const { data, error, reload } = useLoad(async () => {
    const [papers, mine, profile] = await Promise.all([call<OpenPaper[]>("/papers"), call<OwnBooklet[]>("/student/booklets"), call<Profile>("/student/profile")]);
    return { papers: papers.toReversed(), mine: mine.toReversed(), profile };
  }, "papers");
  if (!data) return <div className="page"><h1>{t("papers")}</h1>{error ? <ErrorNote message={error} retry={reload} /> : <Loading rows={6} />}</div>;

  const news = (b: OwnBooklet) => (b.disclosure?.status === "requested" ? t("name_ask") : b.case?.status === "response_requested" ? t("case_ask") : "");
  const fresh = data.papers.filter((p) => p.status !== "locked" && !data.mine.some((b) => b.campaign.id === p.id));
  return (
    <div className="page">
      {data.mine.length > 0 && (
        <section>
          <h1>{t("mine")}</h1>
          <ul className="booklets">
            {data.mine.map((b) => (
              <li key={b.id}><Link href={`/student/${b.id}`} data-news={!!news(b)}>
                <span className="booklet-code">{b.alias}</span>
                <span><b>{b.campaign.title}</b><small>{b.campaign.company}</small></span>
                <span>{news(b) || (b.stage === "handed_in" ? (b.marks!.complete ? t("st_marked") : t("st_marking")) : b.stage === "ready" ? t("st_ready") : t("st_writing"))}</span>
                <span className="booklet-total">{b.stage === "handed_in" ? b.marks!.total : ""}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}
      <h2 className="section-title">{t("papers")}</h2>
      {fresh.length === 0 && <p className="sheet">{t("no_papers")}</p>}
      {fresh.map((p) => (
        <article key={p.id} className="sheet notice">
          <div>
            <h3>{p.title}</h3>
            <p className="facts">{p.company}. {p.cities}. {p.mode}, {p.employment.toLowerCase()}. ₹{p.salary_min}-{p.salary_max} {t("pay")}. {p.minutes} {t("minutes")}.</p>
            <p>{p.brief}</p>
            <ul className="chips">{p.skills.map((s) => <li key={s.id}>{s.label}</li>)}</ul>
          </div>
          <div className="notice-act">{slip !== p.id && <button className="btn solid" onClick={() => setSlip(p.id)}>{t("apply")}</button>}</div>
          {slip === p.id && <NameSlip paperId={p.id} profile={data.profile} />}
        </article>
      ))}
    </div>
  );
}
