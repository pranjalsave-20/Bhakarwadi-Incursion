# SkillProof

**Mark the work. Tear off the name.** A blind, skill-first hiring prototype for INCURSION 2027, problem FH-4.

Indian exam boards tear the name slip off an answer booklet before anyone marks it. SkillProof does the same for hiring. Candidates repair real, broken code. Examiners see a booklet code. Names stay in a separate vault until marks are locked and the candidate agrees.

All people, companies and jobs are invented. No real hiring decision is made here.

## Run it

You need Python 3.11+, Node 20.9+ and **JDK 17** (the sandbox relies on a Java feature removed in later versions).

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -e "backend[dev]"
npm --prefix frontend install
./scripts/dev.ps1
```

Open http://localhost:3000. The first start takes a few seconds while it tests the sample candidates' code.

## Accounts

- **Candidates and companies** create their own account at `/signup`. Passwords are hashed with scrypt; the session is an HttpOnly cookie that lasts 7 days.
- **Companies** are separate workspaces. One company cannot see another's papers. A new company can draft papers, but a reviewer must verify it before it can publish.
- **Teammates** join through a one-time invitation link from the Team page.
- **Reviewers** cannot sign up. Create the first one with the command below, then invite others from the Team page.

```powershell
$env:PYTHONPATH="backend/src"; backend/.venv/Scripts/python -m app.cli
```

- **Sample accounts** on the sign-in page open the invented company, reviewer and candidates without a password. Set `DEMO_MODE=false` to turn them and the sample reset off.

Claude is optional. Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to let it read briefs and write interview questions. Without a key, built-in rules do both.

## Seven-minute demo

Sign in with the sample **Reviewer** account and press **Reset sample data**. This rebuilds the sample company only; real accounts are untouched. Use the sample accounts on the sign-in page to switch between desks.

| Time | Show |
|---|---|
| 0:00 | Home page. The booklet tears open. Ask a judge whom they would interview. The slips tear off. |
| 0:45 | Scroll through "How a booklet travels". Paste a job ad into the checker. |
| 1:15 | Company > New paper. Pedigree filters are struck out. Four Java programs prove the task works. |
| 2:15 | Sample account: New candidate. Apply to the paper. Fill in the slip and tear it off. Run the tests, switch to Hindi, turn off the network. |
| 3:30 | Company > Java Backend Developer > C-303. Replay the code. Enter two marks. |
| 4:15 | Reviewer. Ask C-303 about the flag, clear it, then swap the names. Résumé scores move. Work marks do not. |
| 5:15 | Company > Shortlist. Hold to lock. The two orders cross. |
| 6:00 | Ask B-202 to interview. Sample account: Booklet B-202 > share. Company > open the slip. |

If a judge starts a booklet and leaves it unfinished, it does not block the lock.

## Tests

```powershell
backend/.venv/Scripts/python -m pytest backend
npm --prefix frontend run lint
npm --prefix frontend run build
```

See [docs/architecture.md](docs/architecture.md), [docs/api.md](docs/api.md) and [docs/status.md](docs/status.md) for what is and is not built.
