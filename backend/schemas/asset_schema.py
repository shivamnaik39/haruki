from datetime import date, datetime
from typing import List

from models.enums import AssetType
from pydantic import BaseModel, Field


class AssetCreate(BaseModel):
    name: str
    type: AssetType
    platform: str | None = None
    current_value: float = Field(gt=0)
    tags: list[str] = []


class AssetEdit(BaseModel):
    """Correction of a mistake — no history recorded."""
    name: str | None = None
    platform: str | None = None
    current_value: float | None = Field(default=None, gt=0)
    tags: list[str] | None = None


class AssetPriceUpdate(BaseModel):
    current_value: float = Field(gt=0)
    notes: str | None = None


class AssetResponse(BaseModel):
    id: int
    name: str
    type: AssetType
    platform: str | None
    current_value: float
    tags: list[str]
    date_added: date
    last_updated: datetime | None = None
    last_history_value: float | None

    model_config = {"from_attributes": True}
