# All About My Project — SkillProof

**INCURSION 2027 · Track 3 / Final Hour · FH-4 · Sponsored by The Painsparc Company**  
**Tagline:** Proof before pedigree.  
**Document:** Master product specification, engineering architecture and implementation guide · v1.0 · 11 December 2026  
**Status:** Proposed system; not implemented or independently validated. SkillProof is a working name, not a confirmed brand or trademark. All feature commitments describe the target product; the phases below distinguish the judge-ready minimum from later development.

> **Prototype note, 29 December 2026.** A working prototype now exists. It uses FastAPI and SQLite instead of the Go, PostgreSQL, Redis and Docker stack proposed below. See `docs/decisions/0001-initial-architecture.md` for the reason and `docs/status.md` for what is built. The rest of this document is still the target design.

## 1. The project in one minute

SkillProof is a complete, skill-first recruitment operating system for current students and graduates. A company defines a vacancy, its required competencies, compensation, eligibility, number of openings and hiring rounds. A multi-agent AI pipeline prepares role-specific work tasks, assessments, test cases, scoring rubrics and interview guides. Human employers approve them before publication. Students apply using anonymous campaign-specific identities, complete assessments in an integrated workspace, demonstrate their understanding through interactive follow-ups, and receive evidence-backed skill feedback. Reviewers examine questionable evidence before employers finalize a blind shortlist. After blind scoring is locked, a consented identity disclosure can enable a conventional interview and human-led selection.

**USP:** One auditable chain from employer requirements to real work to verified understanding to a transparent, simulated shortlist. We do not infer skill from college prestige, academic marks, facial expressions, accent, personality or AI-text detection alone.

**Five flagship innovations:** Skill DNA, Code DNA Replay & Mutation Challenge, Virtual First Day at Work, Fairness Firewall and Talent Resurrection Engine. Each is designed to solve a specific failure in conventional recruitment. Their combination is our proposed differentiation; no claim of a world-first is made.

**Three login types:** Student (current student or graduate), Company (recruiter, interviewer, organization owner) and Admin (verification, operations, review and audit). Subroles are permissions within these three portals, not additional public registration types.

## 2. Official problem statement, requirements and boundaries

FH-4: *Proof Over Pedigree: Hiring India's Overlooked Graduates on Skill, Not College Name*. Source: organizer's `Incursion2027_Track3_Final_Hour.pdf`, pages 6–7; general rules page 4. The objective is an open and fair system that lets any graduate demonstrate job-ready ability through real tasks, with employers able to trust the evidence while name, college and marks remain hidden until skills have been evaluated. Authenticity requires task validation, work evidence, interactive verification and transparent human review. Low-end mobile devices, slow networks and at least one Indian language beyond English must be supported.

| Official obligation | Implementation | Proof for judges |
|---|---|---|
| Functional prototype | End-to-end job campaign and assessment | Live scenario through all three portals |
| Practical role-specific tasks | DSA plus realistic backend debugging/API/SQL work | Run tests and inspect submitted changes |
| Blind evaluation | Identity vault + anonymous IDs + server-side access controls | Inspect employer view and denied identity API |
| Multiple authenticity methods | Validated tests, work snapshots, follow-up task, review | Flag one synthetic evidence inconsistency |
| Human review | Reviewer case queue, resolution and appeal | Show review reason and resulting state |
| Mobile/low bandwidth | Lightweight PWA, resumable drafts, text mode | Throttled connection and reconnect |
| Indian language | English, Hindi; Marathi also in scope | Switch language and complete a task |
| Required comparison | One role, >=3 synthetic candidates, résumé baseline vs blind shortlist | Show both lists, changes and method |
| Safe demonstration | Synthetic profiles, mock companies, mock services | Prominent simulation labels; no real hiring decision |
| Optional bonuses | Bias audit, first 100 candidates/5 employers plan, Rings proof-of-work | Audit output, onboarding plan, optional evidence adapter |

Rings is optional, not mandated. Bhashini or another language toolkit is a suggested tool, not a required vendor. No required language/framework, native desktop client, cloud provider, hardware or external exam provider is specified. Use public job postings only where lawful and licensed; no real personal data in the hackathon prototype. Do not take actual employment decisions or send real offer letters. All selection, ranking and matching in this prototype is explicitly simulated and human-reviewed. The developer must not silently replace practical assessment with a résumé parser or a chatbot.

## 3. Problem, users and differentiation

The supplied dossier describes graduate unemployment, hiring concentration at prestigious institutions and weak signaling value of college labels. It cites NITI Aayog, India Skills Report 2026 and academic studies (see Section 39). These are organizer-supplied claims, not independently verified statistics in this document; check original sources before publishing numeric claims. Our problem is narrower than solving unemployment: make practical skill evidence accessible and trusted enough for fair shortlisting.

| Approach | What it does well | SkillProof design response |
|---|---|---|
| Job boards | Publish and discover jobs | Connect discovery to blind assessment and interviews |
| Résumé filters | Process applications quickly | Exclude academic prestige from skill evaluation |
| Coding challenge tools | Test correctness | Add realistic work, revision evidence and adaptive verification |
| Video meetings | Facilitate interviews | Add scoped shared sandbox and structured evidence |
| Skill certificates | Portable achievement | Link each skill claim to inspectable validated tasks |
| Conventional proctoring | Observe exam events | Treat monitoring only as review signals; no automatic cheating verdict |

These are comparisons of product categories, not verified claims that commercial products lack these features. The target users include students in first to fourth year seeking internships, fresh graduates seeking work, small and midsize employers, campus-independent recruiters and authorized platform reviewers. Eligibility can include a relevant qualification or graduation status only when objectively necessary; do not allow college tier, caste, gender, age proxies or CGPA filters to drive blind ranking. Do not represent the system as legally compliant or validated for real recruitment without independent legal, accessibility and job-validity assessment.

## 4. Product modules and user permissions

| Portal | Subrole | Main authority |
|---|---|---|
| Student | Current student | Create private profile, browse eligible jobs, apply, attempt tasks, interview, view own evidence and appeals |
| Student | Graduate / ex-student | Same capabilities with graduation/experience profile and applicable opportunities |
| Company | Owner | Organization verification, memberships, published campaigns and configuration |
| Company | Recruiter | Draft/publish jobs, manage applications, schedule rounds, review blind results |
| Company | Interviewer | Assigned interview rooms and approved scorecards only |
| Company | Hiring reviewer | Review evidence and confirm simulated shortlist, with reason |
| Admin | Verification officer | Restricted identity/company verification before recruitment; cannot score cases they verified |
| Admin | Integrity reviewer | Pseudonymous evidence case handling, accommodations and appeals |
| Admin | Operations / auditor | Service health, aggregate metrics and audit logs; no routine access to identity vault |
| Admin | Security custodian | Exceptional vault access only with dual authorization, purpose and logging |

Enforce permissions in Go and database queries, not only in menus. Company staff must be scoped to their organization, campaign and assigned stage. Verification and assessment responsibilities must be separated. Admin portal is invite-only with MFA. Student accounts cannot self-assign other roles. Company owners may invite approved team members; no shared credentials.

## 5. Student onboarding, verification and profile

At registration choose `current_student` or `graduate`. Current students choose year 1, 2, 3 or 4 (allow other duration via configurable course metadata), course and expected graduation date. Graduates enter degree, graduation year and relevant experience status. Both supply contact credentials and verification consent. The private vault may contain name, email, phone, college, educational status and necessary verification records; marks are optional private fields, never a blind scoring input. The demo uses mock documents and synthetic people only.

Workflow: register → verify contact → submit mock enrollment/degree evidence → verification officer reviews → verified/needs correction/rejected verification → eligibility token issued → candidate can apply. Rejecting verification requires a reason and resubmission route. No government ID or real biometric matching in hackathon. Provide an alternate manual verification route. Do not publish student photographs, university domains, document filenames, GitHub usernames or other identity proxies to reviewers. A candidate can inspect consent, correct private profile data, withdraw applications and request deletion according to the retention policy.

Student dashboard: personalized job and internship discovery, bookmarks, applications with stage timelines, assessment calendar, scheduled interview room, practice arena, verified Skill DNA passport, personal performance analytics, targeted feedback and second-chance opportunities, notifications, language/accessibility settings and appeals. Practice results are clearly separate from hiring evidence. Optional consented passport sharing uses an opaque token, expiry and revocation; only the selected skill evidence is shared.

## 6. Company registration, social posts and job dashboard

Company onboarding requests organization name, description, sector, website, official contact, logo and mock verification evidence. Company ownership is verified before publication. Pending/rejected status is visible with resubmission. A recruiter can draft a vacancy while verification is pending but cannot publish it. Admin manages reported fraudulent vacancies. No real credentials or actual company impersonation in demo.

Company dashboard includes overview KPIs, company public profile, organization posts and announcements, job campaign builder, draft and published job lists, applicants, anonymous talent evidence, AI assessment studio, round pipeline board, calendar/interview rooms, review queue, simulated shortlist and offers, recruitment analytics, team management, integrations and audit trail. Public company posts are separate from vacancy records; support draft, publish, edit history, archive and report. Candidate feed shows relevant company announcements and active opportunities. Comments/likes are optional future features; do not allow social popularity to affect technical scores.

Recruiters may view pseudonymous applications only for their own campaigns. Interviewers receive the task and approved evidence necessary for their assigned interview. No downloadable raw identity data before consented reveal. Do not let a company search candidate college, identity, marks or protected characteristics during blind phases.

## 7. Job posting and recruitment campaign builder

The campaign wizard must support all fields below. Validate ranges, required fields and role eligibility before creating an immutable published version. Save draft at each step; preview the actual candidate view before publish.

| Step | Required configuration / controls |
|---|---|
| Company & role | Organization, role title, department, description, responsibilities, job family, level |
| Skills | Must-have and optional skills, language/framework, role-specific competence, proficiency and task mapping; e.g. Java, Spring Boot, SQL, DSA |
| Employment | Full-time, internship, part-time or contract; paid/unpaid disclosure where permitted; duration and start date |
| Compensation | Currency, min/max salary or stipend, period, benefits; disclose clearly |
| Location | Country, city/cities, on-site/hybrid/remote, relocation expectations |
| Eligibility | Current student years, graduates, relevant experience band or legally necessary qualification; no prestige filtering |
| Capacity | Number of openings, application cap if justified, per-round progression target, ties policy |
| Dates | Publish date, application deadline, test window, duration, interview windows, timezone, reschedule policy |
| Rounds | Reorderable aptitude, DSA OA, QA/MCQ, practical project, debugging, technical, system design and HR rounds; manual or AI-assisted task authoring |
| Round rules | Question count, easy/medium/hard mixture, allowed languages, AI/tool policy, permitted resources, accommodations, evaluation rubric, qualifying thresholds |
| Final review | Candidate instructions, monitoring consent, privacy notice, fairness constraints, reviewer assignments, version and approval |

Question difficulty is a target, not a guaranteed calibrated property. Role-specific DSA questions should reflect relevant problem-solving, not irrelevant framework trivia. Every assessed competency must connect to the approved job description. Company can duplicate campaigns and use templates, but must approve each new version. Material changes after applications start require notification, re-consent where necessary and a fair re-assessment policy; no silent retroactive scoring changes.

### Example campaign

Java Backend Developer · 10 simulated vacancies · Mumbai / hybrid · sample compensation ₹6–9 LPA (fictional) · students in final year and graduates · Java/Spring Boot/SQL. Round 1 aptitude (20 minutes); Round 2 DSA (45 minutes); Round 3 practical debugging/API work (60 minutes); Round 4 anonymous technical interview + mutation (20 minutes). HR/video discussion after blind lock. Demo may shorten durations and use 2 shortlist slots, clearly labeled. Actual durations and weights are employer-configured before publication.

## 8. End-to-end workflow and lifecycle state machines

