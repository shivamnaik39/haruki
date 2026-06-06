from database import Base
from sqlalchemy import Column, Date, Float, ForeignKey, Integer
from sqlalchemy.sql import func


class AssetHistory(Base):
    __tablename__ = "asset_history"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(Integer, ForeignKey(
        "assets.id", ondelete="CASCADE"), nullable=False)
    # current_price at time of update
    price = Column(Float, nullable=False)
    units = Column(Float, nullable=False)       # units at time of update
    recorded_on = Column(Date, nullable=False,
                         server_default=func.current_date())
