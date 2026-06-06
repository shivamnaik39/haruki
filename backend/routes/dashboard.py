from database import get_db
from fastapi import APIRouter, Depends
from schemas.dashboard_schema import DashboardSummary, SnapshotResponse
from services.dashboard_service import (
    get_dashboard_summary,
    get_snapshots,
    take_snapshot,
)
from sqlalchemy.orm import Session

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    return get_dashboard_summary(db)


@router.post("/snapshot", response_model=SnapshotResponse, status_code=201)
def create_snapshot(db: Session = Depends(get_db)):
    """Manually trigger a net worth snapshot."""
    return take_snapshot(db)


@router.get("/history", response_model=list[SnapshotResponse])
def snapshot_history(db: Session = Depends(get_db)):
    """All net worth snapshots over time — used for the line chart."""
    return get_snapshots(db)
