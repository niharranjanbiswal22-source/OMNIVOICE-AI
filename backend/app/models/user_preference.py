import uuid
from sqlalchemy import Column, String, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database.session import Base

class UserPreference(Base):
    __tablename__ = "user_preferences"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    language = Column(String(20), default="English")
    voice = Column(String(50), default="af_bella")
    tts_speed = Column(Float, default=1.0)
    llm_model = Column(String(100), default="qwen2.5:7b")

    user = relationship("User", back_populates="preference")
