/** Where a flow stands, drawn as a row of answer bubbles: filled when done, ringed for now. */
export function Steps({ items, current, label, small }: { items: string[]; current: number; label: string; small?: boolean }) {
  return (
    <ol className="steps" data-small={small} aria-label={label}>
      {items.map((s, i) => (
        <li key={s} data-state={i < current ? "done" : i === current ? "now" : "next"} aria-current={i === current ? "step" : undefined}>
          <i aria-hidden /><span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

export const COMPANY_STEPS = ["Write the brief", "Check and publish", "Candidates sit", "Mark", "Lock shortlist", "Invite"];
