from database import Base
from models.enums import AssetSubtype, AssetType, Horizon, Liquidity
from sqlalchemy import Column, Date, Float, Integer, String
from sqlalchemy import Enum as SAEnum
from sqlalchemy.sql import func


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(SAEnum(AssetType), nullable=False)
    subtype = Column(SAEnum(AssetSubtype), nullable=False)
    # e.g. "Zerodha", "SBI", "Groww"
    platform = Column(String, nullable=True)
    units = Column(Float, nullable=False)
    buy_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=False)
    horizon = Column(SAEnum(Horizon), nullable=False)
    liquidity = Column(SAEnum(Liquidity), nullable=False)
    date_added = Column(Date, nullable=False,
                        server_default=func.current_date())
