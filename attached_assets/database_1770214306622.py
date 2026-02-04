from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

DATABASE_URL = "sqlite:///./down_detector.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class Target(Base):
    __tablename__ = "targets"
    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, unique=True, index=True)
    name = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    checks = relationship("Check", back_populates="target")


class Check(Base):
    __tablename__ = "checks"
    id = Column(Integer, primary_key=True, index=True)
    target_id = Column(Integer, ForeignKey("targets.id"))
    status = Column(String)
    response_time = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    target = relationship("Target", back_populates="checks")


def init_db():
    Base.metadata.create_all(bind=engine)
