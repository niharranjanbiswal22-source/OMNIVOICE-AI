from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Dict, Any

class DocumentOut(BaseModel):
    id: str
    name: str
    file_type: str
    file_size: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentCompareRequest(BaseModel):
    document_id_1: str
    document_id_2: str

class DocumentCompareResponse(BaseModel):
    document_1_name: str
    document_2_name: str
    matching_topics: List[str]
    differences: List[str]
    technologies: List[str]
    summary_comparison: str

class JobMatchRequest(BaseModel):
    resume_document_id: str
    job_description_text: Optional[str] = None
    job_document_id: Optional[str] = None

class JobMatchResponse(BaseModel):
    overall_score: float  # Percentage match 0-100%
    technical_skills_match: List[str]
    missing_skills: List[str]
    experience_match_summary: str
    recommendations: List[str]
