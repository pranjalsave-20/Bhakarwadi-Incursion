import { WarningCircle } from "@phosphor-icons/react/dist/ssr";

export function ErrorNote({ message, retry }: { message: string; retry?: () => void }) {
  if (!message) return null;
  return (
    <div className="error-note" role="alert">
      <WarningCircle size={20} aria-hidden /> <span>{message}</span>
      {retry && <button className="link" onClick={retry}>Try again</button>}
    </div>
  );
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return <div className="sheet loading" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>;
}
