import os
from pathlib import Path

import models  # noqa: F401 — ensures models are registered before create_all
from database import Base, engine
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi import HTTPException
from routes.assets import router as assets_router
from routes.dashboard import router as dashboard_router

# Create tables on startup (fine for local/dev; use Alembic for migrations later)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Haruki")

# CORS middleware (for API calls when UI is built separately, can be removed when serving from same origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assets_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok"}


# Serve static files (React frontend) - mount at root with HTML fallback for SPA routing
frontend_dist = Path(__file__).parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    index_file = frontend_dist / "index.html"

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        # Let API routes (prefixed with /api) be handled by their routers
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="Not Found")
        # If the requested path maps to a file in the built frontend, serve it directly
        candidate = frontend_dist / full_path
        if candidate.exists() and candidate.is_file():
            return FileResponse(str(candidate))

        # Otherwise return the SPA index.html so client-side routing can take over
        if index_file.exists():
            return FileResponse(str(index_file))
        raise HTTPException(status_code=404, detail="Not Found")

    # Mount static files after registering the fallback so API routes and SPA fallback are prioritized
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="static")
