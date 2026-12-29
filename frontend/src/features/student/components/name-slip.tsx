"use client";
import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorNote } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLanguage } from "@/providers/language";
import type { OwnBooklet } from "@/types/api";

/** The identity form is the counterfoil. Submitting tears it off for good. */
export function NameSlip({ paperId }: { paperId: string }) {
  const { t } = useLanguage();
  const router = useRouter();
  const still = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      const b = await call<OwnBooklet>("student", `/student/papers/${paperId}/apply`, "POST", { ...f, cgpa: Number(f.cgpa) });
      setTorn(true);
      setTimeout(() => router.push(`/student/${b.id}`), still ? 0 : 750);
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <motion.form
      className="name-slip" onSubmit={submit} style={{ originX: 0, originY: 0 }}
      animate={torn && !still ? { rotate: 9, y: 220, opacity: 0 } : { rotate: 0, y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.5, 0, 0.75, 0.4] }}
    >
      <h3>{t("slip_title")}</h3>
      <p>{t("slip_note")}</p>
      <div className="fields">
        <label>{t("name")}<input name="name" required minLength={2} defaultValue="Tanvi Phalke" /></label>
        <label>{t("email")}<input name="email" type="email" required defaultValue="tanvi@example.invalid" /></label>
        <label>{t("college")}<input name="college" required minLength={2} defaultValue="Wardha Valley College" /></label>
        <label>{t("tier")}
          <select name="college_tier" defaultValue="unranked">
            {(["well_known", "other", "unranked"] as const).map((k) => <option key={k} value={k}>{t(k)}</option>)}
          </select>
        </label>
        <label>{t("degree")}<input name="degree" required minLength={2} defaultValue="B.E. 2026" /></label>
        <label>{t("cgpa")}<input name="cgpa" type="number" min={0} max={10} step={0.1} required defaultValue={7.8} /></label>
      </div>
      <ErrorNote message={error} />
      <button className="btn solid" disabled={busy}>{t("seal")}</button>
    </motion.form>
  );
}
