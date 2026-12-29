"use client";
import { useLanguage } from "@/providers/language";
import type { Profile } from "@/types/api";

export function IdentityFields({ p }: { p: Profile }) {
  const { t } = useLanguage();
  return (
    <div className="fields">
      <label>{t("name")}<input name="name" required minLength={2} maxLength={80} defaultValue={p.name} autoComplete="name" /></label>
      <label>{t("email")}<input name="email" type="email" required maxLength={120} defaultValue={p.email} autoComplete="email" /></label>
      <label>{t("college")}<input name="college" required minLength={2} maxLength={120} defaultValue={p.college} /></label>
      <label>{t("tier")}
        <select name="college_tier" defaultValue={p.college_tier}>
          {(["well_known", "other", "unranked"] as const).map((k) => <option key={k} value={k}>{t(k)}</option>)}
        </select>
      </label>
      <label>{t("degree")}<input name="degree" required minLength={2} maxLength={60} defaultValue={p.degree} /></label>
      <label>{t("cgpa")}<input name="cgpa" type="number" min={0} max={10} step={0.01} required defaultValue={p.cgpa ?? ""} /></label>
    </div>
  );
}
export const readIdentity = (form: HTMLFormElement) => { const f = Object.fromEntries(new FormData(form)); return { ...f, cgpa: Number(f.cgpa) }; };
