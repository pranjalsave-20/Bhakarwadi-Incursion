"use client";
import { useState } from "react";
import { call } from "@/lib/api-client";
import { HOME, switchTo } from "@/lib/session";
import { useLoad } from "@/lib/use-load";
import type { Me, SampleAccount } from "@/types/api";

/** Sample accounts only: move between desks in one step during a demo. */
export function DemoSwitch({ me }: { me: Me }) {
  const { data } = useLoad(() => call<SampleAccount[]>("/auth/demo"), "samples");
  const [busy, setBusy] = useState(false);
  if (!data?.length) return null;
  const go = async (key: string) => {
    setBusy(true);
    const next = await call<Me>("/auth/demo", "POST", { key });
    switchTo(HOME[next.role]);
  };
  return (
    <label className="demo-switch">
      <span>Viewing as</span>
      <select value={me.demo_key ?? ""} disabled={busy} onChange={(e) => go(e.target.value)}>
        {data.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
      </select>
    </label>
  );
}
