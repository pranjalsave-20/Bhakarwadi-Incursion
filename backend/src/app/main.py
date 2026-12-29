import secrets
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import admin, company, entry, student
from app.config import settings
from app.core.exceptions import AppError
from app.repositories import documents as db
from app.services import simulation


@asynccontextmanager
async def lifespan(_: FastAPI):
    sample = db.campaigns.find(simulation.DEMO_ID)
    if settings.demo_mode and not (sample and sample.get("org_id")):
        simulation.reset()
    yield


def _error(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse({"error": {"code": code, "message": message, "request_id": f"req_{secrets.token_hex(6)}"}}, status)


def create_app() -> FastAPI:
    app = FastAPI(title="SkillProof API", version="0.1.0", lifespan=lifespan)
    app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin], allow_credentials=True, allow_methods=["*"], allow_headers=["Content-Type"])

    @app.exception_handler(AppError)
    async def app_error(_: Request, error: AppError):
        return _error(error.status, error.code, error.message)

    @app.exception_handler(RequestValidationError)
    async def invalid(_: Request, error: RequestValidationError):
        first = error.errors()[0]
        field = str(first["loc"][-1]).replace("_", " ")
        return _error(422, "INVALID_INPUT", f"Check {field}: {first['msg']}.")

    for router in (entry.router, student.router, company.router, admin.router):
        app.include_router(router, prefix="/api/v1")
    return app


app = create_app()
