# API

Base path `/api/v1`. Interactive docs: http://localhost:8000/docs. Errors look like `{"error": {"code", "message", "request_id"}}`.

`POST /enter` returns a demo token. Send it as `Authorization: Bearer <token>`. Each portal rejects the other roles' tokens.

`POST /company/papers/{id}/prepare` streams server-sent events:

| event | fields |
|---|---|
| `step` | `key`, `name`, `state` (`running` or `done`), `detail`, `ms` |
| `result` | `paper`: strikes, skills, sections, validation, valid |
| `error` | `message` |
