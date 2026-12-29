"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readHome, watchHome } from "@/lib/session";
import { Brand } from "./brand";

export function SiteHeader() {
  const home = useSyncExternalStore(watchHome, readHome, () => "");
  return (
    <header className="top">
      <Brand />
      <nav aria-label="Main"><Link href="/#how">How it works</Link><Link href="/#check">Check a job ad</Link></nav>
      <div className="top-act">
        {home ? <Link className="btn solid" href={home}>Open my desk</Link> : <><Link className="btn quiet" href="/login">Sign in</Link><Link className="btn solid" href="/signup">Create account</Link></>}
      </div>
    </header>
  );
}