1. Student and company complete synthetic verification; permissions activate.
2. Company creates a draft, defines role requirements, salary, locations, dates, eligibility, rounds and rubric preferences.
3. Requirement and planning agents create a structured competency/round blueprint. Employer reviews requirements, resolves ambiguity and approves job scope.
4. Generation/validation agents create tasks, reference solutions, hidden tests, equivalent variants and rubric. Employer reviews and locks version before publishing.
5. Student browses jobs and applies. Go generates a random campaign-specific alias; application evidence has no identity fields.
6. Scheduling assigns a test window and accommodations. Candidate receives localized instructions, tool policy and optional monitoring consent.
7. Student performs assessment in browser workspace. Code runs in isolated workers; autosave, test results and material revisions create evidence.
8. Evaluation produces component measurements and explanatory scorecard; separate authenticity check creates review flags if warranted.
9. Candidate completes a task-specific mutation or live follow-up. Human reviewer resolves evidence flags; student can respond or appeal.
10. Recruiter reviews anonymous evidence and confirms progression between approved rounds. Interviewers conduct pseudonymous collaborative text/code interviews before blind lock.
11. Fairness checks and baseline comparison run on synthetic data. Human employer approves/locks blind scores and shortlist with justification.
12. Eligible candidates explicitly consent to identity disclosure for a specified purpose and recipient; authorized post-lock video/HR discussion and mock offer can follow.
13. Student receives feedback, optional credential and eligible alternate-role/reassessment recommendations; aggregate analytics and audit remain available.

| Entity | State transitions |
|---|---|
| Verification | draft → submitted → in_review → verified / needs_correction / rejected; correction → submitted |
| Campaign | draft → planning → review_ready → approved → published → closed → archived; versioned revisions |
| Application | applied → eligibility_review → round_ready → in_progress → evidence_pending → review_pending → round_completed → next_round_ready / not_progressed → blind_finalized → disclosure_pending → disclosed / disclosure_declined → simulated_outcome; withdrawn where allowed |
| Attempt | scheduled → ready → active → paused_authorized / reconnecting → active → submitted / expired → evaluating → evaluated; invalidation requires human reason |
| Evaluation | pending → tests_complete → rubric_draft → review_required / review_ready → confirmed → locked; appeal yields a new audited version |
| Integrity case | open → assigned → candidate_response_requested → in_review → cleared / inconclusive / policy_violation_confirmed → appealed → resolved |
| Interview | scheduled → waiting → active → ended → scorecard_pending → confirmed / canceled / rescheduled |
| Disclosure | unavailable → eligible_after_lock → requested → consented / declined → granted → revoked/expired for future access |

Go validates every transition, actor permission, version and prerequisite in a transaction. No automated applicant rejection/advancement in the demo; machine scores are recommendations reviewed by humans. A confirmed policy issue is not a free-form AI judgment; use documented evidence and published rules. A withdrawal does not erase required audit records immediately; retention/deletion policy controls them.

## 9. Multi-agent architecture and orchestration

Use Python FastAPI and structured workers; a deterministic graph/workflow orchestrator can be implemented with LangGraph or explicit typed state-machine nodes. One model provider may serve multiple agents. Agents are logical services with separate instructions and tool allowlists, not necessarily eight models or eight microservices. Go owns all state, authorization, score locking and human approvals. Python returns proposals and measurements only. No autonomous hiring action, outbound email, shell access or privileged identity lookup by LLMs.

| Agent | Inputs | Output and acceptance gate |
|---|---|---|
| A1 Requirement Intelligence | Sanitized job brief, skills, eligibility and dates | `CompetencySpec` with ambiguity, role mapping and constraints; employer resolves conflicts |
| A2 Recruitment Planning | Approved competency spec, round preferences | `RecruitmentPlan` with sequence, time, types, weights and gate policy; employer approves |
| A3 Question Generation | Approved plan, allowed question catalog and difficulty | `TaskDraft` with prompt, constraints, reference, public/hidden tests, rubric and variants |
| A4 Assessment Validation | Task draft, reference code, test harness and rubric | Validation report; test references, boundary cases, ambiguity, accessibility and difficulty; invalid drafts cannot publish |
| A5 Code Evaluation | Pseudonymous submission, deterministic test/benchmark results, rubric | Evidence-linked quality/complexity suggestions with uncertainty; confirmed by reviewer |
| A6 Authenticity & Evidence | Authorized workspace revision events, artifact digests, follow-up results | Review flag, reason, evidence pointers and alternative explanations; never cheating verdict |
| A7 Interview & Mutation | Submitted work, competency gaps, approved constraints | Candidate-specific bounded follow-up prompts and scoring guide; interviewer approves |
| A8 Fairness & Ranking | Approved rubric, confirmed scores, evidence status, synthetic audit pairs | Consistency report and explainable simulated ordering; human final approval |
| A9 Opportunity Coach (extension) | Candidate's own skill evidence, eligible vacancies and preferences | Opt-in practice and alternative-role suggestions; no guaranteed success probabilities |
| A10 Localization Assistant (extension) | Approved UI strings / task text, glossary | Draft Hindi/Marathi variants; technical equivalence reviewed before use |

A1→A2→human approval→A3→A4→human approval→publish; A5/A6 operate after submission, A7 prepares verification; A8 operates only on confirmed comparable evidence. A9/A10 are supporting agents, not extra hiring decision authorities. Each execution has job ID, schema version, input digest, prompt/model version, token budget, output schema, status and trace. Validate output with Pydantic; reject unknown fields; timeouts, bounded retries and circuit breakers. Quarantine malformed results. Cache only appropriate non-personal artifacts by version hash. Prompt injection defense: treat job descriptions, code comments, logs and submitted files as untrusted data; delimit data, restrict tools, never obey embedded instructions. No hidden test solutions or private student data sent to candidate-facing assistants. LLM outage fallback: approved seed tasks, deterministic tests, manual interview prompts and template scorecards, labeled accurately.

### Typed example agent output

```json
{
  "schema_version": 1,
  "campaign_id": "demo-java-01",
  "competencies": [
    {"id": "java", "label": "Java problem solving", "evidence_types": ["test_run", "mutation"]},
    {"id": "api", "label": "REST API debugging", "evidence_types": ["patch", "integration_test"]}
  ],
  "rounds": [{"key": "dsa", "duration_minutes": 45, "task_count": 2, "difficulty": "medium"}],
  "requires_human_approval": true,
  "warnings": []
}
```

## 10. Complete feature inventory and delivery priority

P0 = judge-ready core; P1 = advanced demonstrable slice; P2 = full product expansion, not removed from scope. Mandatory FH-4 requirements are P0. Every feature must have genuine implementation or be visibly marked prototype/fixture/planned; do not present static placeholders as working services.

| ID | Feature | Behavior | Phase |
|---|---|---|---|
| F01 | Three login portals | Role-aware registration, login, logout, permissions | P0 |
| F02 | Student type selection | First–fourth year and graduate profile | P0 |
| F03 | Student verification | Synthetic document/contact verification and correction | P0 |
| F04 | Company verification | Mock organization review before publication | P0 |
| F05 | Company profile and posts | Public info, announcements, publish/archive/report | P1 |
| F06 | Complete job campaign wizard | Role, skills, salary, openings, dates, cities, internship, eligibility | P0 |
| F07 | Job and internship feed | Search, filter, bookmark, view requirements | P0 |
| F08 | Anonymous applications | Campaign-scoped aliases and status | P0 |
| F09 | Visual recruitment builder | Reorderable configurable rounds and rules | P0; drag-and-drop P1 |
| F10 | Requirement analysis | A1 structured skill extraction | P0 |
| F11 | Recruitment planning | A2 creates approved workflow | P0 |
| F12 | AI assessment authoring | A3 questions, tasks, rubric, tests | P0 |
| F13 | Assessment calibration | A4 validation, reference and variants | P0 |
| F14 | Scheduling | Exam windows, deadlines, accommodation, timezone | P0 |
| F15 | Aptitude/QA/MCQ | Answer choices, explanation and approved answer keys | P0 |
| F16 | DSA coding IDE | Monaco editor, run/test/submit, multiple languages | P0 |
| F17 | Practical project workspace | Repository, file tree, terminal/test actions, synthetic API/SQL | P0 |
| F18 | Isolated code execution | Restricted workers with resource limits and hidden tests | P0 |
| F19 | Exam monitoring | Disclosed camera/mic/screen/fullscreen permissions and review signals | P1; no mandatory video for mobile |
| F20 | Secure exam desktop | Optional native/secure-browser integration, constrained capabilities | P2 |
| F21 | Resumable sessions | Server timer, autosave, reconnect and network recovery | P0 |
| F22 | Technical scoring | Correctness, performance, quality, rubric and feedback | P0 |
| F23 | Proof-of-work timeline | Meaningful workspace snapshots and test events | P0 |
| F24 | Evidence authenticity | A6 flag reasons, alternative explanations and links | P0 |
| F25 | Human review console | Case queue, reasons, candidate response and resolution | P0 |
| F26 | Code DNA Replay & Mutation | Inspect revisions, task-specific follow-up | P0 mutation; P1 visual replay |
| F27 | Skill DNA graph | Skill-to-evidence links, freshness and confidence | P1 |
| F28 | Verified skill passport | Portable consented evidence with revocable link/QR | P1 |
| F29 | Virtual First Day | Mock incident, repo, logs, database and AI teammate | P1 (basic real-work task P0) |
| F30 | Live technical interview | Anonymous chat and collaborative editor | P0 basic live follow-up; P1 editor |
| F31 | Integrated video meeting | Audio/video, share, room controls, consent after blind lock | P1/P2 |
| F32 | System design whiteboard | Shared canvas, diagram and evidence snapshot | P1 |
| F33 | AI interview assistant | Role/work-specific prompts and bounded guidance | P1 |
| F34 | Blind skill scorecard | Evidence-linked component scores and limitations | P0 |
| F35 | Blind shortlist review | Human-approved simulated progression and frozen scores | P0 |
| F36 | Consented reveal | Post-lock identity request/grant/expiry/audit | P0 |
| F37 | Simulated offer workflow | Human review, mock selection and notifications | P1 |
| F38 | Résumé baseline comparator | Same candidates, transparent baseline and list delta | P0 |
| F39 | Fairness Firewall | Counterfactual audits and prohibited-input checks | P1 (blind integrity P0) |
| F40 | Talent Resurrection | Skill gaps, alternate roles, eligible reassessment | P1 |
| F41 | Smart skill matching | Candidate-facing eligible role suggestions and reason | P1 |
| F42 | Practice arena | Separate practice tasks and personalized feedback | P1 |
| F43 | AI-on vs AI-off | Explicit separate allowed-tool tracks and evidence | P1 |
| F44 | Question variation | Equivalent variants, reference and difficulty review | P1 |
| F45 | Anonymous technical debate | Text reasoning with structured human rubric | P2 |
| F46 | Team work simulation | Synthetic collaborative project and contribution evidence | P2 |
| F47 | English/Hindi/Marathi | Localized UI and equivalent task instructions | P0 English/Hindi; Marathi P1 |
| F48 | Low-bandwidth PWA | Lightweight text-first view, drafts, offline cache | P0 |
| F49 | Accessibility & accommodations | Keyboard, captions, extra time, monitoring alternative | P0 |
| F50 | Candidate appeals | Review, correction, versioned resolution | P0 |
| F51 | Notifications/calendar | In-app schedule and reminders; sandbox email adapters | P0 in-app; P1 optional channels |
| F52 | Recruiter team management | Scoped membership, interviewer invitations | P1 |
| F53 | Employer analytics | Round funnel, score distribution, review reasons | P1 |
| F54 | Student analytics | Personal skill breakdown and evidence gap | P1 |
| F55 | Admin analytics | Platform health, verification, fairness and reports | P0 basic; P1 advanced |
| F56 | Audit trail | Append-only events, disclosure history and policy versions | P0 |
| F57 | Rings integration | Optional authorized proof-of-work evidence adapter | P2 / bonus if feasible |
| F58 | Evidence expiry | Mark older evidence stale, reassess before reuse | P1 |
| F59 | Simulation lab | Seed/reset fictional campaigns, candidates, review cases | P0 |
| F60 | Regional-language voice helper | Optional audio prompts/captions, text alternative | P2 |
| F61 | University-independent discovery | No college-based ranking or job recommendation | P0 |
| F62 | Opportunity analytics | Aggregated demand and verified skills, no small-cohort disclosure | P2 |
| F63 | Grievance/reporting | Fraudulent posts, access issues and candidate complaints | P0 basic |
| F64 | Recruiter accountability | Precommitted weights and human rationale | P0 |
| F65 | Credential verification | Signed evidence manifest and verification status | P1 |

## 11. Flagship 1 — Skill DNA and portable evidence passport

Skill DNA is a graph of competencies connected to validated task outcomes, human review records and interactive explanations. Do not infer a broad skill from a single quiz. Each evidence item references task version, rubric criterion, observed measurement, evaluation method, evidence hash, review status and date. Show a graph or radar only alongside a text/table alternative and raw evidence. Do not expose unreviewed proctor footage or sensitive personal information. Display sample count, coverage, recency and uncertainty; missing evidence is not a score of zero.

