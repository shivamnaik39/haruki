from database import Base
from models.enums import AssetType
from sqlalchemy import JSON, Column, Date, DateTime, Float, Integer, String
from sqlalchemy import Enum as SAEnum
from sqlalchemy.sql import func


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(SAEnum(AssetType), nullable=False)
    # e.g. "Zerodha", "SBI", "Groww"
    platform = Column(String, nullable=True)
    current_value = Column(Float, nullable=False)
    tags = Column(JSON, nullable=True)
    date_added = Column(Date, nullable=False,
                        server_default=func.current_date())
    last_updated = Column(DateTime, nullable=True)
