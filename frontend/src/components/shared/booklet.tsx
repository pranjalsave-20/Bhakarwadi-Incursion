import type { Marks, Test } from "@/types/api";

/** The code, bubbled in the way a candidate fills an answer sheet. */
export function CodeGrid({ alias }: { alias: string }) {
  const [letter, digits] = alias.split("-");
  return (
    <div className="code-grid" role="img" aria-label={`Booklet code ${alias}`}>
      <b className="code-letter">{letter}</b>
      {digits.split("").map((d, i) => (
        <div key={i} className="code-col">
          <b>{d}</b>
          {Array.from({ length: 10 }, (_, n) => <i key={n} data-on={String(n) === d}>{n}</i>)}
        </div>
      ))}
    </div>
  );
}

export function Bubbles({ tests }: { tests: { label: string; ok: boolean }[] }) {
  const passed = tests.filter((t) => t.ok).length;
  return (
    <span className="bubbles" role="img" aria-label={`${passed} of ${tests.length} passed`}>
      {tests.map((t, i) => <i key={i} data-on={t.ok} title={`${t.label}: ${t.ok ? "passed" : "not passed"}`} />)}
    </span>
  );
}

type Tr = (text: string) => string;
const asIs: Tr = (text) => text;
const STATUS = { pass: "Passed", fail: "Wrong answer", error: "Crashed", timeout: "Too slow" };

export function TestList({ tests, tr = asIs }: { tests: Test[]; tr?: Tr }) {
  return (
    <ul className="tests">
      {tests.map((t) => (
        <li key={t.id} data-status={t.status}>
          <i className="bubble" data-on={t.status === "pass"} aria-hidden />
          <span>{tr(t.label)}</span>
          <em>{tr(STATUS[t.status])}</em>
          {t.status !== "pass" && t.message && <code>{t.message}</code>}
        </li>
      ))}
    </ul>
  );
}

export function MarksTable({ marks, tr = asIs }: { marks: Marks; tr?: Tr }) {
  return (
    <table className="marks">
      <thead><tr>{["Section", "Marked by", "Out of", "Marks"].map((h) => <th key={h} scope="col">{tr(h)}</th>)}</tr></thead>
      <tbody>
        {marks.rows.map((r) => (
          <tr key={r.key}>
            <th scope="row">{tr(r.label)}</th>
            <td>{r.by === "tests" ? `${r.passed}/${r.count} ${tr("tests")}` : tr("Examiner")}</td>
            <td>{r.max}</td>
            <td className={r.by === "examiner" ? "ink" : undefined}>{r.value ?? <span className="pencil" title="Not marked yet">{r.proposed != null ? `${r.proposed}?` : "?"}</span>}</td>
          </tr>
        ))}
      </tbody>
      <tfoot><tr><th scope="row" colSpan={2}>{tr(marks.complete ? "Total" : "Total so far")}</th><td>100</td><td>{marks.total}</td></tr></tfoot>
    </table>
  );
}