Example: Java → task J01 hidden tests 9/10 → mutation M01 confirmed → code quality rubric 4/5. SQL → query correctness + execution-plan comparison. A portable passport includes only candidate-selected, authorized artifacts, not employer confidential prompts or solutions. Use signed server attestations (e.g., Ed25519) over a canonical manifest; verify signature and revocation on an opaque verification URL/QR. A cryptographic signature proves the issuing service attested to a record, not that the candidate independently authored it. Older evidence can be labeled stale according to documented competency-specific policy. No permanent public identifiers or cross-campaign tracking by employers.

**Acceptance:** a reviewer can click each skill and inspect relevant evidence; candidate can revoke a shared passport; missing/expired evidence is labeled; identical private identities are never shown in graph. Example values in seeded profiles are explicitly synthetic.

## 12. Flagship 2 — Code DNA Replay & Mutation Challenge

Record task-local material events: initial file version, editor patch checkpoints, explicit run/test/submit events, reference to approved allowed tools, elapsed active task time and final artifact. Avoid raw global keystroke capture, background activity, clipboard contents outside the assessment or invasive fingerprinting. Store sequence numbers and content hashes; compress deltas and checkpoint full versions. Candidate can inspect collected evidence. A gap caused by offline mode remains a gap, not a cheating verdict.

A7 proposes a small modification grounded in the candidate's work and original competency. Examples: add pagination to API, handle streaming input, fix transaction rollback, optimize SQL query, handle duplicate events or write one missing edge-case test. The employer/reviewer approves scope, comparable difficulty and rubric; candidate receives a clear bounded time and allowed-resource policy. Evaluate using deterministic tests plus explanation. For live verification, ask the candidate to explain a design choice and make the change in a sandbox. Text-based live follow-up works without camera.

**Acceptance:** timeline replays code revisions with test evidence; mutation generates a relevant task and runs tests; a synthetic inconsistent artifact triggers a reasoned flag; human clears or resolves the case after candidate response. No AI-generated code detector as a sole source of judgment. No assertion that revision patterns prove authorship.

## 13. Flagship 3 — Virtual First Day at Work

Simulate realistic tasks in a fictional employer environment, not live infrastructure. Backend scenario: checkout endpoint returns HTTP 500 after a change; candidate examines mock logs, a starter repository, seeded database, API contract and unit/integration tests. The task is to fix behavior without breaking clients, add tests and explain the trade-off. Other templates: SQL report correction, QA regression triage, frontend accessible form repair, DevOps mock deployment issue and basic system design. All fixture repositories and datasets must be licensed or team-created.

Workspace includes file tree, editor, test runner, synthetic application logs, mock metrics, task checklist, optional virtual teammate and controlled requirement changes. A teammate agent answers questions about published task context only; allowed-tool policy determines whether AI guidance is available. It must not secretly give answers to selected candidates. Each candidate receives comparable task version and calibrated change events. Evaluate correctness, regression protection, maintainability, prioritization and explanation using published rubric. Role-specific task does not require unpaid real work for the employer.

**Acceptance:** candidate runs a failing test, changes code, reruns successfully, handles an approved follow-up change and receives evidence-backed scorecard. Reset restores deterministic starting state.

## 14. Flagship 4 — Fairness Firewall and counterfactual audit

Fairness is a system property, not a single percentage. Prevent forbidden identity attributes from entering scoring inputs at all; sanitize identifiers from document metadata, logs, repository paths and model payloads. Test the same synthetic work evidence with altered names, college labels and marks in the private fixture. The public scoring input hash and deterministic score should be identical. Also test equivalent localized tasks, approved accommodations and reconnect behavior. Do not use face, voice, inferred gender, ethnicity, caste, disability, emotion or personality to rank. Audit data is synthetic, isolated and never supplied to recruitment models.

Precommit rubric weights and thresholds before attempts; expose version hash and lock time. Test unauthorized identity requests, cross-tenant queries, disguised identifiers, late rubric edits and model nondeterminism. LLM-derived qualitative scores must use a calibrated rubric with human confirmation and explicit uncertainty. Report absolute paired score differences, rank/selection differences and review outcomes. Run repeated qualitative evaluations on fixtures and report variance, not guaranteed invariance. Do not claim demographic parity or elimination of bias based on 3 candidates. For production require external validation, applicable legal review and accessibility assessment.

**Acceptance:** paired fixtures with identical work yield identical deterministic scores; unauthorized access and post-lock rubric changes fail; audit shows pass/fail, test version and evidence; a failed audit blocks shortlist approval until human review and remediation.

## 15. Flagship 5 — Talent Resurrection and candidate opportunity coach

A candidate who does not progress should receive constructive, evidence-specific feedback, not a vague rejection. Separate demonstrated strengths from areas with missing or weak evidence. Candidate-facing matching compares approved job competencies to their consented verified evidence and eligibility preferences. Use transparent rule-based overlap first; optional embeddings/pgvector support discovery, never sole score or hidden ranking of applicants. Show coverage and reasons rather than invented hire probabilities. Do not leak one employer's private evaluation to another without permission.

Offer optional targeted practice, alternative role suggestions (e.g. QA automation, SQL development, API engineering), and an equivalent reassessment if the employer's policy permits. The same policy must be available to comparable applicants with an equivalent task and recorded version. Practice scores are not automatically transferred into hiring. Candidate controls sharing and can ignore recommendations. No promise of employment. In the hackathon, all suggested opportunities are fictional.

**Acceptance:** seeded candidate views skill gaps, a relevant practice task, a transparent eligible-role match and policy-based reassessment path. No hidden automatic application, external message or selection change.

## 16. Assessment center and secure examination workspace

Student receives localized invitation, exam rules, allowed tools, system check, time window and accommodation information. A readiness screen checks device capability, network, editor compatibility and any disclosed camera/mic permissions. Offer a text-first equivalent and manual follow-up if permissions or device requirements are not feasible. The exam shell contains task navigation, problem statement, editor/file tree, language/runtime selector, public tests, run/submit controls, timer, network status, help and autosave status. For aptitude/QA use single/multiple choice, short response and approved answer keys. For practical jobs load a versioned starter project, test dataset and sandbox tools. Candidate can navigate only permitted rounds; the server is authoritative for deadlines and allowed attempt state.

| Capability | Implementation rule |
|---|---|
| Timer | Server UTC start/deadline + approved extension; client countdown only; grace/reconnect policy published |
| Draft saving | Debounced IndexedDB local draft + versioned server checkpoints; conflict resolution and acknowledgement |
| Run | Limited public tests; per-attempt rate/concurrency limit; visible stderr sanitized |
| Submit | Idempotent final artifact hash and immutable snapshot; hidden tests run server-side |
| Expiry | Freeze latest acknowledged submission or review interruption per published policy; do not silently discard local work |
| Monitoring | Optional/disclosed full-screen, visibility changes, workspace paste events, camera/mic/screen sharing with clear state and consent |
| Integrity | Observation is a flag only; no facial recognition, gaze/emotion scoring, biometric ranking or covert OS surveillance |
| Desktop option | P2 native client or secure-browser integration; signed software, explicit permissions, documented exit and uninstall; not mandatory for P0 |
| Recovery | Resume attempt after authentication and state reconciliation; server verifies current stage and checkpoint version |

A browser cannot close or inspect arbitrary background processes or reliably prevent external help. Do not claim otherwise. A native kiosk mode also cannot guarantee cheating prevention and must be optional with reasonable alternatives. Do not force candidates to disable security software or grant administrator privileges. Camera recordings, if ever enabled in a later validated pilot, are accessible only to authorized integrity reviewers and separated from hiring score data. For this hackathon use simulated monitoring events, generated media and permission demonstrations without collecting real applicant media. AI-assisted and AI-restricted modes have explicit tool policies, equivalent assessments and separate results; no automatic inference that using AI is misconduct. Measure the job-relevant ability to verify and explain AI-assisted work.

## 17. Code runner, practical sandboxes and test harness

The runner is a separate trust boundary from the public Go API, database and AI workers. Start with a bounded DSA harness for Java and Python; add Go, C++, JavaScript/TypeScript and SQL as supported and tested runtime images. Practical Spring Boot tasks use prebuilt dependencies, mock repository and ephemeral database; compilation and integration tests have their own documented time/resource budgets. Do not install packages from the internet during untrusted execution. Keep tests and fixture versions in the platform-owned task catalog.

Execution flow: Go authorizes attempt and stores code artifact → runner queue receives an opaque job reference → worker fetches only authorized input via scoped expiring credentials → starts isolated execution with no network → runs public or hidden harness → returns structured measurement → Go records result and notifies student. Use a hardened sandbox implementation (e.g. gVisor/runsc for containers, Firecracker microVMs as a later option, or vetted Judge0 deployment with independent isolation review). Plain Docker alone is not a sufficient security boundary for hostile code. Run local hackathon execution on an isolated host/VM; if hardening unavailable, use trusted prewritten fixture execution only and label that limitation.

| Control | Required baseline |
|---|---|
| Isolation | Dedicated runner workers, non-root user, no Docker socket, no host mounts, no privileged mode, no cloud metadata access |
| Network | Egress and ingress denied during execution; no service credentials, isolated namespaces; broker transfers inputs/outputs |
| Resources | CPU, memory, wall-clock, process/PID, disk, output and concurrency caps; kill process tree at timeout |
| Filesystem | Read-only base, bounded ephemeral work directory; clean between runs; block path traversal/symlinks in uploaded archives |
| Test secrecy | Keep hidden inputs/expected results out of student bundles and candidate-facing logs; public feedback is coarse |
| Reproducibility | Runtime image digest, task version, harness version, resource policy and benchmark metadata |
| Error states | Queued, running, passed, failed, compile_error, runtime_error, timeout, resource_limit, infra_error; infra errors do not penalize candidate |
| Practical services | Ephemeral per-attempt DB and mock HTTP services inside isolated network; no production dependencies |

Example initial policy: DSA run 2 CPU seconds per case and 256–512 MiB memory, total run wall clock 15 seconds (tune per runtime); compile separately with bounded resources. Practical tasks get a separate, measured profile. These are starting targets, not universal safe or performance guarantees. Benchmark time and memory using multiple controlled runs with fixed environment, warmup where needed and robust statistics. AI may suggest complexity, but test performance and review supply evidence. Do not compare raw execution times across different languages/hosts without normalization. Return only approved diagnostics. Malicious fixture tests and escape testing must occur in owned disposable infrastructure, never external systems.

## 18. Evaluation, scoring, shortlisting and explainability

Employer approves versioned rubric before any candidate begins. Each round has required competencies, score criteria, possible points, evidence source, qualifying policy and accommodations. Objective tests use deterministic measurement. Subjective code quality, complexity reasoning and explanation use behavior-anchored criteria with human confirmation; show uncertainty and separate missing evidence from failure. Never use a vague opaque AI fit score for hiring.

| Criterion (example practical round) | Points | Evidence |
|---|---:|---|
| Functional correctness | 35 | Weighted deterministic unit/integration tests |
| Code optimization | 20 | Controlled performance tests and justified complexity |
| Maintainability / quality | 15 | Approved checklist; human-reviewed static analysis |
| Technical understanding | 15 | Explanation and mutation rubric |
| Edge-case handling | 10 | Held-out boundary cases and tests written |
| Job-relevant time management | 5 | Approved active task budget, not network/device delay |
| Total | 100 | All evidence and policy versions linked |

Example formula: `round_score = Σ(weight_i × normalized_component_i)` where weights sum to 100 and component values range 0–1. For a campaign with multiple scored rounds, `campaign_score = Σ(round_weight_r × round_score_r) / 100`, provided comparable required evidence is complete. HR after disclosure is not used to retroactively change locked blind technical scores. If a component is missing, mark pending rather than silently assigning zero or renormalizing. Use time only if genuinely role-related; the default may set time weight to zero and redistribute it before publication. Network failures and approved accommodations are excluded from penalties.

A simulated shortlist displays confirmed skill scores, evidence references, rubric version, review status, strengths/limitations and tie policy. Human recruiter reviews each recommendation and records reasons. Do not let an algorithm automatically reject, advance, hire or send offers. Ties use a preapproved relevant criterion or human review, not college, name, submission timestamp or random hidden weights. Integrity cases are a separate state: unresolved flags prompt review and candidate response, not an automatic deduction. Review overrides require structured justification, evidence and version history. Lock snapshots once approved; any appeal correction creates a new version and triggers an explicit review, not silent changes.

