from models.enums import AssetType
from pydantic import BaseModel


class AssetTypeSummary(BaseModel):
    type: AssetType
    current_value: float
    allocation_pct: float


class DashboardSummary(BaseModel):
    total_current_value: float
    by_type: list[AssetTypeSummary]


class SnapshotResponse(BaseModel):
    id: int
    date: str
    total_value: float

    model_config = {"from_attributes": True}
