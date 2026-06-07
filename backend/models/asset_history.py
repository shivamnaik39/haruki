from datetime import datetime

from database import Base
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.sql import func


class AssetHistory(Base):
    __tablename__ = "asset_history"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(Integer, ForeignKey(
        "assets.id", ondelete="CASCADE"), nullable=False)
    # current_price at time of update
    value = Column(Float, nullable=False)
    notes = Column(String, nullable=True)
    recorded_on = Column(DateTime, nullable=False,
                         default=datetime.utcnow)
