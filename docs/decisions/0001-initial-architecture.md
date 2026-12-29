# 0001: FastAPI and SQLite for the prototype

**Status:** accepted for the hackathon prototype. The team should confirm it.

`allaboutproject.md` proposes Go, PostgreSQL, Redis and Docker. The team's folder standard uses Next.js and FastAPI, and says to avoid queues and extra services unless needed. The build machine had no Docker or PostgreSQL.

**Decision:** follow the folder standard. Use one FastAPI service and two SQLite files, one of them only for identities.

**Result:** it starts with two commands and works without a network. The vault is separated in code and storage, but not by credentials. PostgreSQL can replace the files behind `repositories/`.

**Java 17 is pinned** because the sandbox uses the Security Manager, which later versions disable.
