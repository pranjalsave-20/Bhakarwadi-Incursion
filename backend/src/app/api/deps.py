from typing import Annotated

from fastapi import Cookie, Depends

from app.core.exceptions import Denied, NotFound
from app.repositories import documents as db
from app.services import accounts

COOKIE = "skillproof_session"


def signed_in(skillproof_session: Annotated[str, Cookie()] = "") -> dict:
    user = accounts.current(skillproof_session)
    return user | {"sub": user["id"], "token": skillproof_session}


CurrentUser = Annotated[dict, Depends(signed_in)]


def require(role: str):
    def check(user: CurrentUser) -> dict:
        if user["role"] != role:
            raise Denied("Your account cannot open this area.")
        return user

    return Depends(check)


def own_paper(cid: str, user: Annotated[dict, require("company")]) -> str:
    """Another company's paper looks the same as one that does not exist."""
    if (db.campaigns.find(cid) or {}).get("org_id") != user["org_id"]:
        raise NotFound("Paper not found.")
    return cid


OwnPaper = Annotated[str, Depends(own_paper)]
