from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.llm.prompts import PromptRegistry
from app.services.llm.provider import llm_provider

router = APIRouter(prefix="/summarize", tags=["Summarization"])

@router.post("")
async def summarize_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).all()
    full_text = " ".join([c.content for c in chunks])[:4000]

    prompt = PromptRegistry.SUMMARIZATION_PROMPT.format(text=full_text)
    summary_text = await llm_provider.generate(prompt)

    return {
        "document_id": doc.id,
        "document_name": doc.name,
        "summary": summary_text
    }