## 19. Interview and meeting platform

Stage-aware meeting room supports scheduling, reminders, waiting room, participant roles, microphone/camera permission, audio/video, screen sharing, text chat, collaborative editor, shared system-design whiteboard, SQL sandbox, run tests, technical prompts and structured evaluation. Use WebRTC via a managed or self-hosted LiveKit SFU with TURN/STUN where necessary; short-lived room tokens scoped by Go, no arbitrary room join. Yjs + a scoped collaboration server can synchronize editor/whiteboard updates; store snapshots and versioned evidence, not every cursor movement. Use a plain text/HTTP fallback for low bandwidth and accessible keyboard interaction.

Before blind lock: pseudonymous participant labels, text/shared editor and whiteboard only by default. No face, actual voice, private filenames, external profile links or unrestricted screen share visible to recruiters. If a separate verification officer needs identity evidence, use isolated process and never expose it to scorers. After lock and candidate consent: conventional video/HR meeting may reveal identity; scores remain locked. Explicit consent before recording; no recording by default; transcript is optional, reviewed, scoped and deletable. Never infer emotion, personality or competence from voice/appearance. Room code and evidence artifacts are access-controlled. Candidate may request reschedule or an equivalent nonvideo interview.

A7 drafts work-specific questions and modification tasks. Interviewer approves questions and records rubric observations; AI can summarize only provided consented content and must not fabricate answers. Interview scorecard captures prompt, evidence, criterion, score justification, reviewer and timestamp. No hidden AI real-time answer feed during AI-restricted rounds. The MVP can demonstrate a live anonymous chat and shared code snapshot plus mutation; full SFU and screen sharing are separate P1/P2 features with real integration tests before calling them implemented.

## 20. Admin console, human review and appeal workflow

Admin landing shows verified/pending students and companies, open integrity cases, grievances, service health and aggregate demo metrics. Verification module has restricted document view, reason codes, review assignment, accept/request correction/reject and audit. Integrity queue shows alias, policy version, issue category, evidence timestamps, candidate response, possible benign explanation, review status and assigned reviewer. Reviewer cannot see raw private identity or use college/marks. Sensitive proctor artifacts (if authorized in later pilot) remain isolated; never show them to employer before blind lock. Company hiring reviewers receive sanitized finding and evidence sufficient for the decision, not unrelated surveillance content.

Case handling: open → assign reviewer → inspect evidence → request explanation or equivalent follow-up → clear / inconclusive / confirmed policy violation with reason → notify candidate → appeal window → independent reviewer decision. Do not equate copy/paste, gaze, background noise, disability accommodations or connectivity issues with cheating. A candidate can challenge an incorrect technical score, task ambiguity, accessibility issue or integrity flag. Store original and amended decisions; show resolution to affected parties without exposing other candidates. Reports of fraudulent employer posts use a separate moderation workflow. Security events escalate to authorized operations, not candidate evaluators. Admin cannot bypass blind rules through exports or search endpoints.

## 21. Identity vault, application privacy and access model

Use two logical trust domains: identity service/vault and recruitment service. For production use separate database credentials, schemas or separate databases, network policies and encryption keys; separate DB is preferred. The recruitment database uses random internal candidate subject and random per-campaign alias. The vault alone maps identity subject to aliases; no client-controlled mapping. Only `verified`, eligible-stage attestation and minimally required qualification claims cross the boundary. Credentials are stored in an OIDC provider; recruitment tokens use opaque subject and scoped role, never name/email/college claims sent to company APIs. Separate student self-profile routes may reveal their own private details after reauthentication.

```text
Private onboarding                     Blind recruitment
Student -> Verification service       Student -> Campaign application
                |                                   |
         Identity vault DB <--- scoped alias issuance ---> Recruitment DB
                |                                   |
         Restricted identity                    Anonymous work evidence
         officer + audit                        Recruiter/reviewer/AI
                |                                   |
                +-- consent + approved blind lock --> scoped reveal grant
```

No name, marks, college, profile photo, document metadata, personal repository path, email, phone, face/voice, unique external ID or free-text leakage in blind DTOs, AI context, analytics, logs, WebSocket messages, exports or evidence download names. Strip EXIF/file metadata and scan task text for incidental identifiers; flag for review and redact safely without altering technical evidence. Use DTO allowlists and automated contract tests. Do not rely on visual blurring or UI hiding. For admin exceptional access use dual approval, purpose, time-limited scope and audit; no routine access during evaluation. No absolute anonymity promise: verification operators and authorized infrastructure custodians can have controlled access; metadata and free text can create re-identification risks. Prevent cross-campaign alias correlation in employer views. Candidate consent alone is not sufficient to reveal before required blind lock.

Disclosure workflow: all specified blind scores confirmed and immutable → recruiter requests specific disclosure → candidate sees organization, fields, purpose, expiry → consent or decline → Go validates permission + consent + lock → vault issues short-lived grant → access logged. Revocation stops future access, cannot retract data already viewed. Do not reveal through notifications, logs or general exports. Demo uses entirely fictional identities and consent records.

## 22. Accessibility, multilingual support and low-bandwidth mode

English and Hindi are mandatory demo locales; Marathi is an agreed extension. Use `next-intl` or equivalent message catalog, localized dates/timezones, plain language, glossary for technical terms and Unicode input. Translation may use Bhashini or a chosen provider for draft text, but approved task translation must preserve semantics, constraints, examples and difficulty. Keep programming keywords unchanged. Provide language selector before login, persistent preference and task-level toggle without timer reset. Human review of task variants; mark unreviewed translations unavailable instead of silently changing meaning. Candidate can answer technical explanations in supported languages; use human-reviewed translation where necessary. Optional speech assistance includes transcript/captions and a text alternative.

Mobile-first: compressed SVG/icons, lazy-load Monaco/video/chart modules only when required, minimal initial JS, system font fallback, responsive touch targets, list view instead of mandatory charts, text-based assessments and follow-up. PWA service worker caches public shell and approved task metadata only; no hidden tests, identity documents or private media in shared-device caches. IndexedDB holds attempt-specific drafts with explicit local-device warning; clear after submission/logout and enforce expiration. Offline does not imply offline server-side code execution or permission to extend deadlines; sync drafts when connected, disclose state and route interrupted attempts to review.

Target WCAG 2.2 AA design and manual verification (not a compliance certification): keyboard-only navigation, visible focus, semantic labels, screen reader announcements for timer/test status, sufficient contrast, accessible editor alternative, reduced motion, captions and nonvideo accommodations. Avoid color-only pass/fail. A lightweight assessment page must work with low-end phone viewport and throttled network; measure initial transfer size, time to interaction and reconnect data loss. Publish supported devices and test limits; do not force a high-bandwidth webcam as the sole way to participate.

## 23. Final technology stack and why

The user specified Next.js, Go, Python, Redis, Docker and WAF, with a modern production-oriented stack. Below is the proposed concrete selection. Pin compatible supported versions in lockfiles at implementation time; this document does not assert latest releases or installed integrations. Avoid unnecessary technology duplication. Prefer a modular Go API, separate AI workers, runner and optional RTC rather than dozens of microservices.

| Layer | Selection | Responsibility |
|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Three portals, SSR/public pages, client assessment workspace |
| UI | Tailwind CSS, shadcn/ui/Radix, Lucide, Motion | Accessible design system, controlled motion |
| Forms/data | React Hook Form + Zod, TanStack Query | Validation, API state, retries |
| State | React local state; Zustand only for complex workspace state | Avoid duplicated server cache |
| i18n/PWA | next-intl, service worker + IndexedDB (Dexie optional) | English/Hindi/Marathi, draft recovery |
| IDE | Monaco Editor, accessible text fallback | Coding, file navigation, diagnostics |
| Whiteboard/graphs | tldraw or Excalidraw (license review), React Flow, Recharts | Workflow, skill graph, diagrams and analytics |
| API | Go, chi router, pgx + sqlc | Auth enforcement, business state, transactions and APIs |
| Contract | OpenAPI 3.1, JSON Schema, generated TS client | Typed boundary, contract tests |
| AI | Python, FastAPI, Pydantic, LangGraph or explicit DAG | Agent workflows, LLM adapters, structured output |
| Model | Provider-neutral Gemini/OpenAI/other licensed model adapter | Approved prompts and bounded inference; fixture fallback |
| Database | PostgreSQL; pgvector optional | Durable records; optional candidate-facing semantic discovery |
| Cache/queue | Redis Streams + consumer groups, Redis TTL cache | Async jobs, ephemeral status and rate limits; not source of truth |
| Events | PostgreSQL transactional outbox + Redis Streams | Reliable domain events, idempotent consumers |
| Real-time | Go WebSocket/SSE; Yjs collaboration service optional | Assessment and pipeline progress, shared editor |
| Authentication | OIDC / Keycloak or managed OIDC provider | Identity, MFA, token validation, role assignment |
| Vault | Separate PostgreSQL credentials/database + KMS envelope encryption | Identity and restricted disclosure |
| Object store | S3 / local MinIO | Versioned work artifacts, encrypted evidence, signed URLs |
| Code runner | Dedicated isolated runner, gVisor or vetted Judge0; microVM later | Untrusted code tests with strict isolation |
| Runtime fixtures | Prebuilt JDK/Python/Go/Node images, ephemeral PostgreSQL | Repeatable task execution |
| Video | WebRTC, LiveKit, coturn if self-hosted | Stage-aware meetings and collaboration |
| Translation | Bhashini or approved provider, reviewed message catalogs | Draft regional-language content |
| Notifications | In-app first; sandbox email/SMS adapters later | No real outbound notifications in demo |
| Security edge | AWS WAF + CloudFront/ALB in AWS; local reverse proxy + rate limits | Managed production edge protection, throttling |
| Reverse proxy | Caddy or Nginx | Local routing/TLS, upload and timeout rules |
| Containers | Docker multi-stage builds, Docker Compose | Reproducible development and judge demo |
| Cloud | AWS ECS/Fargate for trusted services, EC2 isolated runner, RDS, ElastiCache, S3, KMS, Secrets Manager, CloudWatch | Proposed deployment; runner security constraints differ from app services |
| Scaling | ECS autoscaling; Kubernetes/EKS only if operationally justified | Later horizontal scaling; not required for MVP |
| IaC | Terraform | Reproducible AWS network/security infrastructure |
| CI/CD | GitHub Actions, image registry/ECR | Test, build, scan, deploy approvals and rollback |
| Observability | OpenTelemetry, Prometheus/Grafana or CloudWatch, structured logs | Latency, traces, errors, queue lag, resource metrics |
| Security testing | Trivy, dependency/SBOM scanning, secret scanning, OWASP ZAP in owned staging | Vulnerability and policy checks |
| Tests | Go testing + integration DB, pytest, Vitest, Playwright, k6 | Unit, contract, E2E, accessibility and load testing |

WAF is an edge defense, not an authorization system or sandbox. Redis is not a durable identity/evidence database. Kubernetes, Kafka, blockchain and separate vector databases are not required; add complexity only when measured needs justify it. AWS services are proposed, not provisioned. LiveKit/Judge0/Bhashini/Rings integrations require validation and license/credential checks. No private API keys committed to the repository.

## 24. System architecture and trust boundaries

```text
                   PUBLIC / CANDIDATE / COMPANY / ADMIN
                                   |
                          HTTPS edge + WAF
                                   |
                +------------------+------------------+
                |                                     |
          Next.js Web                           Go API gateway
      SSR / PWA / IDE / UI                 RBAC / tenant / campaign
                |                                     |
                +------------ REST / WS --------------+
                                                      |
                 +----------------+-------------------+----------------+
                 |                |                   |                |
          Recruitment DB       Redis Streams       S3 evidence     Identity service
          PostgreSQL/outbox   queue/cache/events   signed access   private vault DB
                 |                |                                    + KMS
                 |                +-----------+-------------+
                 |                            |             |
            Audit records              Python AI workers   Runner broker
                                        FastAPI/agents       |
                                            |         isolated sandbox host
                                   approved LLM API    no external egress

          Optional scoped realtime: LiveKit SFU / TURN + Yjs collaboration
          Telemetry: OTel -> approved logs/metrics/traces (no private payloads)
```

