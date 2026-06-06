from datetime import date

import services.asset_service as svc
from database import get_db
from fastapi import APIRouter, Depends, HTTPException, Query, status
from models.enums import AssetSubtype, AssetType, Horizon, Liquidity
from pydantic import BaseModel
from schemas.asset_schema import AssetCreate, AssetEdit, AssetPriceUpdate, AssetResponse
from sqlalchemy.orm import Session

router = APIRouter(prefix="/assets", tags=["assets"])


class AssetHistoryResponse(BaseModel):
    asset_id: int
    price: float
    units: float
    recorded_on: date

    model_config = {"from_attributes": True}


@router.post("", response_model=AssetResponse, status_code=status.HTTP_201_CREATED)
def create_asset(data: AssetCreate, db: Session = Depends(get_db)):
    return svc.create_asset(db, data)


@router.get("", response_model=list[AssetResponse])
def list_assets(
    db: Session = Depends(get_db),
    type: AssetType | None = Query(default=None),
    subtype: AssetSubtype | None = Query(default=None),
    horizon: Horizon | None = Query(default=None),
    liquidity: Liquidity | None = Query(default=None),
    platform: str | None = Query(default=None),
):
    return svc.get_assets(db, type=type, subtype=subtype, horizon=horizon, liquidity=liquidity, platform=platform)


@router.put("/{asset_id}", response_model=AssetResponse)
def edit_asset(asset_id: int, data: AssetEdit, db: Session = Depends(get_db)):
    """Fix a mistake — no history recorded."""
    result = svc.edit_asset(db, asset_id, data)
    if not result:
        raise HTTPException(status_code=404, detail="Asset not found")
    return result


@router.post("/{asset_id}/update", response_model=AssetResponse)
def update_asset_price(asset_id: int, data: AssetPriceUpdate, db: Session = Depends(get_db)):
    """Intentional price update — records history."""
    result = svc.update_asset_price(db, asset_id, data)
    if not result:
        raise HTTPException(status_code=404, detail="Asset not found")
    return result


@router.get("/{asset_id}/history", response_model=list[AssetHistoryResponse])
def get_asset_history(asset_id: int, db: Session = Depends(get_db)):
    if not svc.get_asset(db, asset_id):
        raise HTTPException(status_code=404, detail="Asset not found")
    return svc.get_asset_history(db, asset_id)


@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_asset(asset_id: int, db: Session = Depends(get_db)):
    if not svc.delete_asset(db, asset_id):
        raise HTTPException(status_code=404, detail="Asset not found")
