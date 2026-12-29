"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call, enter, leave, open, signedIn } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useLanguage } from "@/providers/language";
import type { OpenPaper, OwnBooklet } from "@/types/api";
import { NameSlip } from "./name-slip";

const SEATS = ["A-101", "B-202", "C-303"];

export function StudentDesk() {
  const { t } = useLanguage();
  const router = useRouter();
  const [seated, setSeated] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  // Session storage exists only in the browser, so read it after mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSeated(signedIn("student")), []);

  const sit = async (alias?: string) => {
    try {
      await enter("student", alias ? { campaign_id: "java-backend", alias } : undefined);
      if (alias) {
        const [mine] = await call<OwnBooklet[]>("student", "/student/booklets");
        router.push(`/student/${mine.id}`);
      } else setSeated(true);
    } catch (e) { setError((e as Error).message); }
  };

  if (seated === null) return <div className="page"><Loading /></div>;
  if (!seated) return (
    <div className="page narrow">
      <h1>{t("seat_title")}</h1>
      <ErrorNote message={error} />
      <button className="btn solid big" onClick={() => sit()}>{t("seat_new")}</button>
      <h2 className="small-head">{t("seat_other")}</h2>
      <div className="seats">{SEATS.map((s) => <button key={s} className="seat" onClick={() => sit(s)}>{s}</button>)}</div>
    </div>
  );
  return <Papers onLeave={() => { leave("student"); setSeated(false); }} />;
}

function Papers({ onLeave }: { onLeave: () => void }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [slip, setSlip] = useState<string | null>(null);
  const { data, error, reload } = useLoad(
    async () => ({ papers: await open<OpenPaper[]>("/papers"), mine: await call<OwnBooklet[]>("student", "/student/booklets") }), "papers",
  );
  return (
    <div className="page">
      <div className="page-head"><h1>{t("papers")}</h1><button className="link" onClick={onLeave}>{t("switch")}</button></div>
      <ErrorNote message={error} retry={reload} />
      {!data && !error && <Loading />}
      {data?.papers.toReversed().map((p) => {
        const own = data.mine.find((b) => b.campaign.id === p.id);
        return (
          <article key={p.id} className="sheet notice">
            <div>
              <h2>{p.title}</h2>
              <p className="facts">{p.company}. {p.cities}. {p.mode}, {p.employment.toLowerCase()}. ₹{p.salary_min}-{p.salary_max} {t("pay")}. {p.minutes} {t("minutes")}.</p>
              <p>{p.brief}</p>
              <ul className="chips">{p.skills.map((s) => <li key={s.id}>{s.label}</li>)}</ul>
            </div>
            <div className="notice-act">
              {own ? <button className="btn solid" onClick={() => router.push(`/student/${own.id}`)}>{t("go")}</button>
                : p.status === "locked" ? <span>{t("closed")}</span>
                : slip !== p.id && <button className="btn solid" onClick={() => setSlip(p.id)}>{t("apply")}</button>}
            </div>
            {slip === p.id && <NameSlip paperId={p.id} />}
          </article>
        );
      })}
    </div>
  );
}
