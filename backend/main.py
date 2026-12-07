"""ProofMap FastAPI Application Entrypoint."""

from contextlib import asynccontextmanager
import inspect
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.routes import diagnostics, matches, outreach, profile, startups
from core.config import DEFAULT_DB_PATH, DEFAULT_SEED_JSON, settings
from core.storage import seed_from_json


def _seed_startup() -> None:
    seed_from_json(DEFAULT_SEED_JSON, DEFAULT_DB_PATH)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _seed_startup()
    yield


_SUPPORTS_LIFESPAN = "lifespan" in inspect.signature(FastAPI.__init__).parameters

app = FastAPI(
    title=f"{settings.app_name} API",
    description="Zero-API-Key Cold Outreach Engine for Indian Startups",
    version=settings.version,
    **({"lifespan": lifespan} if _SUPPORTS_LIFESPAN else {"on_startup": [_seed_startup]}),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def safe_global_exception_handler(_request: Request, _exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


app.include_router(profile.router)
app.include_router(matches.router)
app.include_router(outreach.router)
app.include_router(startups.router)
app.include_router(diagnostics.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.version,
        "safe_mode": settings.assignment_safe_mode,
        "zero_api_key_mode": settings.zero_api_key_mode,
    }
