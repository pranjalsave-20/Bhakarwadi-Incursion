"use client";
import { motion, useReducedMotion } from "motion/react";
import type { Shortlist } from "@/types/api";

const ROW = 64, W = 300;

/** Same people, two orders. Each line joins a person's résumé rank to their work rank. */
export function RankShift({ comparison: c }: { comparison: NonNullable<Shortlist["comparison"]> }) {
  const still = useReducedMotion();
  const resume = c.rows.toSorted((a, b) => b.resume - a.resume), work = c.rows; // rows arrive in work order
  const size = c.blind_top.length, h = c.rows.length * ROW;
  const tone = (a: string) => (c.entered.includes(a) ? "in" : c.left.includes(a) ? "out" : "same");
  return (
    <section className="sheet shift">
      <h2>{c.entered.length ? `${c.entered.join(" and ")} would have been missed` : "Both orders pick the same people"}</h2>
      <div className="shift-grid">
        <div><h3>Résumé order</h3><ol>{resume.map((r) => <li key={r.alias} data-tone={tone(r.alias)}><b>{r.alias}</b><span>{r.tier.replace("_", " ")} college, {r.cgpa}</span><em>{r.resume}</em></li>)}</ol></div>
        <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" style={{ height: h }} aria-hidden>
          <line x1="0" x2={W} y1={size * ROW} y2={size * ROW} className="cut" />
          {work.map((r, i) => {
            const y1 = (resume.findIndex((x) => x.alias === r.alias) + 0.5) * ROW, y2 = (i + 0.5) * ROW;
            return <motion.path key={r.alias} data-tone={tone(r.alias)} d={`M0 ${y1} C ${W / 2} ${y1}, ${W / 2} ${y2}, ${W} ${y2}`} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.15 * i, ease: [0.16, 1, 0.3, 1] }} />;
          })}
        </svg>
        <div><h3>Order by work</h3><ol>{work.map((r) => <li key={r.alias} data-tone={tone(r.alias)}><em>{r.work}</em><b>{r.alias}</b></li>)}</ol></div>
      </div>
      <dl className="shift-sum">
        <div><dt>Average work marks, résumé shortlist</dt><dd>{c.resume_mean}</dd></div>
        <div><dt>Average work marks, blind shortlist</dt><dd>{c.blind_mean}</dd></div>
        <div><dt>Shortlist places that changed</dt><dd>{c.entered.length} of {size}</dd></div>
      </dl>
      <p className="facts">The résumé score is a simple made-up filter: 60 points for college type and 40 for CGPA. With a few invented people, this shows how the method works. It does not prove a real hiring gain.</p>
    </section>
  );
}
