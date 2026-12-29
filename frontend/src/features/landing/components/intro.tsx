"use client";
import { useEffect } from "react";

const CODE = "418";
const LENGTH_MS = 3300;
const finish = () => { document.documentElement.dataset.intro = "done"; try { sessionStorage.setItem("skillproof.intro", "1"); } catch { /* private mode */ } };

/**
 * The opening: an answer booklet fills in its roll number, then tears along the
 * perforation and the two halves part to show the page. Pure CSS, so it runs
 * while scripts load. Plays once per tab; any key or press skips it.
 */
export function Intro() {
  useEffect(() => {
    const timer = setTimeout(finish, LENGTH_MS);
    window.addEventListener("keydown", finish);
    return () => { clearTimeout(timer); window.removeEventListener("keydown", finish); };
  }, []);
  return (
    <div className="intro" onPointerDown={finish} aria-hidden>
      <div className="intro-top"><p className="intro-name"><span>Skill</span></p></div>
      <div className="intro-bottom">
        <p className="intro-name"><span>Proof</span></p>
        <div className="intro-code">
          {CODE.split("").map((d, c) => (
            <span key={c}>{Array.from({ length: 10 }, (_, n) => <i key={n} data-on={String(n) === d} style={{ animationDelay: `${350 + c * 330 + (String(n) === d ? 200 : 0)}ms` }}>{n}</i>)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
