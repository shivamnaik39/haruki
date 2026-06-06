from datetime import date

from models.asset_model import Asset
from models.enums import AssetSubtype, AssetType, Horizon, Liquidity
from models.snapshot import NetWorthSnapshot
from schemas.dashboard_schema import (
    AssetSubtypeSummary,
    AssetTypeSummary,
    DashboardSummary,
    HorizonSummary,
    LiquiditySummary,
    SnapshotResponse,
)
from sqlalchemy.orm import Session


def get_dashboard_summary(db: Session) -> DashboardSummary:
    assets = db.query(Asset).all()

    by_type: dict[AssetType, dict] = {}
    by_subtype: dict[AssetSubtype, dict] = {}
    by_horizon: dict[Horizon, float] = {}
    by_liquidity: dict[Liquidity, float] = {}

    for asset in assets:
        cv = asset.units * asset.current_price
        inv = asset.units * asset.buy_price

        # by type
        if asset.type not in by_type:
            by_type[asset.type] = {
                "current_value": 0.0, "invested_amount": 0.0}
        by_type[asset.type]["current_value"] += cv
        by_type[asset.type]["invested_amount"] += inv

        # by subtype
        if asset.subtype not in by_subtype:
            by_subtype[asset.subtype] = {
                "type": asset.type, "current_value": 0.0, "invested_amount": 0.0}
        by_subtype[asset.subtype]["current_value"] += cv
        by_subtype[asset.subtype]["invested_amount"] += inv

        # by horizon
        by_horizon[asset.horizon] = by_horizon.get(asset.horizon, 0.0) + cv

        # by liquidity
        by_liquidity[asset.liquidity] = by_liquidity.get(
            asset.liquidity, 0.0) + cv

    total_current = sum(v["current_value"] for v in by_type.values())
    total_invested = sum(v["invested_amount"] for v in by_type.values())
    total_gain = total_current - total_invested
    total_gain_pct = (total_gain / total_invested *
                      100) if total_invested else 0.0

    def gain_pct(cv, inv):
        return round(((cv - inv) / inv * 100) if inv else 0.0, 2)

    def alloc(cv):
        return round((cv / total_current * 100) if total_current else 0.0, 2)

    return DashboardSummary(
        total_current_value=round(total_current, 2),
        total_invested_amount=round(total_invested, 2),
        total_gain_loss=round(total_gain, 2),
        total_gain_loss_pct=round(total_gain_pct, 2),
        by_type=[
            AssetTypeSummary(
                type=t,
                current_value=round(v["current_value"], 2),
                invested_amount=round(v["invested_amount"], 2),
                gain_loss=round(v["current_value"] - v["invested_amount"], 2),
                gain_loss_pct=gain_pct(
                    v["current_value"], v["invested_amount"]),
                allocation_pct=alloc(v["current_value"]),
            )
            for t, v in by_type.items()
        ],
        by_subtype=[
            AssetSubtypeSummary(
                subtype=st,
                type=v["type"],
                current_value=round(v["current_value"], 2),
                invested_amount=round(v["invested_amount"], 2),
                gain_loss=round(v["current_value"] - v["invested_amount"], 2),
                gain_loss_pct=gain_pct(
                    v["current_value"], v["invested_amount"]),
                allocation_pct=alloc(v["current_value"]),
            )
            for st, v in by_subtype.items()
        ],
        by_horizon=[
            HorizonSummary(
                horizon=h,
                current_value=round(cv, 2),
                allocation_pct=alloc(cv),
            )
            for h, cv in by_horizon.items()
        ],
        by_liquidity=[
            LiquiditySummary(
                liquidity=liq,
                current_value=round(cv, 2),
                allocation_pct=alloc(cv),
            )
            for liq, cv in by_liquidity.items()
        ],
    )


def take_snapshot(db: Session) -> SnapshotResponse:
    assets = db.query(Asset).all()
    total = sum(a.units * a.current_price for a in assets)
    snapshot = NetWorthSnapshot(date=date.today(), total_value=round(total, 2))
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
    return [SnapshotResponse(id=s.id, date=str(s.date), total_value=s.total_value) for s in snapshots]
