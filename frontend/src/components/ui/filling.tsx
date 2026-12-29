/** Page-level wait: a row of answer bubbles that fills. */
export function Filling({ label = "Loading" }: { label?: string }) {
  return <div className="filling" role="status"><span aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 90}ms` }} />)}</span>{label}</div>;
}
