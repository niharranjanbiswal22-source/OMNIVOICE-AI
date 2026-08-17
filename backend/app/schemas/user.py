from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserPreferenceOut(BaseModel):
    language: str
    voice: str
    tts_speed: float
    llm_model: str

    class Config:
        from_attributes = True

class UserPreferenceUpdate(BaseModel):
    language: Optional[str] = None
    voice: Optional[str] = None
    tts_speed: Optional[float] = None
    llm_model: Optional[str] = None