Go is the sole authority for recruitment lifecycle, permissions, eligibility, rubric lock, candidate visibility, review and disclosure. Python has no direct write access to identity or final decisions. Runner receives only authorized task artifact references, isolated fixtures and bounded job policy; it cannot reach databases or model credentials. RTC receives only role-scoped room tokens. Object store metadata and authorization live in Go/Postgres; signed URLs are short-lived and do not reveal raw names. Separate service identities and network policies; private services not internet-exposed. Frontend is never trusted to enforce business rules.

### Event reliability and concurrency

Use durable PostgreSQL writes + outbox row in one transaction, publisher emits Redis Stream event; acknowledge consumer after durable effect. Deduplicate by event ID; use retry with bounded backoff and dead-letter stream. Lock or compare-and-swap campaign/attempt/evaluation versions. WebSocket reconnect obtains current snapshot then resumes cursor; stale cursor forces refresh. Apply idempotency to application, submission, publish, review and disclosure requests. No raw PII in events. Example envelope:

```json
{"event_id":"evt_demo_001","type":"attempt.evaluated","schema_version":1,"org_id":"org_demo","campaign_id":"camp_demo","attempt_id":"att_demo","occurred_at":"2026-12-11T07:00:00Z","sequence":42,"payload":{"evaluation_id":"eval_demo","status":"review_ready"}}
```

Topics: verification.status (private channel), campaign.plan.requested, campaign.plan.ready, campaign.published, application.created, round.scheduled, attempt.started, attempt.checkpointed, run.queued, run.completed, attempt.submitted, evaluation.ready, review.flagged, review.resolved, interview.status, fairness.completed, shortlist.locked, disclosure.status (scoped private channel), notification.created. Redis failure should not lose committed submissions; outbox replays. Use queue bounds, per-tenant quotas and circuit breakers to control costs and fairness of service.

## 25. Monorepo and engineering ownership

```text
skillproof/
  apps/web/                       # Next.js / TS
    app/(public)/                 # landing, jobs, company profile, login
    app/(student)/                # dashboard, apply, exam, interview, passport
    app/(company)/                # campaign, AI studio, applicants, reviews
    app/(admin)/                  # verification, case queue, fairness, audit
    components/{ui,assessment,interview,charts}/
    lib/{api,auth,i18n,offline}/
    messages/{en,hi,mr}.json
  services/api/                   # Go recruitment API and workers
    cmd/{api,outbox}/
    internal/{auth,tenant,campaign,application,assessment,scoring,review,interview,consent,audit}/
    db/{queries,migrations}/
  services/identity/              # restricted vault API; isolated credentials
    cmd/server/
    internal/{verification,aliases,disclosure}/
    db/migrations/
  services/ai/                    # Python agent orchestration and validation
    app/{agents,schemas,providers,workflows,evals}/
    tests/
  services/runner/                # trusted broker and isolated executor config
    images/{java,python,go,node}/
    harness/
    tests/
  services/collab/                # optional scoped Yjs/RTC integration
  packages/contracts/             # OpenAPI, event JSON schemas, generated clients
  packages/design-system/
  demo/{fixtures,campaigns,synthetic-candidates,expected-results}/
  datasets/README.md
  infra/{compose,terraform,monitoring,waf}/
  tests/{e2e,security,load,accessibility}/
  scripts/{seed,reset,verify}/
  .github/workflows/
  .env.example
  docker-compose.yml
  README.md
  All About My Project.md
  index.html
```

API owns domain state; do not add parallel business logic in Next.js API routes. Keep DB migrations deterministic, forward-compatible and tested. Use generated clients, typed shared contracts and ADRs for architecture deviations. Every directory has owner and run instructions. Never commit secrets, real candidate records, private screenshots or unlicensed tasks. Development fixtures must be unmistakably synthetic.

## 26. Database design — PostgreSQL and identity vault

Use UUIDs, UTC `timestamptz`, foreign keys and version columns. Separate identity DB and recruitment DB; cross-domain references are opaque subjects, not cross-database joins. Use tenant/campaign-scoped query predicates and defense-in-depth RLS where applicable; test every role. Sensitive values encrypted with managed keys, access audited. `created_at`, `updated_at` and actor/version fields are implicit where relevant. Do not store plain passwords or raw auth tokens. PostgreSQL is authoritative for scores, attempts and audit.

### Identity vault tables

| Table | Key fields / constraints |
|---|---|
| identity_subjects | id, oidc_subject UNIQUE, type, status, encrypted_name, encrypted_email, encrypted_phone |
| education_profiles | subject_id UNIQUE, education_status, course, year, graduation_year, encrypted_college, optional encrypted_marks |
| verification_cases | id, subject_id, type, status, assigned_officer, reason_code, decision_time |
| verification_documents | id, case_id, object_ref, digest, retention_until, access_policy |
| candidate_aliases | subject_id, campaign_id, alias UNIQUE; UNIQUE(subject_id,campaign_id) |
| eligibility_attestations | id, alias, verified, relevant_stage, qualification_flag, expires_at, version |
| disclosure_requests | id, alias, org_id, purpose, requested_fields, lock_ref, status |
| disclosure_consents | id, request_id, consent_version, decision, decided_at, expires_at |
| disclosure_grants | id, request_id, scope, expires_at, revoked_at, access_count |
| vault_access_logs | id, actor, action, purpose, target_ref, approval_ref, timestamp |

### Recruitment and operational tables

| Table | Key fields / constraints |
|---|---|
| users | id, opaque_subject UNIQUE, role, status, locale; no applicant identity claims |
| organizations | id, name, slug, sector, verification_status, profile_json |
| org_memberships | org_id, user_id, subrole, status; UNIQUE(org_id,user_id) |
| company_posts | id, org_id, title, body, state, version, published_at |
| campaigns | id, org_id, title, status, current_version_id, opens_at, closes_at |
| campaign_versions | id, campaign_id, version, job_spec_json, eligibility_json, salary_min/max, currency, openings, rubric_hash, approval_at |
| competencies | id, key, label, description, taxonomy_version |
| campaign_competencies | campaign_version_id, competency_id, required, weight, evidence_type |
| rounds | id, campaign_version_id, sequence, type, duration, time_window, threshold, policy_json |
| rubrics | id, round_id, version, criteria_json, weights_json, approved_by, locked_at, hash |
| tasks | id, competency_id, type, source_ref, license, state |
| task_versions | id, task_id, prompt_json, locale, fixture_ref, reference_ref, version, difficulty_target |
| test_suites | id, task_version_id, kind, secret_ref, runtime_policy, version, digest |
| round_tasks | round_id, task_version_id, sequence, variant_group, points |
| applications | id, campaign_id, alias, eligibility_ref, status, version; UNIQUE(campaign_id,alias) |
| round_assignments | id, application_id, round_id, window, status, accommodation_ref; UNIQUE(application_id,round_id) |
| attempts | id, assignment_id, attempt_no, started_at, deadline, status, last_checkpoint, version |
| checkpoints | id, attempt_id, sequence, artifact_id, client_time, server_time, hash; UNIQUE(attempt_id,sequence) |
| run_jobs | id, attempt_id, task_version_id, artifact_id, kind, runtime_image, status, limits_json, idempotency_key |
| run_results | id, job_id UNIQUE, outcome, tests_summary, performance_json, harness_version, artifact_id |
| submissions | id, attempt_id, final_artifact_id, submitted_at, digest, idempotency_key |
| artifacts | id, tenant_scope, attempt_id, object_key, kind, sha256, size, retention_until, access_policy |
| evidence_events | id, attempt_id, sequence, type, artifact_id, observed_at, source, quality |
| evaluations | id, submission_id, rubric_id, version, score, state, confirmed_by, locked_at |
| evaluation_components | evaluation_id, criterion_id, score, evidence_refs, method, rationale, confidence_label |
| integrity_cases | id, application_id, attempt_id, category, status, assigned_reviewer, policy_version |
| integrity_findings | id, case_id, evidence_ref, reason, alternative_explanation, human_resolution |
| candidate_responses | id, case_id, alias, response_text, evidence_id, created_at |
| mutation_challenges | id, submission_id, task_version_id, approved_by, status, evaluation_id |
| interviews | id, assignment_id, room_ref, stage_mode, schedule, status, consent_policy |
| interview_participants | interview_id, scoped_subject, permission, status |
| interview_scorecards | id, interview_id, rubric_id, evidence_id, confirmed_by, score_json |
| skill_evidence | id, opaque_candidate_ref, competency_id, source_evaluation_id, value, verified_at, freshness, consent_scope |
| passport_manifests | id, subject_ref, manifest_digest, signature, share_token_hash, expires_at, revoked_at |
| shortlist_snapshots | id, campaign_version_id, policy_hash, approved_by, locked_at, simulation_label |
| shortlist_entries | snapshot_id, application_id, score_version, order, human_disposition, reason |
| fairness_runs | id, campaign_id, fixture_version, metrics_json, result, model_version, created_at |
| baseline_runs | id, campaign_id, fixture_version, scoring_policy, shortlist_json, metrics_json |
| appeals | id, alias, target_type, target_id, reason, state, independent_reviewer, resolution_ref |
| opportunities | id, subject_ref, candidate_visible_role, evidence_refs, match_reason, expires_at |
| reassessments | id, application_id, policy_ref, assignment_id, status |
| accommodations | id, assignment_id, approved_adjustment, restricted_reason_ref, status |
| notifications | id, recipient_ref, channel, template, status, scheduled_at, attempt_count |
| agent_runs | id, agent_key, campaign_id, input_hash, model_version, prompt_version, output_ref, state, cost_metrics |
| demo_scenarios | id, seed, version, scope, state, reset_at |
| audit_logs | id, actor_ref, org_scope, action, target_ref, timestamp, reason, request_id, metadata_redacted |
| outbox | id, topic, scope, payload_redacted, created_at, published_at, attempt_count |
| idempotency_keys | scope, key, request_hash, response_ref, expiry; UNIQUE(scope,key) |

Indexes: campaigns(org_id,status,closes_at), applications(campaign_id,status), assignments(application_id,round_id), attempts(assignment_id,status), evidence_events(attempt_id,sequence), review cases(status,assigned_reviewer), notifications(recipient_ref,status), audit(scope,timestamp), outbox(published_at,created_at). Unique constraints prevent duplicate applications, checkpoints, jobs and final submission receipts. Use append-only audit permissions and periodic signed export to restricted storage; never claim tamper-proof if administrators retain write capability. Retention jobs delete or anonymize eligible records and objects, reconcile backups and document legal holds. Passport cross-campaign access only by candidate-controlled consent; do not allow organization enumeration.

## 27. API specification — Go public application API

