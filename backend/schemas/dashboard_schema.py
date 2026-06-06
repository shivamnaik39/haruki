from models.enums import AssetSubtype, AssetType, Horizon, Liquidity
from pydantic import BaseModel


class AssetTypeSummary(BaseModel):
    type: AssetType
    current_value: float
    invested_amount: float
    gain_loss: float
    gain_loss_pct: float
    allocation_pct: float


class AssetSubtypeSummary(BaseModel):
    subtype: AssetSubtype
    type: AssetType
    current_value: float
    invested_amount: float
    gain_loss: float
    gain_loss_pct: float
    allocation_pct: float


class HorizonSummary(BaseModel):
    horizon: Horizon
    current_value: float
    allocation_pct: float


class LiquiditySummary(BaseModel):
    liquidity: Liquidity
    current_value: float
    allocation_pct: float


class DashboardSummary(BaseModel):
    total_current_value: float
    total_invested_amount: float
    total_gain_loss: float
    total_gain_loss_pct: float
    by_type: list[AssetTypeSummary]
    by_subtype: list[AssetSubtypeSummary]
    by_horizon: list[HorizonSummary]
    by_liquidity: list[LiquiditySummary]


class SnapshotResponse(BaseModel):
    id: int
    date: str
    total_value: float

    model_config = {"from_attributes": True}
