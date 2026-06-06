from datetime import date

from models.enums import AssetSubtype, AssetType, Horizon, Liquidity
from pydantic import BaseModel, Field, model_validator

# Valid subtypes per type
VALID_SUBTYPES: dict[AssetType, set[AssetSubtype]] = {
    AssetType.EQUITY: {
        AssetSubtype.DIRECT_STOCK,
        AssetSubtype.EQUITY_MF,
        AssetSubtype.ELSS,
        AssetSubtype.ETF,
        AssetSubtype.INDEX_FUND,
    },
    AssetType.DEBT: {
        AssetSubtype.DEBT_MF,
        AssetSubtype.FD,
        AssetSubtype.PPF,
        AssetSubtype.NPS,
        AssetSubtype.BONDS,
    },
    AssetType.GOLD: {
        AssetSubtype.PHYSICAL_GOLD,
        AssetSubtype.GOLD_ETF,
        AssetSubtype.SGB,
    },
    AssetType.CASH: {
        AssetSubtype.SAVINGS_ACCOUNT,
        AssetSubtype.CURRENT_ACCOUNT,
        AssetSubtype.WALLET,
    },
    AssetType.REAL_ESTATE: set(),  # no subtypes yet
}


class AssetCreate(BaseModel):
    name: str
    type: AssetType
    subtype: AssetSubtype
    platform: str | None = None
    units: float = Field(gt=0)
    buy_price: float = Field(gt=0)
    current_price: float = Field(gt=0)

    @model_validator(mode="after")
    def validate_subtype(self):
        allowed = VALID_SUBTYPES.get(self.type, set())
        if self.subtype not in allowed:
            raise ValueError(
                f"Subtype '{self.subtype}' is not valid for type '{self.type}'. "
                f"Allowed: {[s.value for s in allowed]}"
            )
        return self


class AssetEdit(BaseModel):
    """Correction of a mistake — no history recorded."""
    name: str | None = None
    platform: str | None = None
    units: float | None = Field(default=None, gt=0)
    buy_price: float | None = Field(default=None, gt=0)
    current_price: float | None = Field(default=None, gt=0)


class AssetPriceUpdate(BaseModel):
    """Intentional price update — history will be recorded."""
    current_price: float = Field(gt=0)


class AssetResponse(BaseModel):
    id: int
    name: str
    type: AssetType
    subtype: AssetSubtype
    platform: str | None
    units: float
    buy_price: float
    current_price: float
    horizon: Horizon
    liquidity: Liquidity
    date_added: date

    # Derived fields
    invested_amount: float
    current_value: float
    gain_loss: float
    gain_loss_pct: float

    model_config = {"from_attributes": True}