Prefix `/api/v1`. OIDC session via secure HttpOnly cookies or carefully scoped tokens; validate issuer, audience, signature, expiry and role. Cookie writes require CSRF defense. Use request IDs, consistent JSON errors (`code`, `message`, `request_id`, safe field errors), cursor pagination, bounded bodies, version checks and idempotency. No private applicant fields in blind responses. Authenticate and authorize each object, not merely route prefixes. Below routes are planned contracts; generate OpenAPI and integration tests before production use.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /me | Session role and safe own profile |
| POST | /auth/logout | Revoke session / clear cookies |
| GET/PATCH | /student/profile | Own private onboarding data via vault boundary |
| POST | /student/verification | Submit synthetic verification |
| GET | /student/verification | Own status and correction reason |
| GET | /jobs | Public approved vacancies and filters |
| GET | /jobs/{id} | Public campaign detail |
| GET | /companies/{slug} | Verified company public profile and posts |
| POST | /organizations | Register organization |
| POST | /organizations/{id}/verification | Submit mock company evidence |
| GET/POST | /organizations/{id}/posts | List/create company posts |
| PATCH | /posts/{id} | Edit/archive authorized post |
| GET/POST | /organizations/{id}/members | List/invite scoped members |
| PATCH | /members/{id} | Update/revoke authorized role |
| GET/POST | /organizations/{id}/campaigns | List/create campaign |
| GET/PATCH | /campaigns/{id} | Inspect/update draft or create version |
| POST | /campaigns/{id}/plan | Queue A1/A2 planning |
| POST | /campaigns/{id}/plan/approve | Approve requirement/round plan |
| POST | /campaigns/{id}/tasks/generate | Queue A3/A4 generation and validation |
| GET | /campaigns/{id}/tasks | Authorized employer task drafts |
| PATCH | /tasks/{id} | Edit draft, invalidate prior validation |
| POST | /tasks/{id}/validate | Run reference and validation checks |
| POST | /campaigns/{id}/publish | Require verification, approved tasks/rubrics |
| POST | /campaigns/{id}/close | Close applications; preserve evidence |
| POST | /jobs/{id}/apply | Create anonymous application idempotently |
| GET | /student/applications | Own status and deadlines |
| GET | /campaigns/{id}/applications | Employer blind list |
| GET | /applications/{id} | Scoped own or blind detail |
| POST | /applications/{id}/schedule | Schedule authorized round |
| POST | /assignments/{id}/start | Start/resume eligible attempt |
| GET | /attempts/{id} | Approved task bundle, state, server deadline |
| PUT | /attempts/{id}/checkpoint | Versioned draft save |
| POST | /attempts/{id}/runs | Queue bounded public code run |
| GET | /runs/{id} | Authorized sanitized result |
| POST | /attempts/{id}/submit | Idempotent immutable final submission |
| POST | /attempts/{id}/events | Bounded task-local evidence events |
| GET | /submissions/{id}/evaluation | Scoped scorecard and status |
| POST | /evaluations/{id}/confirm | Human confirmation and rationale |
| POST | /submissions/{id}/mutation | Propose/approve scoped follow-up |
| GET/POST | /reviews | Assigned review queue/create authorized case |
| GET | /reviews/{id} | Sanitized case and evidence |
| POST | /reviews/{id}/response | Candidate response |
| POST | /reviews/{id}/resolve | Human resolution with reason |
| POST | /appeals | Submit appeal |
| POST | /appeals/{id}/resolve | Independent human resolution |
| GET/POST | /applications/{id}/interviews | List/schedule rooms |
| POST | /interviews/{id}/join | Stage-aware scoped RTC/collab token |
| POST | /interviews/{id}/scorecard | Human interview rubric |
| POST | /applications/{id}/progression | Human-approved simulated round decision |
| POST | /campaigns/{id}/fairness-runs | Run synthetic audit |
| POST | /campaigns/{id}/baseline-runs | Generate synthetic résumé baseline |
| GET/POST | /campaigns/{id}/shortlists | Read/create simulated shortlist draft |
| POST | /shortlists/{id}/lock | Human approval; freeze versions |
| POST | /applications/{id}/disclosure | Request permitted post-lock disclosure |
| POST | /disclosures/{id}/consent | Student grants/declines |
| GET | /disclosures/{id}/access | Authorized time-limited identity view |
| POST | /disclosures/{id}/revoke | Revoke future access |
| GET | /student/skills | Own skill graph and evidence |
| POST | /student/passports | Create scoped share manifest |
| POST | /passports/{id}/revoke | Revoke public sharing |
| GET | /verify/{token} | Minimal signed credential verification |
| GET | /student/opportunities | Transparent eligible alternatives |
| POST | /applications/{id}/reassess | Request policy-permitted reassessment |
| GET | /notifications | Own in-app notifications |
| GET | /campaigns/{id}/analytics | Authorized aggregate metrics |
| GET | /admin/verifications | Restricted verification queue |
| POST | /admin/verifications/{id}/decision | Human verification decision |
| GET | /admin/audit | Redacted authorized audit records |
| GET | /artifacts/{id}/access | Short-lived signed access after policy check |
| GET | /jobs/async/{id} | Scoped async status |
| GET | /ws | Authenticated scoped event stream |
| POST | /demo/reset | Demo-only admin seed/reset, disabled outside demo |

Internal endpoints (private network/service authentication): Python `/healthz`, `/readyz`, `/v1/agents/plan`, `/v1/agents/generate`, `/v1/agents/validate`, `/v1/agents/evaluate`, `/v1/agents/mutation`, `/v1/agents/fairness`; runner broker `/v1/runs`, `/v1/runs/{id}/cancel`; vault `/v1/aliases/issue`, `/v1/eligibility`, `/v1/disclosure/grant`. Async endpoints return 202 + opaque job ID; callbacks authenticated, idempotent and validated against original job. No model-driven privileged write operations.

### Example blind applicant response

```json
{"application_id":"app_demo_b","alias":"A7X92","verified":true,"round":"practical","evaluation":{"status":"confirmed","score":94,"rubric_version":"r1","evidence_ids":["ev_demo_21"],"review_status":"cleared"},"simulation":true}
```

Contract test must fail if `name`, `college`, `email`, `phone`, `marks`, private `subject_id` or raw identity-bearing media appears. `GET /disclosures/{id}/access` is a separate privileged contract and cannot be cached/shared as a general applicant response.

## 28. Security architecture, WAF and threat model

Security must be designed around untrusted applicants, employers, AI input and executable code. Use a threat model with data flows, actors, assets, trust boundaries and residual risks. The demo does not use actual personal data, but controls are implemented and tested using fictional records. WAF cannot solve application authorization or runner isolation. Use defense in depth.

| Threat | Controls and verification |
|---|---|
| Account takeover | OIDC, MFA for staff, session rotation/revocation, throttling, secure cookies, no shared admin credentials |
| Cross-tenant access / IDOR | Scoped SQL and role checks on every entity, negative tests for org/campaign/attempt/room/artifact |
| Blind identity leakage | Separate vault, DTO allowlists, redact filenames/logs, PII fixture canaries and response contract tests |
| Premature identity reveal | DB-backed lock prerequisite, consent and scope checks, time-limited access, dual approval for exceptional vault access |
| Malicious code | Dedicated isolated workers, no credentials or network, hardened sandbox, quotas, timeout and cleanup |
| Prompt injection | Schema validation, tool allowlists, data/instruction separation, no secrets, no privileged model actions |
| Cheating/evidence tampering | Signed or hashed receipts, sequence validation, task-specific tests, follow-up and review; no unsupported detection guarantees |
| Hidden-test exposure | Separate storage and authorization, no raw hidden outputs, rate limits, server-only harness |
| Replay/race conditions | Idempotency, optimistic versions, transaction locks, short-lived tokens and nonce/expiry where appropriate |
| Web attacks | WAF managed rules, body limits, rate limits, SQL parameterization, escaping, CSP, CSRF controls, restrictive CORS |
| File upload | Size/type limits, quarantine, malware scan where appropriate, metadata stripping, no executable inline rendering, signed retrieval |
| Data exfiltration | Private networking, least privilege IAM, restricted egress, KMS encryption, expiring URLs, log redaction |
| Denial of service / cost abuse | WAF/IP and account quotas, per-tenant limits, bounded queues, runner/LLM budget limits, backpressure |
| Malicious recruiter | Prohibited-field enforcement, immutable scoring policy, review justification, candidate reporting and audit |
| Supply chain | Pinned dependencies, SBOM, image scans, signed releases where available, no floating production images |

AWS WAF plan: attach to CloudFront or ALB for public HTTP paths; managed common/known-bad-input rules and rate-based rules; add tailored request limits for login, apply, AI generation and code-run endpoints, tune in count mode with synthetic traffic before blocking; exclude only validated false positives and record decisions. App-level limits remain necessary per authenticated user, attempt and organization. WebSocket upgrade is protected at edge; subsequent messages require application-level authentication, validation and limits. WAF logging must redact sensitive headers/fields. Local Compose uses Caddy/Nginx and API throttling; clearly label local WAF absence. Never present a local reverse proxy as a deployed AWS WAF.

Transport HTTPS; HSTS in production; CSP tailored for Monaco/WebRTC; camera/microphone Permissions-Policy scoped to assessment/interview routes; frame-ancestors, nosniff, secure session handling. Secrets via Secrets Manager/KMS or local uncommitted env; separate dev/staging/prod. Test backup restore, key rotation, incident response, notification policy and retention. No actual hiring rollout until independent security, privacy, accessibility, employment-validity and applicable legal reviews are complete. For India, review applicable data protection and employment rules with qualified counsel rather than asserting certification. Do not collect real data for the competition.

## 29. Deployment, DevOps, cloud and reliability

### Local development and demo

Docker Compose services: web, api, identity, postgres-recruitment, postgres-identity (or isolated DB roles in local instance with separate credentials), redis, minio, OIDC provider, ai-worker, outbox-worker, trusted runner broker and optional collab/LiveKit. The hardened runner host is a separate trust boundary and should not be given unrestricted access to the Compose host. Use a local trusted fixture runner if isolation cannot be configured. Seed script creates fictional organizations, aliases, task versions, cases and expected demo state; reset script targets demo scope only. Provide `.env.example` without secrets and documented health/readiness checks. Suggested commands to implement, not currently runnable:

```bash
cp .env.example .env
docker compose up --build -d
# Implement these commands in the repository Makefile:
make migrate
make seed-demo
make test
make e2e
make demo-reset
```

### AWS target environment

Route 53/DNS and ACM TLS → CloudFront + AWS WAF → ALB → ECS/Fargate trusted web/API/AI services in private subnets. RDS PostgreSQL with encryption, backup and restricted network access; ElastiCache Redis; private S3 evidence with block-public-access and lifecycle policies; KMS and Secrets Manager; ECR images. Dedicated isolated EC2 worker pool for code execution with restricted IAM, no metadata access from sandbox, no external network from sandbox and separate security groups. LiveKit managed service or dedicated SFU deployment with TURN and scoped tokens; evaluate network architecture separately. CloudWatch/OTel observability. Terraform modules for VPC, ingress, IAM, service, database, storage, cache, WAF, monitoring and runner. Kubernetes/EKS may be considered later when measured scale and team capacity justify it, not required for hackathon.

### CI/CD pipeline

PR → format/lint/type checks → Go/Python/TS tests → DB migration and API contract tests → browser E2E on seeded demo → dependency/secret/image scans + SBOM → multi-stage build → immutable image tags → staging deploy → smoke tests → approval → production rollout. Use OIDC-based CI cloud authentication, no long-lived access keys. Roll back image version; use expand/contract migrations for backward compatibility. Health checks and readiness gates prevent traffic until dependencies ready. Protect main, require reviews and preserve build provenance.

Reliability: database transactions for state; outbox retries; Redis recovery; AI timeouts and fixture fallback; runner capacity limits; client reconnect and resume; circuit breakers for external calls; back up databases and artifact metadata, exercise restores. Measure P95 API latency, run queue wait, AI completion time, submission acknowledgement, lost drafts, error rate, CPU/memory, queue depth, dead-letter count and disclosure audit anomalies. Alerts contain redacted context only. Initial planning targets: P95 simple API <500 ms at demo load, no acknowledged submission loss during tested reconnect, 100% blocked forbidden identity requests in test suite, stable 20 concurrent mock attempts. These are engineering goals, not measured results or production SLA. Document actual test hardware, workloads and observed results.

## 30. External services, data, configuration and cost controls

| Resource | Use / condition |
|---|---|
| Organizer FH-4 PDF | Primary specification, pages 4, 6–7 |
| Public job postings | Derive competency/task templates; comply with access/usage terms and cite source; no indiscriminate scraping |
| Synthetic student profiles | Mandatory demo with fabricated education histories, work and identity data |
| Team-authored tasks | Java/SQL/backend starter repositories, reference tests, equivalent variants and seeded mistakes |
| Bhashini or approved alternative | Draft translations/voice, verified by language reviewer |
| Rings RP-4 proof-of-work | Optional adapter; request sponsor schema/permission; no fabricated integration claim |
| LLM provider | Approved model/API; minimize input, no identity data, structured response, provider data-use review |
| LiveKit/WebRTC | Optional real meeting service with synthetic participant labels; test firewall and low bandwidth |
| AWS or local equivalents | Deploy only when credentials, cost budget and security constraints are approved |

Rings adapter proposal: accept documented, authorized proof-of-work record reference, validate signature/schema if supplied, check provenance and consent, map to internal evidence manifest with source type and verification state, expose only candidate-approved sanitized evidence. Imported evidence does not automatically establish authorship or score; review against competency rubric. If sponsor access/schema unavailable, keep feature flag disabled; a mock adapter may demonstrate interface shape but must be labeled not integrated.

Configuration keys (proposed): `APP_ENV`, `DEMO_MODE`, `PUBLIC_WEB_ORIGIN`, `RECRUITMENT_DATABASE_URL`, `IDENTITY_DATABASE_URL`, `REDIS_URL`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `VAULT_SERVICE_URL`, `INTERNAL_SERVICE_TOKEN`, `KMS_KEY_ID`, `S3_ENDPOINT`, `S3_BUCKET`, `AWS_REGION`, `AI_SERVICE_URL`, `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `AI_MAX_TOKENS`, `RUNNER_BROKER_URL`, `RUNNER_MAX_CONCURRENCY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `RINGS_API_URL`, `RINGS_API_TOKEN`, `TRANSLATION_PROVIDER`, `RETENTION_POLICY_VERSION`, `OTEL_EXPORTER_OTLP_ENDPOINT`. Secrets are per-service; never expose to `NEXT_PUBLIC_*` variables, runner or browser. Only public endpoints and nonsecret flags may be exposed. Use mock notification sink in demo.

