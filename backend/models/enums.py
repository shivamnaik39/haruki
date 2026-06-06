import enum


class AssetType(str, enum.Enum):
    EQUITY = "EQUITY"
    DEBT = "DEBT"
    GOLD = "GOLD"
    CASH = "CASH"
    REAL_ESTATE = "REAL_ESTATE"
