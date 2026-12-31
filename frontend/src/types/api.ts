export type Role = "student" | "company" | "admin";
export type Test = { id: string; label: string; group: string; status: "pass" | "fail" | "error" | "timeout"; ms: number; message: string };
export type RunResult = { status: "ok" | "compile_error" | "rejected" | "timeout"; tests: Test[]; output: string };
export type Check = { ok: boolean; text: string };
export type MarkRow = {
  key: string; label: string; by: "tests" | "examiner"; max: number; value: number | null;
  passed?: number; count?: number; proposed?: number | null; reason?: string; checks?: Check[];
};
export type Marks = { rows: MarkRow[]; total: number; complete: boolean };
export type BookletSummary = { alias: string; stage: string; marks: Marks | null; case_status: string | null };
export type TimelinePoint = { seq: number; kind: string; at: string; code: string; hash: string; passed: [number, number] | null };
export type Booklet = BookletSummary & {
  tests: Test[]; explanation: string; follow_up: { source: string; questions: string[] } | null;
  timeline: TimelinePoint[]; artifact_hash: string | null;
};
export type Strike = { start: number; end: number; text: string; why: string };
export type Paper = {
  strikes: Strike[]; skills: { id: string; label: string }[]; questions: string[]; source: string;
  sections: { name: string; minutes: number }[]; uncovered: string[]; task: { title?: string };
  validation: { name: string; ok: boolean; passed: number; count: number }[]; valid: boolean;
};
export type Campaign = {
  id: string; title: string; company: string; brief: string; status: "draft" | "review_ready" | "published" | "locked";
  cities: string; mode: string; employment: string; minutes: number; openings: number; shortlist_size: number;
  salary_min: number; salary_max: number; rubric: Record<string, number>; policy_hash?: string; paper: Paper | null;
  criteria: { key: string; label: string; by: string }[];
};
export type OpenPaper = Omit<Campaign, "paper" | "criteria" | "shortlist_size"> & { skills: { id: string; label: string }[]; ai_allowed: boolean; eligibility: string };
export type Shortlist = {
  status: string; size: number; ranked: BookletSummary[]; gates: { key: string; name: string; ok: boolean; detail: string }[];
  lock: { at: string; reason: string; hash: string } | null;
  comparison: null | {
    rows: { alias: string; resume: number; work: number; tier: string; cgpa: number }[];
    resume_top: string[]; blind_top: string[]; entered: string[]; left: string[]; resume_mean: number; blind_mean: number;
  };
  disclosures?: Record<string, { status: string; expires_at: string | null }>;
};
export type Identity = { name: string; email: string; college: string; degree: string; cgpa: number; alias: string; expires_at: string };
export type OwnBooklet = {
  id: string; alias: string; stage: "ready" | "repair" | "change" | "handed_in"; deadline: string | null; server_now: string; code: string;
  campaign: { id: string; title: string; company: string; minutes: number; ai_allowed: boolean; status: string };
  marks: Marks | null; tests?: Test[];
  skills?: { skill: string; evidence: { label: string; ok: boolean }[]; passed: number; practice: string | null }[];
  opportunities?: { title: string; have: string[]; missing: string[] }[];
  case?: { id: string; status: string; response: string; decision_reason: string } | null;
  disclosure?: { status: string; purpose: string; expires_at: string | null } | null;
};
export type TaskText = { title: string; story: string; rules: string[]; change_title: string; change: string; explain: string };
export type TaskInfo = { text: Record<string, TaskText>; log: string; change_signature: string };
export type CaseView = {
  id: string; alias: string; status: string; opened_at: string; saved_hash: string; artifact_hash: string; response: string;
  decision_reason: string; diff: string[]; simulated_reply: boolean; tests_saved: [number, number] | null; tests_final: [number, number];
};
export type Fairness = {
  at: string; passed: boolean; checks: { name: string; ok: boolean; detail: string }[];
  swaps: { alias: string; blind_change: number; resume_change: number; ok: boolean }[];
};
export type AuditEntry = { seq: number; at: string; actor: string; action: string; detail: string; hash: string };
export type AdminView = { cases: CaseView[]; fairness: Fairness | null; audit: AuditEntry[]; chain_ok: boolean };
export type Org = { id: string; name: string; website: string; about: string; status: "pending" | "verified" | "rejected"; reason: string; created_at: string };
export type Me = { id: string; role: Role; name: string; email: string; org: Org | null; demo: boolean; demo_key?: string | null };
export type SampleAccount = { key: string; label: string; detail: string };
export type Profile = { name: string; email: string; college: string; college_tier: string; degree: string; cgpa: number | null };
export type PaperRow = { id: string; title: string; status: Campaign["status"]; cities: string; minutes: number; created_at: string; booklets: number; handed_in: number; to_mark: number; flags: number };
