# Architecture

```text
Next.js  ->  FastAPI routes  ->  services  ->  agents (propose only)
                                    |      ->  java_runner (separate JVM)
                                    |      ->  recruitment.db (aliases, code, marks, audit)
                                    +----->  vault.db (names, colleges, CGPA)
```

## Rules the server enforces

- **Blind by construction.** Company views come from field allowlists in `services/booklets.py`. Only `repositories/vault.py` reads identities.
- **Names need two keys.** `decisions.reveal` needs a locked shortlist and the candidate's live consent. Consent ends after 15 minutes or when revoked.
- **Marks are frozen at publish.** The task and marking scheme are hashed. Editing them later returns 409.
- **Three gates before a lock.** Every mark is confirmed, every flag is settled, and the name-swap check passed on the current work.
- **Agents never decide.** They read the brief, plan, choose a task, validate it and suggest questions. People publish, mark, clear and lock.
- **A flag is a question.** It opens when the handed-in file differs from the last save. A reviewer must hear the candidate before deciding.

## Running candidate code

Each run compiles and executes in its own JVM. The Java 17 security policy gives candidate classes no permissions: no files, network, processes, environment or exit. There is a 256 MB heap limit, a time limit per test and per run, and at most four runs at once. A one-time code marks genuine results, so printed text cannot fake a pass.

This suits a supervised demo on a trusted machine. Public traffic needs gVisor or a microVM.

## Marks

Tests give 80 marks: correct 35, load 20, change request 15, odd input 10. An examiner gives 20: readable and safe 15, explanation 5. A missing mark stays blank and is never counted as zero.
