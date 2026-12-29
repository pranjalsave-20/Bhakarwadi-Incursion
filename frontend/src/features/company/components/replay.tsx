"use client";
import { useEffect, useMemo, useState } from "react";
import type { TimelinePoint } from "@/types/api";

const NAMES: Record<string, string> = { opened: "Opened the paper", run: "Ran the tests", saved: "Saved", "repair handed in": "Handed in the repair", "handed in": "Handed in the booklet" };

/** Lines kept from the previous version, by longest common subsequence. */
function keptLines(before: string[], after: string[]) {
  const n = before.length, m = after.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = before[i] === after[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const kept = new Set<number>();
  for (let i = 0, j = 0; i < n && j < m;) {
    if (before[i] === after[j]) { kept.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return kept;
}

export function Replay({ points }: { points: TimelinePoint[] }) {
  const [at, setAt] = useState(points.length - 1);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => { if (at >= points.length - 1) setPlaying(false); else setAt(at + 1); }, 1400);
    return () => clearTimeout(id);
  }, [playing, at, points.length]);
  const p = points[at];
  const { lines, kept } = useMemo(() => {
    const lines = p.code.replace(/\s+$/, "").split("\n");
    return { lines, kept: at ? keptLines(points[at - 1].code.split("\n"), lines) : new Set(lines.keys()) };
  }, [p, at, points]);
  const minute = Math.round((new Date(p.at).getTime() - new Date(points[0].at).getTime()) / 60000);
  return (
    <div className="sheet replay">
      <div className="replay-bar">
        <button className="btn" onClick={() => { if (!playing && at === points.length - 1) setAt(0); setPlaying(!playing); }}>{playing ? "Pause" : "Replay"}</button>
        <input type="range" min={0} max={points.length - 1} value={at} aria-label="Version" aria-valuetext={NAMES[p.kind] ?? p.kind} onChange={(e) => { setPlaying(false); setAt(Number(e.target.value)); }} />
      </div>
      <p className="replay-now"><b>{NAMES[p.kind] ?? p.kind}</b><span>minute {minute}</span>{p.passed && <span>{p.passed[0]} of {p.passed[1]} public tests</span>}<code>{p.hash.slice(0, 12)}</code></p>
      <pre className="replay-code" tabIndex={0}>{lines.map((l, i) => <span key={i} data-new={!kept.has(i)}>{l || " "}{"\n"}</span>)}</pre>
      <p className="facts">Marked lines are new in this version. A gap between saves can mean a lost network. It is not proof of cheating.</p>
    </div>
  );
}
