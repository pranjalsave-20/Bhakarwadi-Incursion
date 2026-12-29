import Link from "next/link";
import { BriefCheck } from "@/features/landing/components/brief-check";
import { Filters } from "@/features/landing/components/filters";
import { Intro } from "@/features/landing/components/intro";
import { Journey } from "@/features/landing/components/journey";
import { PickOne } from "@/features/landing/components/pick-one";

export default function Home() {
  return (
    <>
      <Intro />
      <section className="hero">
        <div className="hero-copy">
          <h1><span>Mark the work.</span> <span>Tear off the name.</span></h1>
          <p>Two people want one Java job. This is all a résumé filter sees. Who gets the interview?</p>
        </div>
        <PickOne />
      </section>
      <Journey />
      <Filters />
      <BriefCheck />
      <section className="band doors">
        <h2>Three desks, one booklet</h2>
        <div>
          <article><h3>Companies</h3><p>Set a paper, mark booklets by code, lock a shortlist and invite your team to help.</p></article>
          <article><h3>Candidates</h3><p>Fix real code, see which tests passed, and decide who may read your name.</p></article>
          <article><h3>Reviewers</h3><p>Verify companies, settle flags, test for bias and read the full log.</p></article>
        </div>
      </section>
      <section className="closing">
        <h2>Let the work go first.</h2>
        <Link className="btn solid big" href="/signup">Create account</Link>
      </section>
      <footer className="foot"><p>SkillProof, a prototype for INCURSION 2027, problem FH-4. People and companies in the sample data are invented.</p><Link href="/login#samples">Open a sample account</Link></footer>
    </>
  );
}
