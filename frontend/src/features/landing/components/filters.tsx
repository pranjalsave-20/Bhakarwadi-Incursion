"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const ROWS = [["Only IIT/NIT", "CGPA above 8.5", "Premier institute", "Tier-1 colleges"], ["No backlogs", "Young and energetic", "60% throughout", "Fluent English"]];

/** Two lines of common filters slide against each other as you scroll, and get crossed out on the way. */
export function Filters() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(p, [0, 1], ["4%", "-34%"]);
  const right = useTransform(p, [0, 1], ["-34%", "4%"]);
  return (
    <section className="filters" ref={ref} aria-label="Filters common in job ads">
      {ROWS.map((row, r) => (
        <motion.ul key={r} style={{ x: r ? right : left }}>
          {row.map((text, i) => <motion.li key={text} initial="open" whileInView="cut" viewport={{ once: true, amount: 0.6 }}>{text}<motion.i variants={{ open: { scaleX: 0 }, cut: { scaleX: 1 } }} transition={{ duration: 0.45, delay: 0.25 + i * 0.16, ease: [0.16, 1, 0.3, 1] }} /></motion.li>)}
        </motion.ul>
      ))}
    </section>
  );
}
