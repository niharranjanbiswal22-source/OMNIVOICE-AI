from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Any

class SourceCitation(BaseModel):
    document_id: str
    document_name: str
    page_number: int
    chunk_id: str
    snippet: str
    score: float

class MessageCreate(BaseModel):
    conversation_id: Optional[str] = None
    content: str
    use_rag: bool = True

class MessageOut(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    audio_path: Optional[str] = None
    sources: Optional[List[dict]] = None
    intent: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationCreate(BaseModel):
    title: Optional[str] = "New Chat"

class ConversationOut(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    messages: Optional[List[MessageOut]] = []

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    use_rag: bool = True

class ChatResponse(BaseModel):
    conversation_id: str
    user_message: MessageOut
    ai_message: MessageOut
    audio_url: Optional[str] = None
    sources: List[SourceCitation] = []
    intent: str
