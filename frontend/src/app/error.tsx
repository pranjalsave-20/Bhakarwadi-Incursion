"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main" className="page narrow"><h1>This page could not be shown</h1><p>Your saved work is safe on the server.</p><button className="btn solid" onClick={reset}>Try again</button></main>;
}
