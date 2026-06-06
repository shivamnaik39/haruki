import models  # noqa: F401 — ensures models are registered before create_all
from database import Base, engine
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.assets import router as assets_router
from routes.dashboard import router as dashboard_router

# Create tables on startup (fine for local/dev; use Alembic for migrations later)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Haruki")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assets_router)
app.include_router(dashboard_router)


@app.get("/health")
def health():
    return {"status": "ok"}
