"use client";
import Link from "next/link";
import { CloudCheck, Robot, Timer, VideoCameraSlash } from "@phosphor-icons/react";
import { CodeGrid } from "@/components/shared/booklet";
import { Steps } from "@/components/ui/steps";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useLanguage } from "@/providers/language";
import type { OwnBooklet, TaskInfo } from "@/types/api";
import { candidateSteps } from "./candidate-steps";
import { Result } from "./result";
import { Workspace } from "./workspace";

export function StudentBooklet({ id }: { id: string }) {
  const { t, lang } = useLanguage();
  const path = `/student/booklets/${id}`;
  const { data, error, reload, setData } = useLoad(
    async () => { const [b, task] = await Promise.all([call<OwnBooklet>(path), call<TaskInfo>("/task")]); return { b, task }; }, id,
  );
  if (!data) return <div className="page">{error ? <><ErrorNote message={error} retry={reload} /><Link href="/student">{t("back")}</Link></> : <Loading rows={8} />}</div>;
  const { b, task } = data;
  const update = (next: OwnBooklet) => setData({ b: next, task });

  if (b.stage === "handed_in") return <Result b={b} update={update} reload={reload} />;
  if (b.stage === "ready") return (
    <div className="page ready">
      <Steps items={candidateSteps(t)} current={1} label={t("steps")} />
      <div className="sheet torn">
        <CodeGrid alias={b.alias} />
        <div>
          <h1>{t("ready_title")}</h1>
          <p className="facts">{b.campaign.title}, {b.campaign.company}. {b.campaign.minutes} {t("minutes")}.</p>
          <ul className="icon-list">
            <li><Timer size={24} aria-hidden />{t("ready_1")}</li><li><CloudCheck size={24} aria-hidden />{t("ready_2")}</li>
            <li><VideoCameraSlash size={24} aria-hidden />{t("ready_3")}</li><li><Robot size={24} aria-hidden />{t(b.campaign.ai_allowed ? "ai_yes" : "ai_no")}</li>
          </ul>
          <ErrorNote message={error} />
          <button className="btn solid big" onClick={async () => update(await call(`${path}/start`, "POST"))}>{t("start")}</button>
        </div>
      </div>
    </div>
  );
  // A new key per stage remounts the workspace so state never leaks between sections.
  return <Workspace key={b.stage} b={b} text={task.text[lang]} log={task.log} signature={task.change_signature} update={update} />;
}
