import enum


class AssetType(str, enum.Enum):
    EQUITY = "EQUITY"
    DEBT = "DEBT"
    GOLD = "GOLD"
    CASH = "CASH"
    REAL_ESTATE = "REAL_ESTATE"


class AssetSubtype(str, enum.Enum):
    # EQUITY
    DIRECT_STOCK = "DIRECT_STOCK"
    EQUITY_MF = "EQUITY_MF"
    ELSS = "ELSS"
    ETF = "ETF"
    INDEX_FUND = "INDEX_FUND"

    # DEBT
    DEBT_MF = "DEBT_MF"
    FD = "FD"
    PPF = "PPF"
    NPS = "NPS"
    BONDS = "BONDS"

    # GOLD
    PHYSICAL_GOLD = "PHYSICAL_GOLD"
    GOLD_ETF = "GOLD_ETF"
    SGB = "SGB"

    # CASH
    SAVINGS_ACCOUNT = "SAVINGS_ACCOUNT"
    CURRENT_ACCOUNT = "CURRENT_ACCOUNT"
    WALLET = "WALLET"


class Horizon(str, enum.Enum):
    SHORT_TERM = "SHORT_TERM"
    LONG_TERM = "LONG_TERM"


class Liquidity(str, enum.Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"


# Derived mappings — subtype -> (horizon, liquidity)
SUBTYPE_DEFAULTS: dict[AssetSubtype, tuple[Horizon, Liquidity]] = {
    AssetSubtype.DIRECT_STOCK:      (Horizon.LONG_TERM,  Liquidity.HIGH),
    AssetSubtype.ETF:               (Horizon.LONG_TERM,  Liquidity.HIGH),
    AssetSubtype.INDEX_FUND:        (Horizon.LONG_TERM,  Liquidity.HIGH),
    AssetSubtype.EQUITY_MF:         (Horizon.LONG_TERM,  Liquidity.MEDIUM),
    AssetSubtype.ELSS:              (Horizon.LONG_TERM,  Liquidity.LOW),
    AssetSubtype.DEBT_MF:           (Horizon.SHORT_TERM, Liquidity.MEDIUM),
    AssetSubtype.FD:                (Horizon.SHORT_TERM, Liquidity.LOW),
    AssetSubtype.BONDS:             (Horizon.SHORT_TERM, Liquidity.LOW),
    AssetSubtype.PPF:               (Horizon.LONG_TERM,  Liquidity.LOW),
    AssetSubtype.NPS:               (Horizon.LONG_TERM,  Liquidity.LOW),
    AssetSubtype.GOLD_ETF:          (Horizon.LONG_TERM,  Liquidity.MEDIUM),
    AssetSubtype.SGB:               (Horizon.LONG_TERM,  Liquidity.MEDIUM),
    AssetSubtype.PHYSICAL_GOLD:     (Horizon.LONG_TERM,  Liquidity.LOW),
    AssetSubtype.SAVINGS_ACCOUNT:   (Horizon.SHORT_TERM, Liquidity.HIGH),
    AssetSubtype.CURRENT_ACCOUNT:   (Horizon.SHORT_TERM, Liquidity.HIGH),
    AssetSubtype.WALLET:            (Horizon.SHORT_TERM, Liquidity.HIGH),
}


def derive_horizon(subtype: AssetSubtype) -> Horizon:
    return SUBTYPE_DEFAULTS[subtype][0]


def derive_liquidity(subtype: AssetSubtype) -> Liquidity:
    return SUBTYPE_DEFAULTS[subtype][1]
