# API

Base path `/api/v1`. Interactive docs: http://localhost:8000/docs. Errors look like `{"error": {"code", "message", "request_id"}}`.

Sign in with `POST /auth/sign-in` or `POST /auth/sign-up`. Both set an HttpOnly `skillproof_session` cookie; send requests with credentials. `GET /auth/me` returns the person and their company. Each area (`/student`, `/company`, `/admin`) rejects the other roles, and a company's paper routes return 404 for any other company.

Other account routes: `POST /auth/sign-out`, `PUT /auth/me`, `PUT /auth/password` (ends other sessions), `GET /team`, `POST /team/invites`, `GET /invites/{token}`, `PUT /organisation`, `GET /auth/demo` and `POST /auth/demo` (sample accounts, only with `DEMO_MODE`), `GET /admin/companies`, `POST /admin/companies/{id}/verify`. `POST /brief-check` runs the landing-page filter check and stores nothing.

Five wrong passwords for one email within 15 minutes lock that email out for the rest of the window.

`POST /company/papers/{id}/prepare` streams server-sent events:

| event | fields |
|---|---|
| `step` | `key`, `name`, `state` (`running` or `done`), `detail`, `ms` |
| `result` | `paper`: strikes, skills, sections, validation, valid |
| `error` | `message` |
