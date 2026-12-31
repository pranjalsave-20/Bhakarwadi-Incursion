"use client";
import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Steps } from "@/components/ui/steps";
import { ErrorNote } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLanguage } from "@/providers/language";
import type { OwnBooklet, Profile } from "@/types/api";
import { candidateSteps } from "./candidate-steps";
import { IdentityFields, readIdentity } from "./identity-fields";

/** The identity form is the counterfoil. Submitting tears it off for good. */
export function NameSlip({ paperId, profile }: { paperId: string; profile: Profile }) {
  const { t } = useLanguage();
  const router = useRouter();
  const still = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const identity = readIdentity(e.currentTarget);
    setBusy(true);
    try {
      const b = await call<OwnBooklet>(`/student/papers/${paperId}/apply`, "POST", identity);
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
      <Steps small items={candidateSteps(t)} current={0} label={t("steps")} />
      <h3>{t("slip_title")}</h3>
      <p>{t("slip_note")}</p>
      <IdentityFields p={profile} />
      <ErrorNote message={error} />
      <button className="btn solid" disabled={busy}>{t("seal")}</button>
    </motion.form>
  );
}
