from models.asset_history import AssetHistory
from models.asset_model import Asset
from models.enums import (
    AssetSubtype,
    AssetType,
    Horizon,
    Liquidity,
    derive_horizon,
    derive_liquidity,
)
from schemas.asset_schema import AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse
from sqlalchemy.orm import Session


def _to_response(asset: Asset) -> AssetResponse:
    invested = asset.units * asset.buy_price
    current = asset.units * asset.current_price
    gain_loss = current - invested
    gain_loss_pct = (gain_loss / invested * 100) if invested else 0.0

    return AssetResponse(
        id=asset.id,
        name=asset.name,
        type=asset.type,
        subtype=asset.subtype,
        platform=asset.platform,
        units=asset.units,
        buy_price=asset.buy_price,
        current_price=asset.current_price,
        horizon=asset.horizon,
        liquidity=asset.liquidity,
        date_added=asset.date_added,
        invested_amount=round(invested, 2),
        current_value=round(current, 2),
        gain_loss=round(gain_loss, 2),
        gain_loss_pct=round(gain_loss_pct, 2),
    )


def create_asset(db: Session, data: AssetCreate) -> AssetResponse:
    asset = Asset(
        **data.model_dump(),
        horizon=derive_horizon(data.subtype),
        liquidity=derive_liquidity(data.subtype),
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return _to_response(asset)


def get_assets(
    db: Session,
    type: AssetType | None = None,
    subtype: AssetSubtype | None = None,
    horizon: Horizon | None = None,
    liquidity: Liquidity | None = None,
    platform: str | None = None,
) -> list[AssetResponse]:
    q = db.query(Asset)
    if type:
        q = q.filter(Asset.type == type)
    if subtype:
        q = q.filter(Asset.subtype == subtype)
    if horizon:
        q = q.filter(Asset.horizon == horizon)
    if liquidity:
        q = q.filter(Asset.liquidity == liquidity)
    if platform:
        q = q.filter(Asset.platform == platform)
    return [_to_response(a) for a in q.all()]


def get_asset(db: Session, asset_id: int) -> Asset | None:
    return db.query(Asset).filter(Asset.id == asset_id).first()


def edit_asset(db: Session, asset_id: int, data: AssetEdit) -> AssetResponse | None:
    """Correct a mistake — overwrites fields, no history recorded."""
    asset = get_asset(db, asset_id)
    if not asset:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(asset, field, value)
    db.commit()
    db.refresh(asset)
    return _to_response(asset)


def update_asset_price(db: Session, asset_id: int, data: AssetPriceUpdate) -> AssetResponse | None:
    """Intentional price update — records history before changing."""
    asset = get_asset(db, asset_id)
    if not asset:
        return None
    history = AssetHistory(
        asset_id=asset.id,
        price=asset.current_price,
        units=asset.units,
    )
    db.add(history)
    asset.current_price = data.current_price
    db.commit()
    db.refresh(asset)
    return _to_response(asset)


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
