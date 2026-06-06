from database import Base
from sqlalchemy import Column, Date, Float, Integer
from sqlalchemy.sql import func


class NetWorthSnapshot(Base):
    __tablename__ = "net_worth_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, server_default=func.current_date())
    total_value = Column(Float, nullable=False)