Budget approach: no paid API is required for deterministic seed/demo core; local machines still incur compute and setup costs. Track LLM tokens per campaign, cap generation/retries, reuse approved task catalogs and cache nonpersonal drafts. Scale runner based on queue depth and cap concurrency; time-box video and storage; delete disposable artifacts per policy. AWS WAF, RDS, Redis, ECS/EC2, NAT, object storage, video bandwidth and LLM usage may all incur costs. No current pricing or guarantee of free tier is assumed. Estimate with official calculators once region, load and provider are selected. Set billing alerts and destroy disposable demo infrastructure after use.

## 31. All screens, navigation and design system

Use an original professional recruitment product design, not a generic AI dashboard. Three role-specific nav menus with consistent shell; a topbar for organization/campaign, notifications, locale and account; responsive navigation collapses on mobile. Candidate dashboard feels approachable, employer dashboard operational, admin dashboard evidence-focused. Proposed brand: warm off-white surfaces, deep ink text, cobalt/indigo primary, teal for verified, amber for review, red only for errors. Dark mode optional; accessible contrast, spacing, consistent typography, clear state labels and restrained motion. Avoid decorative gradients everywhere, crowded cards and fake live metrics. This palette is a suggested design, not a user-confirmed brand. UI implementation may differ from this documentation site's layout.

| Portal / page | Core components and primary action |
|---|---|
| Public landing | Mission, how it works, role entry, benefits, transparency, demo entry |
| Jobs / search | Filters by role, employment, location, skills; search and bookmark |
| Job detail | Responsibilities, compensation, eligibility, round flow, dates, apply |
| Public company page | Verified badge, overview, open jobs and posts |
| Auth / role selection | Student/company entry, separate admin sign-in, localized instructions |
| Student onboarding | Current/graduate choice, year, profile, verification and consent |
| Student overview | Applications, next assessment/interview, skill evidence, notifications |
| My applications | Timeline, round status, evidence, deadlines, withdrawal |
| Assessment list / readiness | Schedule, rules, accommodations, device/network check |
| Exam workspace | Question navigation, editor, timer, runs, submit, sync status |
| Practical lab | Repo, test environment, mock logs, SQL/API, task instructions |
| Verification follow-up | Mutation, candidate explanation, case response |
| Interview waiting room | Anonymous mode or post-lock video policy, readiness |
| Interview room | Shared editor, text/audio/video when permitted, whiteboard, chat |
| Skill DNA / passport | Competencies, supporting evidence, graph, share/revoke |
| Practice / opportunities | Practice tasks, skill gaps, alternative roles, reassessment |
| Student settings | Locale, accessibility, privacy, consent, notifications and logout |
| Company onboarding | Organization profile, verification, status |
| Company overview | Campaign funnel, deadlines, review items, summary metrics |
| Company content | Profile edit, posts editor, archive and previews |
| Campaign wizard | Full role and hiring configuration with validation |
| AI assessment studio | Agent status, plan, tasks, tests, validation, rubric editor, approvals |
| Workflow board | Round sequence and authorized candidate statuses |
| Anonymous applicants | Alias, verified status, relevant evidence, stage filters |
| Applicant detail | Scorecard, code replay, work evidence, pending reviews |
| Interview scheduler | Time windows, interviewer assignments, room controls |
| Employer review | Review sanitized findings, candidate evidence, confirm score and progression |
| Shortlist compare | Baseline vs blind, changed list, reason, lock snapshot |
| Disclosure / mock offers | Post-lock consent status, limited reveal, human selection |
| Company analytics | Funnel, assessment quality, latency, aggregate review reasons |
| Company settings | Team roles, policies, integration status, audit |
| Admin overview | Verification, integrity cases, appeals, system status |
| Admin verification | Restricted case/documents, decision and reason |
| Integrity review | Anonymous case, evidence, alternative explanations, response and decision |
| Appeals / reports | Independent review, correction history, employer reports |
| Fairness audit | Paired test fixtures, metrics, pass/fail and remediation |
| Admin audit / security | Redacted action logs, authorized vault access trail, alerts |
| Admin simulation lab | Seed/reset fixtures, scenarios, results, simulation badge |
| System status | Service readiness, queue health, integration mode, error summaries |

Every screen must implement loading, empty, permission-denied, error, disconnected/reconnecting and retry states where relevant. Avoid dead links/buttons. Test navigation and role authorization server-side. Do not show unimplemented functionality as live; use explicit unavailable/fixture/planned labels. Use real derived counts and test results, not decorative fabricated charts. Design keyboard, mobile and low-bandwidth paths from day one.

## 32. Demo scenario — official must-show plus flagship features

Use a fictional Java Backend Developer campaign, 2 simulated shortlist slots, 3 synthetic applicants. The rubric and résumé baseline are approved before demonstration. Keep identity inaccessible to blind reviewers; only the final comparison view may show synthetic educational context after lock, clearly labeled as judge-only simulation. All values below are seed targets, not measured outputs; actual scores should derive from tests and reviewer-confirmed rubric or be labeled fixture values.

| Synthetic alias | Private fixture background | Illustrative skill score | Review state |
|---|---|---:|---|
| A-101 | Well-known college, 9.4 CGPA | 42 | Cleared, weak work |
| B-202 | Unranked college, 7.2 CGPA | 94 | Cleared, strong work |
| C-303 | Other college, 8.5 CGPA | 78 | Initially flagged, pending human review |

Baseline example: prestige-sensitive fictional résumé score = 60 × college category (1.0 / 0.5 / 0.7 for A/B/C) + 40 × (CGPA/10). This intentionally simplified baseline is a transparent simulated comparison, not a claim about actual employer behavior. Scores: A 97.6, B 58.8, C 76.0. Baseline top two A,C. Blind top two B,C after C's evidence is cleared by human reviewer in the seeded scenario. If C is unresolved, show pending and do not claim finalized top two. Baseline identity data stays in a separate demo-only evaluator, never supplied to skill agents.

| Metric | Illustrative expected output |
|---|---|
| Baseline top 2 | A-101, C-303 |
| Confirmed blind top 2 | B-202, C-303 (after C review) |
| New entrant / removed | B enters; A removed |
| Shortlist replacement rate | 1/2 = 50% |
| Top-2 overlap | 1/2 = 50% |
| Mean skill score of baseline shortlist | (42+78)/2 = 60 |
| Mean skill score of blind shortlist | (94+78)/2 = 86 |
| Difference | +26 skill-score points (illustrative, not real-world validation) |

C's suspicious evidence scenario: one uploaded artifact hash differs from the associated checkpoint receipt. Flag concrete mismatch, show alternative explanation (offline save or incorrect artifact), request candidate response and a bounded mutation. Reviewer verifies the correct artifact/test results and resolves as cleared with rationale if evidence supports it. Do not use invented cheating certainty or a camera-based suspicion verdict. Record original flag, response, follow-up and human decision in audit. Alternative scenario intentionally confirms a documented policy violation or leaves unresolved; report resulting shortlist accurately.

### Seven-minute judge walkthrough

| Time | Demonstration |
|---|---|
| 0:00–0:45 | Explain FH-4, problem and required fairness evidence; show role entry |
| 0:45–1:30 | Company campaign builder, AI competency plan, generated task and employer approval |
| 1:30–2:15 | Student verified alias applies; demonstrate no identity in recruiter API/UI |
| 2:15–3:20 | Run role-specific tests, fix mock backend bug, save/reconnect, show Hindi and mobile view |
| 3:20–4:20 | Code DNA timeline, mutation follow-up, C's flag, human resolution |
| 4:20–5:15 | Blind scorecard and simulated shortlist; show baseline comparison and metrics |
| 5:15–6:05 | Skill DNA, fairness paired audit, consented post-lock reveal |
| 6:05–7:00 | Talent Resurrection, optional bonus plan/Rings status, limitations and next steps |

Use one-button seeded reset, clearly mark simulation. If LLM or network fails, use approved versioned fixture task generation and show fallback indicator. If live runner unsafe/unavailable, use precomputed trusted fixture with explicit label and show deterministic test implementation; do not pretend live execution. Video is optional for blind flow. Record a local backup walkthrough after the build succeeds. Judges should be able to reproduce core results with seeded inputs.

## 33. Measurement, evaluation and acceptance metrics

The required outcome is a reported comparison and working prototype, not a claimed real-world hiring uplift. Record fixture version, rubric, task and model versions, test environment and actual observed measurements. Add a demo evaluation report with reproducible commands.

| Measure | Method / goal |
|---|---|
| Shortlist change | Same synthetic cohort, same K, baseline vs blind; report entrants/removals, overlap, score means |
| Technical correctness | Compare runner outputs against known reference and intentionally faulty solutions; report pass/fail counts |
| Authenticity review | Seed mismatched and benign examples; track flag precision on fixtures and human disposition; not general detection accuracy |
| Paired fairness | Swap private identity metadata with identical work, compare allowed input digest and deterministic score; report discrepancies |
| LLM consistency | Repeat fixed fixture rubric evaluation, measure variance and disagreements, human review |
| Question quality | Reference passes, negative solution fails, boundary coverage, ambiguity and translation review |
| Identity isolation | Negative tests for pre-lock reveal, cross-tenant export, event leakage, signed URLs, admin permissions |
| Mobile performance | Throttled viewport and slow network; report actual bytes/interactive time, autosave recovery |
| Resilience | Disconnect/reconnect, Redis restart, AI timeout, run failure and duplicate submission tests |
| Review transparency | Every case has reason, evidence, candidate response path and reviewer decision |
| Accessibility | Keyboard test, screen reader checks, contrast, language switch, nonvideo path |
| Security | Sandbox restrictions, secret scan, WAF/app limit test, unauthorized object access failures |

A target of zero identity leakage means zero observed leaks in defined tests, not proof of absolute anonymity. Record sample sizes and limitations; do not overgeneralize three synthetic profiles. Employer-facing analytics aggregate only scoped, sufficiently populated groups; suppress small cells that could identify candidates. Student analytics display own performance and evidence only.

## 34. Development plan, milestones and team allocation

Build vertical slices, not dozens of disconnected screens. The full 65-feature scope is ambitious; prioritize a reliable FH-4 core and extend only after tests pass. P0 is not a promise of completion within a fixed hackathon time. Estimate after checking team capacity and event deadlines. Do not add paid/cloud dependencies without approval.

| Milestone | Deliverable | Exit gate |
|---|---|---|
| M0 Foundation | Monorepo, Compose, schemas, role shell, mock OIDC, design system | Health checks, migrations, seeded roles, clean CI |
| M1 Identity + campaigns | Verification, vault aliases, job wizard, apply, scoped employer view | Negative identity/tenant tests; correct anonymous application |
| M2 AI studio | A1–A4, job/round plan, tasks, tests, approval and version lock | Reference validation and structured output; fixture fallback |
| M3 Assessment | Browser IDE, timer, autosave, runner, practical lab, scoring | Deterministic tests; reconnect; safe runner or labeled fixture mode |
| M4 Review + interview | Evidence timeline, mutation, anonymous live follow-up, review and appeals | Flag review with candidate response; confirmed rubric |
| M5 Demo & fairness | Baseline comparator, blind lock, consented disclosure, Hindi/low-bandwidth path | Complete must-show flow across 3 synthetic candidates |
| M6 Flagship polish | Skill DNA graph/passport, virtual workplace, fairness UI, resurrection | Evidence linkage, revocation, paired audit, opportunity demo |
| M7 Expansion | Video/SFU, shared whiteboard, full workflow DnD, Rings, advanced analytics | Real integration tests, privacy/license checks, clear feature status |
| M8 Production research | Hardened desktop option, scale, independent audits | External security/legal/accessibility/job-validity review before any real use |

Suggested ownership for a four-person team: (1) Next.js product/UI, accessibility and assessment interface; (2) Go backend, PostgreSQL, identity, authorization and APIs; (3) Python AI, task validation, rubric, translation and fairness fixtures; (4) runner isolation, DevOps, real-time collaboration, QA and demo reliability. For a smaller team merge tracks; everyone owns tests for their module. Integrate daily, maintain `PROJECT_STATUS.md`, `DEVELOPMENT_TASKS.md`, `AI_HANDOVER.md` in the actual repo as optional implementation tracking files. Use issue IDs linked to feature IDs F01–F65 and acceptance tests. Core workflow must be usable even if optional services are disabled.

