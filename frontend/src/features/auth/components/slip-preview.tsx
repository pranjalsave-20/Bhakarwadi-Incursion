import { CodeGrid } from "@/components/shared/booklet";

/** The booklet beside the form. What you type is written on the slip, above the tear line. */
export function SlipPreview({ rows, note }: { rows: [string, string][]; note: string }) {
  return (
    <div className="auth-book" aria-hidden>
      <div className="auth-slip"><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      <div className="auth-under"><CodeGrid alias="K-418" /><p>{note}</p></div>
    </div>
  );
}
