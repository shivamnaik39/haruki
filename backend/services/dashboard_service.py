from datetime import date

from models.asset_model import Asset
from models.enums import AssetType
from models.snapshot import NetWorthSnapshot
from schemas.dashboard_schema import (
    AssetTypeSummary,
    DashboardSummary,
    SnapshotResponse,
)
from sqlalchemy.orm import Session


def get_dashboard_summary(db: Session) -> DashboardSummary:
    assets = db.query(Asset).all()

    by_type: dict[AssetType, float] = {}

    for asset in assets:
        by_type[asset.type] = by_type.get(
            asset.type, 0.0) + asset.current_value

    total_current = sum(by_type.values())

    def alloc(cv: float) -> float:
        return round((cv / total_current * 100) if total_current else 0.0, 2)

    return DashboardSummary(
        total_current_value=round(total_current, 2),
        by_type=
            sorted(
                [
                    AssetTypeSummary(
                        type=t,
                        current_value=round(cv, 2),
                        allocation_pct=alloc(cv),
                    )
                    for t, cv in by_type.items()
                ],
                key=lambda item: item.allocation_pct,
                reverse=True,
            ),
    )


def take_snapshot(db: Session) -> SnapshotResponse:
    assets = db.query(Asset).all()
    total = round(sum(a.current_value for a in assets), 2)
    snapshot = db.query(NetWorthSnapshot).filter(NetWorthSnapshot.date == date.today()).first()

    if snapshot:
        snapshot.total_value = total
        db.commit()
        db.refresh(snapshot)
    else:
        snapshot = NetWorthSnapshot(date=date.today(), total_value=total)
        db.add(snapshot)
        db.commit()
        db.refresh(snapshot)

    return SnapshotResponse(
        id=snapshot.id,
        date=str(snapshot.date),
        total_value=snapshot.total_value,
    )


def get_snapshots(db: Session) -> list[SnapshotResponse]:
    snapshots = db.query(NetWorthSnapshot).order_by(
        NetWorthSnapshot.date.asc()).all()
    return [
        SnapshotResponse(id=s.id, date=str(s.date), total_value=s.total_value)
        for s in snapshots
    ]