## 35. Test strategy, failure modes and definition of done

| Test suite | Critical cases |
|---|---|
| Unit | Eligibility, state transitions, rubric formula, alias scope, score lock, consent, deadline and retry rules |
| Integration | PostgreSQL transaction/outbox, Redis consumer deduplication, vault separation, signed artifacts, agent schema validation |
| Runner | Known solutions, compile errors, timeouts, resource caps, no network/secret access, cleanup, hidden test secrecy |
| E2E | Student registers, company posts, anonymous apply, OA, practical, flag, review, follow-up, shortlist, reveal, feedback |
| Security | Cross-tenant IDOR, early reveal, admin misuse, CSRF, token scope, XSS, malicious archive, prompt injection in code |
| Accessibility | Mobile viewport, screen reader, keyboard, focus, Hindi strings, slow network and no-camera alternative |
| Failure/recovery | Duplicate apply/submit, reconnect, worker crash, model outage, queue replay, partial upload, time expiry |
| Fairness | Synthetic metadata swaps, rubric immutability, equivalent localized task, accommodation and missing evidence |
| Performance | Concurrent mock applicants, queue bounds, P95 latency, submission durability, cost caps |

Risks and mitigations: scope overload → prioritize P0 vertical slice; LLM hallucination → schema/test validation and human approval; insecure code execution → isolation or labeled trusted fixture fallback; anonymity leakage → separate vault and negative tests; proctor false positives → human review and alternatives; inconsistent tasks → versioned calibration; bandwidth exclusion → text-first flow and autosave; video complexity → anonymous text/editor MVP; vendor unavailable → feature flags; cloud cost → budgets and local fallback; inaccurate claims → report measured results and limitations.

A feature is done only when its UI, backend, storage, authorization, validation, error states and tests work together; a static page is not a working feature. No duplicate data sources, fake progress indicators or silent mock responses. Required checks: format/lint/typecheck, unit/integration tests, production build, migration and seeded E2E, mobile/locale checks, security boundary tests and demo reset. Capture command outputs and unresolved issues. Use explicit feature flags and labels: implemented, partial, fixture, planned. Definition of demo done: one role + three fictional candidates, blind scoring, credible task verification, human-resolved suspicious case, baseline comparison, employer evidence view, Hindi/English low-bandwidth route and simulation labels. Any gap must be disclosed to judges, not hidden.

## 36. Business model, onboarding and product expansion

Bonus proposal: pilot in one tier-2 city, e.g. Nashik (suggested, not selected by user). Recruit 100 opt-in candidates and 5 employers only after event and required approvals, privacy/legal/security review and a validated pilot plan. Partner with placement cells and local developer communities without exposing college to hiring evaluators. Use open skill workshops, a free practice round and clear accessibility support. Approach five SMEs/startups with a practical backend/QA task template and transparent human-led evaluation. Offer a limited trial with training for recruiters and reviewer rubric calibration. Obtain consent and avoid charging applicants for access to jobs.

| Phase | Planned action / success measure |
|---|---|
| Discovery | Interview consenting stakeholders about barriers; no actual records in hackathon |
| Candidate onboarding | Target 100 verified opt-in candidates, measure completion and accessibility barriers |
| Employer onboarding | Target 5 verified employers, measure campaign setup time and approved task quality |
| Pilot evaluation | Compare evidence-based review with existing process using appropriate approved study design, report limitations |
| Iteration | Improve tasks, translations, accommodations and review quality from feedback |

Proposed business model after validation: free candidate access, employer subscription or campaign fee, optional assessment workspace/integration services. No sale of candidate personal data, pay-to-rank or paid shortlist preference. Unit economics depend on AI tokens, runner minutes, review labor, media and storage. Do not invent revenue, market size or signed employer partnerships. Expand to other job families and regional languages once role-specific validity is established. The project is a competition prototype, not a promise of future employment outcomes.

## 37. Pitch structure and expected judge questions

Eight-slide pitch: (1) title and real problem; (2) why pedigree screening can overlook talent, sourced claims only; (3) skill-first workflow and three portals; (4) real-task assessment plus blind identity architecture; (5) five flagship features; (6) multi-agent architecture, Go/Python/Next.js and secure runner; (7) actual three-candidate demo results, suspicious case and comparison; (8) accessibility, bias audit, bonus onboarding and roadmap/limitations.

| Judge question | Response direction |
|---|---|
| Is this another job portal? | End-to-end role-specific evidence and blind assessment, not résumé matching alone |
| How do you know the student is genuine? | Restricted verification + eligibility attestation; task evidence, live follow-up and human review |
| Can candidates use AI? | Employer-approved AI-on/off policy; assess understanding, not AI-text detector alone |
| How do you hide identity from admins? | Verification officers restricted to onboarding; routine reviewers have only aliases; audited exceptional access |
| What about a video interview? | Anonymous text/code before lock; consented normal video after blind scoring |
| Does your web app block other apps? | No; browser limitations disclosed, optional native client later; integrity not dependent on perfect surveillance |
| What if AI generates bad questions? | Reference tests, negative solutions, calibration and employer approval; seed fallback |
| How do you keep code execution safe? | Dedicated hardened sandbox, no external network/credentials; fixture fallback if not safely available |
| Is your scoring unbiased? | No absolute claim; prohibited inputs excluded, paired tests, human oversight and documented limitations |
| What about low-end phones? | Hindi/English text-first workflow, autosave, reconnect, no mandatory camera/video |
| Why Go and Python? | Go owns state/auth/concurrency; Python provides AI/tooling; Next.js serves role-specific UX |
| Do you require Rings? | No. Optional bonus evidence adapter only with documented access |
| What is your demo result? | Report actual measured seeded shortlist delta and review outcome; illustrative targets are not real data |
| How is this scalable? | Modular service boundaries, durable outbox, bounded queues and dedicated runners; validate measured load |
| Are you hiring real students? | No. Hackathon uses synthetic profiles and simulated human-reviewed shortlist only |
| Are these features unique? | We propose a distinctive integrated workflow, not an unsupported world-first claim |

## 38. Implementation rules for developers and AI coding agents

Treat this Markdown as source of truth and regenerate the HTML when it changes. The two files are documentation, not the product application. Build only approved functionality; update status and tests when decisions change. If a tool is unavailable, implement a clearly labeled bounded fallback and record the limitation. Never invent successful service connections, test passes, deployment, credentials or metrics. Maintain a decision log for provider choices, schema changes and scope reductions.

1. Read this document and official FH-4 pages 4, 6–7 before writing code. Map tasks to F01–F65 and P0 gates.
2. Implement modular Go backend and actual PostgreSQL persistence (not SQLite in place of intended architecture). Redis is cache/events, not authoritative storage. Use migrations and transactional boundaries.
3. Keep Python agent output structured and non-authoritative; never allow models to reveal identity, advance or reject candidates, or silently edit locked scoring policy.
4. Use a real Next.js application with separate role navigation, complete empty/error states and no broken interactions. Keep documentation `index.html` distinct from Next.js app routes.
5. Use synthetic data and mock employers. Do not contact real candidates/employers or use actual hiring decisions in demo. No real external notifications or offers.
6. Design privacy, human review, Hindi/English support and low-bandwidth mode in P0. Camera/video is not a substitute for authenticity evidence.
7. Never execute arbitrary code in the API host. Implement isolated runner boundary and document any fixture mode. No credentials in untrusted runtime.
8. Make assessment tasks valid before publishing; deterministic correctness and employer-approved rubrics precede ranking. Do not use name, college, marks or other irrelevant personal attributes.
9. Write testable APIs, migrations, fixtures and negative authorization tests first; integrate end-to-end vertical flow before adding decorative pages. All screens call real endpoints or clearly labeled fixture mode.
10. Use versioned dependencies, env examples, Docker/Compose and reproducible run commands. Document actual AWS/WAF deployment status rather than assuming it exists.
11. Report failed tests and gaps, do not change acceptance tests simply to get a pass. Keep README, status, architecture and demo instructions synchronized.
12. Preserve approved features while phasing delivery; no claim of completed integration or product readiness until demonstrated. Obtain team confirmation for major architecture/brand/provider changes.

Open decisions: final brand/name; team size and event time limits; exact OIDC/LLM/translation vendor; sandbox runtime choice and host availability; AWS region/budget; full RTC deployment; sponsor Rings schema/access; precise assessment weights and eligibility for first campaign; retained data periods for any future approved pilot. Default stack and feature phases are proposals made to keep development coherent, not independently verified product constraints.

## 39. Glossary and source references

| Term | Meaning |
|---|---|
| Pedigree | Educational reputation or background used as a signal rather than directly measured competence |
| Blind evaluation | Scoring job-related work without name, college, marks or other irrelevant identity fields |
| OA | Online assessment |
| Work evidence | Task artifacts, tests, revisions and reviewed explanations linked to competencies |
| Mutation challenge | Small follow-up modification based on submitted work |
| Rubric | Predefined criteria, weights and behavior anchors for evaluation |
| Identity vault | Restricted service that stores private identity and maps opaque aliases |
| Counterfactual audit | Test whether equivalent work changes outcome when irrelevant fixture metadata changes |
| PWA | Progressive web app with lightweight/offline-capable shell and draft recovery |
| WAF | Web application firewall for edge-level HTTP protections |
| SFU | Selective forwarding unit for WebRTC media |
| Outbox | Durable DB event record published asynchronously to a queue |
| Idempotency | Repeating a request safely without duplicate effects |
| RLS | PostgreSQL row-level security, a defense-in-depth mechanism |
| Simulation | Fictional demo mode, not an actual employment decision |

### Primary source and organizer-provided evidence

- `Incursion2027_Track3_Final_Hour.pdf` — organizer-issued FH-4 statement, page 6 objective/focus areas; page 7 data/tools, must-show and bonus; page 4 participant guidelines. This is the controlling reference for scope.
- [Incursion event problems](https://www.incursion.tech/problems) — reference event site from the previous documentation; confirm current official details before submission.
- [NITI Aayog report coverage, Business Today](https://www.businesstoday.in/india/story/only-8-25-graduates-in-jobs-matching-their-degrees-niti-aayog-report-flags-skills-gap-551623-2026-08-27) — cited in organizer PDF; verify before quoting.
- [India Skills Report 2026 coverage, Careers360](https://news.careers360.com/india-skills-report-2026-employability-56-35-pc-ai-tools-digital-gig-economy-workforce-global-talent-hub) — cited in organizer PDF.
- [Sadik & Brown, corporate recruitment practices and hierarchy of graduate employability in India](https://orca.cardiff.ac.uk/id/eprint/129590/) — organizer cited research.
- [Batheja, Hirshleifer & Kaur, Does Signaling College-Level Human Capital Matter?](https://escholarship.org/uc/item/67d0d1kv) — organizer cited working paper.

### Implementation references (starting points, not a claim of live verification)

- [Next.js](https://nextjs.org/docs), [Go](https://go.dev/doc/), [FastAPI](https://fastapi.tiangolo.com/), [Pydantic](https://docs.pydantic.dev/), [PostgreSQL](https://www.postgresql.org/docs/), [Redis](https://redis.io/docs/), [Docker](https://docs.docker.com/).
- [AWS WAF](https://docs.aws.amazon.com/waf/), [AWS architecture](https://aws.amazon.com/architecture/), [Terraform](https://developer.hashicorp.com/terraform/docs), [OpenTelemetry](https://opentelemetry.io/docs/).
- [gVisor](https://gvisor.dev/docs/), [Judge0](https://judge0.com/), [LiveKit](https://docs.livekit.io/), [Yjs](https://docs.yjs.dev/), [Monaco Editor](https://microsoft.github.io/monaco-editor/), [Bhashini](https://bhashini.gov.in/).
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [OWASP API Security](https://owasp.org/www-project-api-security/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Playwright](https://playwright.dev/docs/intro).

These links are supplied as development starting points; current provider availability, pricing, licenses and version-specific setup have not been independently checked. Reference format adapted from the user's CrowdShield `allaboutmyproject.md` and `index.html` files; their unrelated safety-domain content is not part of this project. All architecture, timings, feature IDs, example compensation and scores are proposed unless explicitly attributed to the official dossier. The project remains a synthetic, human-reviewed prototype.

**Closing principle: Demonstrate ability. Verify the evidence. Protect identity. Let humans make accountable decisions.**
