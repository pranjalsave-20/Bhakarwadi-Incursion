"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { CodeGrid } from "@/components/shared/booklet";

const STEPS = [
  ["Set the paper", "The company writes a brief. College and CGPA filters are struck out, and test programs prove the task is fair."],
  ["Sit the paper", "The candidate repairs a broken service in real Java, in English, Hindi or Marathi. No camera."],
  ["Tear off the name", "The slip goes to a separate vault. Tests mark the code, and an examiner marks the rest by booklet code."],
  ["Swap the names", "A reviewer puts other names on the same work. If a mark moves, the shortlist cannot be locked."],
  ["Open the slip", "Marks lock first. Then the candidate decides whether the company may see a name."],
];
const N = STEPS.length;
const NAMES = ["Kabir, well-known institute", "Rukmini, unranked college", "Joel, no degree yet"];
const TESTS = 19;
type P = MotionValue<number>;
/** Scroll position where step i begins, and t of the way through it. */
const at = (i: number, t = 0) => (i + t) / N;

/** Fades a layer in for steps from..to. */
function useShow(p: P, from: number, to: number) {
  const start = from === 0 ? [0, 0.001] : [at(from, -0.08), at(from, 0.08)];
  const end = to === N - 1 ? [0.999, 1] : [at(to, 0.92), at(to, 1.08)];
  return useTransform(p, [...start, ...end], [from === 0 ? 1 : 0, 1, 1, to === N - 1 ? 1 : 0]);
}

function Step({ p, i }: { p: P; i: number }) {
  const opacity = useShow(p, i, i);
  const y = useTransform(p, [at(i, -0.1), at(i, 0.1), at(i, 0.9), at(i, 1.1)], [i ? 50 : 0, 0, 0, i === N - 1 ? 0 : -50]);
  return <motion.li style={{ opacity, y }}><h3>{STEPS[i][0]}</h3><p>{STEPS[i][1]}</p></motion.li>;
}
function Station({ p, i }: { p: P; i: number }) {
  const scale = useTransform(p, [at(i, -0.05), at(i, 0.1)], [i ? 0 : 1, 1]);
  return <i><motion.b style={{ scale }} /></i>;
}
function Strike({ p, from, children }: { p: P; from: number; children: string }) {
  const scaleX = useTransform(p, [at(0, from), at(0, from + 0.2)], [0, 1]);
  return <span className="j-strike">{children}<motion.i style={{ scaleX }} /></span>;
}
function Dot({ p, n }: { p: P; n: number }) {
  const scale = useTransform(p, [at(1, 0.25 + n * 0.03), at(1, 0.31 + n * 0.03)], [0, 1]);
  return <i><motion.b style={{ scale }} /></i>;
}
function PassingName({ p, n }: { p: P; n: number }) {
  const from = 0.08 + n * 0.28;
  const x = useTransform(p, [at(3, from), at(3, from + 0.1), at(3, from + 0.2), at(3, from + 0.3)], ["-115%", "0%", "0%", "115%"]);
  return <motion.span style={{ x }}>{NAMES[n]}</motion.span>;
}

export function Journey() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });
  const line = useTransform(p, [0, at(N - 1, 0.1)], [0, 1]);
  const tilt = useTransform(p, [0, at(1), at(2), at(3), at(4), 1], [-3, 1.5, -1, 0, 1, 0]);
  // The slip tears from its left corner, falls away, and only returns once the marks are locked.
  const tear = [at(2, -0.02), at(2, 0.12), at(2, 0.4), at(4, 0.15), at(4, 0.45)];
  const slipY = useTransform(p, tear, [0, 14, 620, -260, 0]);
  const slipTurn = useTransform(p, tear, [0, -7, -32, 10, 0]);
  const slipShow = useTransform(p, [at(2, 0.3), at(2, 0.42), at(4, 0.12), at(4, 0.2)], [1, 0, 0, 1]);
  const nameIn = useTransform(p, [at(1, 0), at(1, 0.2)], [0, 1]);
  const brief = useShow(p, 0, 0), code = useShow(p, 1, 1), marks = useShow(p, 2, N - 1);
  const total = useTransform(p, [at(2, 0.5), at(2, 0.62)], [0, 1]);
  const totalScale = useTransform(p, [at(2, 0.5), at(2, 0.62)], [2.2, 1]);
  const lockedIn = useTransform(p, [at(4, 0), at(4, 0.12)], [0, 1]);

  return (
    <section id="how" className="journey">
      <h2>How a booklet travels</h2>
      <div className="j-track" ref={track}>
        <div className="j-stage">
          <div className="j-line" aria-hidden><motion.span style={{ scaleY: line }} />{STEPS.map((s, i) => <Station key={s[0]} p={p} i={i} />)}</div>
          <ol className="j-steps">{STEPS.map((s, i) => <Step key={s[0]} p={p} i={i} />)}</ol>
          <motion.div className="j-book" style={{ rotate: tilt }} aria-hidden>
            <div className="j-foil"><div className="j-names">{NAMES.map((n, i) => <PassingName key={n} p={p} n={i} />)}</div></div>
            <motion.div className="j-slip" style={{ y: slipY, rotate: slipTurn, opacity: slipShow }}>
              <dl><div><dt>Name</dt><motion.dd style={{ opacity: nameIn }}>Asmita Pawle</motion.dd></div><div><dt>College</dt><motion.dd style={{ opacity: nameIn }}>Unranked college, Latur</motion.dd></div></dl>
            </motion.div>
            <div className="j-page">
              <motion.div className="j-layer j-brief" style={{ opacity: brief }}>
                <p>Java developer for our payments team. Keep REST APIs fast under load. <Strike p={p} from={0.2}>Only IIT/NIT graduates.</Strike> <Strike p={p} from={0.42}>CGPA above 8.5.</Strike> You will debug production incidents.</p>
              </motion.div>
              <motion.div className="j-layer" style={{ opacity: code }}>
                <pre>{"for (var line : cart) {\n  qtyBySku.merge(line.sku(),\n    line.qty(), Math::addExact);\n}"}</pre>
                <div className="j-dots">{Array.from({ length: TESTS }, (_, n) => <Dot key={n} p={p} n={n} />)}</div>
              </motion.div>
              <motion.div className="j-layer j-marks" style={{ opacity: marks }}>
                <CodeGrid alias="K-418" />
                <div><motion.b style={{ opacity: total, scale: totalScale }}>97</motion.b><span>out of 100</span><motion.em style={{ opacity: lockedIn }}>Marks locked</motion.em></div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
      <ol className="route">{STEPS.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ol>
    </section>
  );
}
