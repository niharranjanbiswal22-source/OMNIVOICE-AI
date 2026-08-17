import uuid
import time
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.chat import (
    ChatRequest, ChatResponse, ConversationOut, ConversationCreate, MessageOut
)
from app.services.nlp.pipeline import nlp_pipeline
from app.services.rag.engine import rag_pipeline
from app.services.llm.prompts import PromptRegistry
from app.services.llm.provider import llm_provider
from app.services.tts.service import tts_service

router = APIRouter(tags=["Conversations & Chat"])

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    start_time = time.time()

    # 1. Get or create conversation thread
    conv_id = payload.conversation_id
    if not conv_id:
        conv = Conversation(
            id=str(uuid.uuid4()),
            user_id=current_user.id,
            title=payload.message[:30] + "..." if len(payload.message) > 30 else payload.message
        )
        db.add(conv)
        db.commit()
        conv_id = conv.id
    else:
        conv = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")

    # 2. NLP intent classification
    history_messages = db.query(Message).filter(Message.conversation_id == conv_id).all()
    intent = nlp_pipeline.classify_intent(payload.message, len(history_messages))

    # 3. User message DB record
    user_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=conv_id,
        role="user",
        content=payload.message,
        intent=intent
    )
    db.add(user_msg)
    db.commit()

    # 4. RAG Retrieval if applicable
    context_str = ""
    sources = []
    if payload.use_rag or intent in ["DOCUMENT_QUESTION", "COMPARISON", "SUMMARIZATION"]:
        context_str, sources = rag_pipeline.retrieve_context(payload.message, user_id=current_user.id, top_k=4)

    # 5. Build prompt & LLM generation
    if context_str:
        prompt = PromptRegistry.build_rag_prompt(payload.message, context_str)
        ai_response_text = await llm_provider.generate(prompt)
    else:
        history_list = [{"role": m.role, "content": m.content} for m in history_messages]
        prompt = PromptRegistry.build_chat_prompt(payload.message, history_list)
        ai_response_text = await llm_provider.generate(prompt)

    # 6. Assistant Message DB record
    ai_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=conv_id,
        role="assistant",
        content=ai_response_text,
        sources=sources,
        intent=intent
    )
    db.add(ai_msg)
    db.commit()

    # Refresh conversation update time
    conv.updated_at = ai_msg.created_at
    db.commit()

    return {
        "conversation_id": conv_id,
        "user_message": MessageOut.model_validate(user_msg),
        "ai_message": MessageOut.model_validate(ai_msg),
        "audio_url": f"/api/tts/stream?text={ai_response_text[:120]}",
        "sources": sources,
        "intent": intent
    }

@router.get("/conversations", response_model=List[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(Conversation.updated_at.desc()).all()

@router.get("/conversations/{conversation_id}", response_model=ConversationOut)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv

@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted"}
