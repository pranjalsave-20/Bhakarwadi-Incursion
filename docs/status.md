# Status

Feature IDs refer to `allaboutproject.md`.

## Works end to end

| Area | IDs |
|---|---|
| Accounts: sign-up, sign-in, sign-out, password change, separate company workspaces, team invitations, reviewer verification of companies | F01, F02 (partly) |
| Job wizard, brief analysis, planning, validated task, locked marking scheme | F06, F10-F13 |
| Job list, blind booklets | F07 (list only), F08 |
| Java editor, real tests, hidden tests, server timer, autosave, offline recovery | F16, F18, F21, F22 |
| Broken-service task with logs, change request | F17 (single file), F26, F29 (basic) |
| Code replay, evidence flag, candidate reply, human decision | F23-F26 |
| Marks, shortlist lock, consented name, résumé comparison | F34-F36, F38 |
| Name-swap check, skills with evidence, suggestions | F27, F39, F40, F41 |
| English, Hindi and Marathi for candidates; phone layout; no camera | F47-F49 (partly) |
| Hash-chained audit log, demo reset | F56, F59 |

## Limits to say out loud

- Sample accounts open without a password while `DEMO_MODE` is on. Turn it off for anything real.
- There is no email: no address check, no password reset by email, and invitation links are copied by hand.
- The wrong-password limit is kept in memory, so it resets when the server restarts.
- There is one task, in Java. Other roles can be drafted but not published.
- A reviewer verifies companies by hand. Student verification is not built (F03, F04).
- Hindi and Marathi text needs a fluent reviewer before real use.
- The Claude path has not been run, because no API key was available. The rules path is tested.
- C-303's reply is scripted and labelled so on screen.
- The résumé score is a made-up filter. The sample is tiny and proves no real hiring gain.

## Not built

Aptitude rounds, live interview room, video, whiteboard, shareable passport, appeals after a decision, notifications, analytics, offline app install, Rings, cloud deployment.
