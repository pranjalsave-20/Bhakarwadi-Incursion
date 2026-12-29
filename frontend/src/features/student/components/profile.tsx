"use client";
import { useState, type FormEvent } from "react";
import { ErrorNote, Loading } from "@/components/ui/state";
import { call } from "@/lib/api-client";
import { useLoad } from "@/lib/use-load";
import { useLanguage } from "@/providers/language";
import type { Profile } from "@/types/api";
import { IdentityFields, readIdentity } from "./identity-fields";

export function ProfilePage() {
  const { t } = useLanguage();
  const { data, error, reload } = useLoad(() => call<Profile>("/student/profile"), "profile");
  const [saved, setSaved] = useState(false);
  const [problem, setProblem] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProblem("");
    try { await call("/student/profile", "PUT", readIdentity(e.currentTarget)); setSaved(true); } catch (err) { setProblem((err as Error).message); }
  };
  return (
    <div className="page">
      <h1>{t("profile")}</h1>
      <p>{t("profile_note")}</p>
      <ErrorNote message={error} retry={reload} />
      {!data && !error && <Loading />}
      {data && <form className="sheet" onSubmit={submit} onChange={() => setSaved(false)}><IdentityFields p={data} /><ErrorNote message={problem} /><div className="save"><button className="btn solid">{t("save")}</button><span role="status">{saved && t("saved")}</span></div></form>}
    </div>
  );
}
