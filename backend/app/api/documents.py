import os
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.schemas.document import (
    DocumentOut, DocumentCompareRequest, DocumentCompareResponse, 
    JobMatchRequest, JobMatchResponse
)
from app.services.documents.processor import doc_processor
from app.services.embeddings.service import embedding_service
from app.services.rag.vector_store import VectorStoreService
from app.services.documents.job_match import job_match_analyzer
from app.services.documents.comparison import doc_comparison_engine

router = APIRouter(prefix="/documents", tags=["Documents & Intelligence"])

@router.post("/upload", response_model=DocumentOut)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()
    if ext not in [".pdf", ".docx", ".doc", ".txt", ".md"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload PDF, DOCX, TXT, or Markdown."
        )

    content_bytes = await file.read()
    file_size = len(content_bytes)
    
    # 1. Create DB record
    doc_id = str(uuid.uuid4())
    doc = Document(
        id=doc_id,
        user_id=current_user.id,
        name=filename,
        file_type=ext.replace(".", ""),
        file_size=file_size,
        status="processing"
    )
    db.add(doc)
    db.commit()

    try:
        # 2. Extract & Chunk text
        extracted_pages = doc_processor.extract_document(content_bytes, filename)
        chunks = doc_processor.chunk_text(extracted_pages, doc_id, filename)

        # 3. Store DB Chunks & Embeddings
        embeddings = []
        metadatas = []

        for chunk_data in chunks:
            text = chunk_data["text"]
            chunk_db = DocumentChunk(
                document_id=doc_id,
                chunk_index=chunk_data["chunk_index"],
                page_number=chunk_data["page_number"],
                content=text,
                metadata_json={"document_name": filename}
            )
            db.add(chunk_db)

            emb = embedding_service.generate_embedding(text)
            embeddings.append(emb)
            metadatas.append(chunk_data)

        db.commit()

        # 4. Insert into user vector store
        vector_store = VectorStoreService(user_id=current_user.id)
        vector_store.add_documents(embeddings, metadatas)

        doc.status = "processed"
        db.commit()
        db.refresh(doc)
        return doc

    except Exception as e:
        doc.status = "error"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Document processing failed: {str(e)}")

@router.get("", response_model=List[DocumentOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Document).filter(Document.user_id == current_user.id).order_by(Document.created_at.desc()).all()

@router.get("/{document_id}", response_model=DocumentOut)
def get_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@router.delete("/{document_id}")
def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove vector index entries
    vector_store = VectorStoreService(user_id=current_user.id)
    vector_store.delete_document(document_id)

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}

@router.post("/compare", response_model=DocumentCompareResponse)
def compare_documents(
    payload: DocumentCompareRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc1 = db.query(Document).filter(Document.id == payload.document_id_1, Document.user_id == current_user.id).first()
    doc2 = db.query(Document).filter(Document.id == payload.document_id_2, Document.user_id == current_user.id).first()
    if not doc1 or not doc2:
        raise HTTPException(status_code=404, detail="One or both documents were not found")

    chunks1 = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc1.id).all()
    chunks2 = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc2.id).all()

    text1 = " ".join([c.content for c in chunks1])
    text2 = " ".join([c.content for c in chunks2])

    res = doc_comparison_engine.compare_documents(doc1.name, text1, doc2.name, text2)
    return res

@router.post("/job-match", response_model=JobMatchResponse)
def job_match_analyzer_endpoint(
    payload: JobMatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume_doc = db.query(Document).filter(Document.id == payload.resume_document_id, Document.user_id == current_user.id).first()
    if not resume_doc:
        raise HTTPException(status_code=404, detail="Resume document not found")

    resume_chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == resume_doc.id).all()
    resume_text = " ".join([c.content for c in resume_chunks])

    job_text = payload.job_description_text or ""
    if payload.job_document_id:
        job_doc = db.query(Document).filter(Document.id == payload.job_document_id, Document.user_id == current_user.id).first()
        if job_doc:
            job_chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == job_doc.id).all()
            job_text = " ".join([c.content for c in job_chunks])

    if not job_text.strip():
        raise HTTPException(status_code=400, detail="Job description text or job document must be provided")

    res = job_match_analyzer.analyze_match(resume_text, job_text)
    return res
