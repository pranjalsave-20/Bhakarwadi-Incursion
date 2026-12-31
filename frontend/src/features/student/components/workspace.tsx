"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { TestList } from "@/components/shared/booklet";
import { Steps } from "@/components/ui/steps";
import { ErrorNote } from "@/components/ui/state";
import { ApiError, call } from "@/lib/api-client";
import { translate } from "@/lib/server-text";
import { useLanguage } from "@/providers/language";
import type { OwnBooklet, RunResult, TaskText } from "@/types/api";
import { candidateSteps } from "./candidate-steps";
import { useCountdown } from "../hooks/use-countdown";

const CodeEditor = dynamic(() => import("./code-editor"), { ssr: false, loading: () => <div className="editor-wait" /> });
const SAVE_AFTER = 1500, RETRY_AFTER = 5000;

type Props = { b: OwnBooklet; text: TaskText; log: string; signature: string; update: (b: OwnBooklet) => void };

export function Workspace({ b, text, log, signature, update }: Props) {
  const { t, lang } = useLanguage();
  const path = `/student/booklets/${b.id}`, local = `skillproof.draft.${b.id}`;
  const [code, setCode] = useState(() => localStorage.getItem(local) ?? b.code);
  const [plain, setPlain] = useState(() => window.innerWidth < 720);
  const [sync, setSync] = useState<"saved" | "saving" | "offline">("saved");
  const [run, setRun] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [asking, setAsking] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [error, setError] = useState("");
  const { label, over } = useCountdown(b.deadline!, b.server_now);
  const change = b.stage === "change";
  const saved = useRef(b.code);

  const save = useCallback(async (value: string) => {
    if (saved.current === value) return setSync("saved");
    setSync("saving");
    try {
      await call(`${path}/draft`, "PUT", { code: value });
      saved.current = value;
      localStorage.removeItem(local);
      setSync("saved");
    } catch (e) {
      setSync("offline");
      if (e instanceof ApiError && e.status !== 0) setError(e.message);
    }
  }, [path, local]);

  useEffect(() => {
    if (over || busy || saved.current === code) return;
    const id = setTimeout(() => save(code), sync === "offline" ? RETRY_AFTER : SAVE_AFTER);
    const online = () => save(code);
    window.addEventListener("online", online);
    return () => { clearTimeout(id); window.removeEventListener("online", online); };
  }, [code, sync, over, busy, save]);

  const edit = (value: string) => { setCode(value); localStorage.setItem(local, value); };

  const act = async (kind: "run" | "submit") => {
    setBusy(kind); setError(""); setAsking(false);
    try {
      if (!over) await save(code);
      if (kind === "run") setRun(await call(`${path}/run`, "POST", { code }));
      else {
        const next = await call<OwnBooklet>(`${path}/submit`, "POST", { code, explanation });
        localStorage.removeItem(local);
        update(next);
      }
    } catch (e) { setError((e as Error).message); }
    setBusy(null);
  };

  return (
    <div className="exam">
      <div className="exam-bar">
        <b className="exam-code">{b.alias}</b>
        <Steps small items={candidateSteps(t)} current={change ? 2 : 1} label={t("steps")} />
        <span className="clock" role="timer" data-over={over}>{label}</span>
        <span className="sync" data-state={sync} aria-live="polite">{t(sync)}</span>
        <button className="link" onClick={() => setPlain(!plain)}>{t(plain ? "rich" : "plain")}</button>
      </div>
      <section className="exam-task">
        <h1>{change ? text.change_title : text.title}</h1>
        <p>{change ? text.change : text.story}</p>
        {change && <><h2>{t("add_method")}</h2><pre className="sig">{signature}</pre></>}
        {!change && <details className="fold" open><summary>{t("log")}</summary><pre className="log">{log}</pre></details>}
        <details className="fold"><summary>{t("rules")}</summary><ol>{text.rules.map((r) => <li key={r}>{r}</li>)}</ol></details>
      </section>
      <section className="exam-work" aria-label={t("your_code")}>
        <p className="file">Checkout.java</p>
        {plain
          ? <textarea className="plain-editor" aria-label={t("your_code")} spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} onChange={(e) => edit(e.target.value)} />
          : <CodeEditor value={code} onChange={edit} label={t("your_code")} />}
        {change && (
          <label className="explain">{t("explain")}<span>{text.explain}</span>
            <textarea rows={3} maxLength={3000} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
          </label>
        )}
        <div className="results" aria-live="polite">
          <ErrorNote message={over ? t("time_up") : error} />
          {!run && !over && !change && <p>{t("first_run")}</p>}
          {run?.output && <pre className="log">{run.output}</pre>}
          {run && run.tests.length > 0 && <TestList tests={run.tests} tr={translate(lang)} />}
        </div>
        <div className="exam-act">
          {asking ? (
            <><span>{t("confirm_hand")}</span>
              <button className="btn solid" onClick={() => act("submit")}>{t(change ? "hand_final" : "hand_repair")}</button>
              <button className="btn" onClick={() => setAsking(false)}>{t("your_code")}</button></>
          ) : (
            <><button className="btn" disabled={!!busy || over} onClick={() => act("run")}>{t(busy === "run" ? "running" : "run")}</button>
              <button className="btn solid" disabled={!!busy} onClick={() => setAsking(true)}>{t(busy === "submit" ? "running" : change ? "hand_final" : "hand_repair")}</button></>
          )}
        </div>
      </section>
    </div>
  );
}
