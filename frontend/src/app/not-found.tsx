import Link from "next/link";
export default function NotFound() {
  return <main id="main" className="page narrow"><h1>This page does not exist</h1><p>The link may be old, or the address may have a typing mistake.</p><Link className="btn solid" href="/">Go to the home page</Link></main>;
}
