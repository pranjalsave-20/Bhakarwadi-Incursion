import type { Strike } from "@/types/api";

/** A job brief with its pedigree filters crossed out. */
export function Struck({ text, strikes }: { text: string; strikes: Strike[] }) {
  // Offsets come from Python, which counts code points. Match that here.
  const chars = Array.from(text);
  const parts: React.ReactNode[] = [];
  let at = 0;
  strikes.forEach((s, i) => {
    parts.push(chars.slice(at, s.start).join(""), <del key={s.start} style={{ animationDelay: `${i * 180}ms` }}>{s.text}</del>);
    at = s.end;
  });
  return <p className="brief">{parts}{chars.slice(at).join("")}</p>;
}
