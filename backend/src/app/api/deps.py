from typing import Annotated

from fastapi import Depends, Header

from app.core.exceptions import Denied, Unauthenticated
from app.core.security import read_token


def claims(authorization: Annotated[str, Header()] = "") -> dict:
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise Unauthenticated("Sign in first.")
    return read_token(token)


def require(role: str):
    def check(user: Annotated[dict, Depends(claims)]) -> dict:
        if user["role"] != role:
            raise Denied(f"Only the {role} portal can do this.")
        return user

    return Depends(check)
