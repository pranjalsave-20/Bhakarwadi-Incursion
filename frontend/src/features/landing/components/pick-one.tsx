"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

const PEOPLE = [
  { id: "a", name: "Kabir Wadkar", college: "Well-known institute, Mumbai", cgpa: "9.4", passed: 8, code: ["if (m.sku() == line.sku())", "int sum = 0;"], note: "Compares text by reference. Money overflows." },
  { id: "b", name: "Asmita Pawle", college: "Unranked college, Latur", cgpa: "7.2", passed: 19, code: ["qtyBySku.merge(line.sku(), …)", "Math.multiplyExact(qty, price)"], note: "Correct, fast and safe with odd input." },
];
const TOTAL = 19;

export function PickOne() {
  const [picked, setPicked] = useState<string | null>(null);
  const still = useReducedMotion();
  return (
    <div className="pick">
      <div className="pick-pair">
        {PEOPLE.map((p, i) => (
          <article key={p.id} className="pick-book" data-chosen={picked === p.id}>
            <AnimatePresence initial={false}>
              {!picked && (
                <motion.div
                  className="slip" key="slip" style={{ originX: i ? 1 : 0, originY: 1 }}
                  exit={still ? { opacity: 0 } : { rotate: i ? 14 : -14, y: 260, x: i ? 60 : -60, opacity: 0 }}
                  transition={{ duration: still ? 0 : 0.7, delay: still ? 0 : i * 0.12, ease: [0.5, 0, 0.75, 0.4] }}
                >
                  <dl>
                    <div><dt>Name</dt><dd>{p.name}</dd></div>
                    <div><dt>College</dt><dd>{p.college}</dd></div>
                    <div><dt>CGPA</dt><dd>{p.cgpa}</dd></div>
                  </dl>
                  <button className="btn" onClick={() => setPicked(p.id)}>Interview {p.name.split(" ")[0]}</button>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="under" style={{ visibility: picked ? "visible" : "hidden" }}>
              <p className="under-score"><b>{picked ? p.passed : ""}</b> of {TOTAL} tests passed</p>
              <span className="bubbles">
                {Array.from({ length: TOTAL }, (_, n) => <i key={n} data-on={!!picked && n < p.passed} style={{ transitionDelay: `${500 + n * 35}ms` }} />)}
              </span>
              <pre>{p.code.join("\n")}</pre>
              <p className="ink">{p.note}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="pick-result" aria-live="polite">
        {picked ? (
          <>
            <p><b>{picked === "a" ? "You picked the better résumé." : "You picked the better code."}</b> {picked === "a" ? "The other candidate passed every test." : "A résumé filter would have placed this person last."}</p>
            <Link className="btn solid" href="/signup">Create account</Link>
            <button className="link" onClick={() => setPicked(null)}>Put the slips back</button>
          </>
        ) : <p>Invented people. The code and test results come from this prototype.</p>}
      </div>
    </div>
  );
}
