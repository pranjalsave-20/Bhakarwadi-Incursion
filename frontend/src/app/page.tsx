import Link from "next/link";
import { PickOne } from "@/features/landing/components/pick-one";
import { TryName } from "@/features/landing/components/try-name";

const JOURNEY = [
  ["Set", "The company writes a brief. Agents strike out pedigree filters and prove the task works.", "Company"],
  ["Sit", "The candidate tears off the name slip and repairs a broken service, in English, Hindi or Marathi.", "Candidate"],
  ["Mark", "Tests mark the code. An examiner marks the rest, seeing only a booklet code.", "Company"],
  ["Check", "A reviewer settles any flag, then swaps names between booklets to prove marks do not move.", "Reviewer"],
  ["Open", "Marks lock. Only then can a candidate agree to share a name.", "Candidate"],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Mark the work.<br />Tear off the name.</h1>
          <p>Two people applied for one Java job. This is all a résumé filter sees. Who gets the interview?</p>
        </div>
        <PickOne />
      </section>

      <section className="band">
        <h2>How a booklet travels</h2>
        <ol className="route">
          {JOURNEY.map(([name, text, who]) => <li key={name}><b>{name}</b><p>{text}</p><span>{who}</span></li>)}
        </ol>
      </section>

      <section className="band try">
        <div>
          <h2>Ask our server for a name</h2>
          <p>Hiding a name on screen is easy to undo. Here the server itself refuses, and writes the attempt into the audit log.</p>
        </div>
        <TryName />
      </section>

      <section className="band doors">
        <h2>Choose a desk</h2>
        <div>
          <Link href="/student"><b>Candidate</b><span>Sit the paper and see what your code proves.</span></Link>
          <Link href="/company"><b>Company</b><span>Set a paper, mark booklets, lock a shortlist.</span></Link>
          <Link href="/admin"><b>Reviewer</b><span>Settle flags, test for bias, read the log.</span></Link>
        </div>
      </section>
      <footer className="foot">SkillProof, a prototype for INCURSION 2027, problem FH-4. All people, companies and jobs are invented. No real hiring decision is made here.</footer>
    </>
  );
}
