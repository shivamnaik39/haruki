from datetime import datetime

from models.asset_history import AssetHistory
from models.asset_model import Asset
from models.enums import (
    AssetType,
)
from schemas.asset_schema import AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse
from sqlalchemy import desc
from sqlalchemy.orm import Session


def _to_response(asset: Asset, db: Session) -> AssetResponse:
    last_history = (
        db.query(AssetHistory)
        .filter(AssetHistory.asset_id == asset.id)
        .order_by(desc(AssetHistory.recorded_on))
        .first()
    )
    return AssetResponse(
        id=asset.id,
        name=asset.name,
        type=asset.type,
        platform=asset.platform,
        tags=asset.tags or [],
        current_value=asset.current_value,
        last_history_value=last_history.value if last_history else None,
        date_added=asset.date_added,
        last_updated=asset.last_updated,
    )


def create_asset(db: Session, data: AssetCreate) -> AssetResponse:
    asset = Asset(
        **data.model_dump(),
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return _to_response(asset, db)


def get_assets(
    db: Session,
    type: AssetType | None = None,
    platform: str | None = None,
    tags: list[str] | None = None,
) -> list[AssetResponse]:
    q = db.query(Asset)
    if type:
        q = q.filter(Asset.type == type)
    if platform:
        q = q.filter(Asset.platform == platform)
    if tags:
        for tag in tags:
            q = q.filter(Asset.tags.contains(tag))
    return [_to_response(a, db) for a in q.all()]


def get_asset(db: Session, asset_id: int) -> Asset | None:
    return db.query(Asset).filter(Asset.id == asset_id).first()


def edit_asset(db: Session, asset_id: int, data: AssetEdit) -> AssetResponse | None:
    """Correct a mistake — overwrites fields, no history recorded."""
    asset = get_asset(db, asset_id)
    if not asset:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(asset, field, value)
    asset.last_updated = datetime.utcnow()
    db.commit()
    db.refresh(asset)
    return _to_response(asset, db)


def update_asset_price(db: Session, asset_id: int, data: AssetPriceUpdate) -> AssetResponse | None:
    """Intentional price update — records history before changing."""
    asset = get_asset(db, asset_id)
    if not asset:
        return None
    now = datetime.utcnow()
    history = AssetHistory(
        asset_id=asset.id,
        value=asset.current_value,
        notes=data.notes,
        recorded_on=now,
    )
    db.add(history)
    asset.current_value = data.current_value
    asset.last_updated = now
    db.commit()
    db.refresh(asset)
    return _to_response(asset, db)


def delete_asset(db: Session, asset_id: int) -> bool:
    asset = get_asset(db, asset_id)
    if not asset:
        return False
    db.delete(asset)
    db.commit()
    return True


def get_asset_history(db: Session, asset_id: int) -> list[AssetHistory]:
    return (
        db.query(AssetHistory)
        .filter(AssetHistory.asset_id == asset_id)
        .order_by(AssetHistory.recorded_on.asc())
        .all()
    )
