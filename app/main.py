"""Same-origin web application and finance API."""

import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.database.session import PRODUCTION, engine, get_db

if len(os.environ.get("JWT_SECRET", "")) < 32:
    raise RuntimeError(
        "Set JWT_SECRET to at least 32 random characters before starting the app."
    )

from app import onboarding
from app.api import (
    account,
    admin_partner,
    auth,
    borrow,
    client,
    dashboard_router,
    dues,
    notifications,
    reports_router,
)
from app.database.schema_maintenance import ensure_schema
from app.dependencies.auth import get_current_user
from app.dependencies.roles import assert_client_access
from app.models.models import ClientDocument
from app.utils.file_storage import UPLOAD_ROOT


@asynccontextmanager
async def lifespan(app):
    ensure_schema()
    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
    yield
    engine.dispose()


app = FastAPI(
    title="Trail Finance",
    lifespan=lifespan,
    docs_url=None if PRODUCTION else "/docs",
    redoc_url=None,
    openapi_url=None if PRODUCTION else "/openapi.json",
)
api = FastAPI(
    title="Trail Finance API",
    docs_url=None if PRODUCTION else "/docs",
    redoc_url=None,
    openapi_url=None if PRODUCTION else "/openapi.json",
)


@api.post("/auth/login", tags=["Auth"])
def login(
    response: Response,
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    result = auth.login(form, db)
    response.set_cookie(
        "finance_media",
        result["access_token"],
        path="/uploads",
        httponly=True,
        secure=PRODUCTION,
        samesite="strict",
    )
    return result


@api.post("/auth/logout", status_code=204)
def logout(response: Response):
    response.delete_cookie(
        "finance_media",
        path="/uploads",
        secure=PRODUCTION,
        httponly=True,
        samesite="strict",
    )


api.include_router(onboarding.router)
for source, replaced in (
    (auth.router, "/auth/login"),
    (client.router, "/clients/create"),
):
    from fastapi import APIRouter

    retained = APIRouter()
    retained.routes.extend(route for route in source.routes if route.path != replaced)
    api.include_router(retained)
for router in (
    admin_partner.router,
    account.router,
    borrow.router,
    dues.router,
    dashboard_router.router,
    reports_router.router,
    notifications.router,
):
    api.include_router(router)

app.mount("/api", api)

# Previous API clients use unprefixed paths. Browser document navigation uses the
# exported HTML when a page and a legacy JSON endpoint share a name.
from starlette.routing import Match

_legacy_paths = [
    route
    for route in api.routes
    if hasattr(route, "methods") and getattr(route, "include_in_schema", False)
]


@app.middleware("http")
async def legacy_api(request, call_next):
    path = request.scope["path"]
    wants_html = "text/html" in request.headers.get("accept", "")
    if not path.startswith(("/api/", "/uploads/", "/_next/")) and (
        request.method != "GET" or not wants_html
    ):
        if any(
            route.matches(request.scope)[0] == Match.FULL for route in _legacy_paths
        ):
            request.scope["path"] = "/api" + path
            request.scope["raw_path"] = request.scope["path"].encode("utf-8")
    return await call_next(request)


@app.middleware("http")
async def web_headers(request, call_next):
    result = await call_next(request)
    result.headers["X-Content-Type-Options"] = "nosniff"
    result.headers["Referrer-Policy"] = "same-origin"
    result.headers["X-Frame-Options"] = "DENY"
    if request.url.path.startswith(("/api/", "/uploads/")):
        result.headers["Cache-Control"] = "no-store"
    return result


@app.get("/healthz", include_in_schema=False)
def health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok"}


@app.get("/uploads/clients/{client_id}/{kind}/{filename}", include_in_schema=False)
def private_file(
    client_id: int,
    kind: str,
    filename: str,
    request: Request,
    db: Session = Depends(get_db),
):
    token = request.cookies.get("finance_media")
    auth_header = request.headers.get("authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:]
    if not token:
        raise HTTPException(401, "Sign in to view this file")
    viewer = get_current_user(token, db)
    owner = assert_client_access(db, viewer, client_id)
    directory = (UPLOAD_ROOT / "clients" / str(client_id) / kind).resolve()
    path = (directory / filename).resolve()
    if (
        kind not in {"photos", "documents"}
        or path.parent != directory
        or not path.is_file()
    ):
        raise HTTPException(404, "File not found")
    url = f"/uploads/clients/{client_id}/{kind}/{filename}"
    if kind == "photos":
        allowed = owner.photo_data_url == url
    else:
        allowed = db.scalar(
            select(ClientDocument.id).where(
                ClientDocument.client_id == client_id, ClientDocument.data_url == url
            )
        )
    if not allowed:
        raise HTTPException(404, "File not found")
    return FileResponse(
        path, headers={"Content-Security-Policy": "sandbox; default-src 'none'"}
    )


web_root = Path(__file__).resolve().parents[1] / "frontend" / "out"
if web_root.is_dir():
    app.mount("/", StaticFiles(directory=web_root, html=True), name="web")
