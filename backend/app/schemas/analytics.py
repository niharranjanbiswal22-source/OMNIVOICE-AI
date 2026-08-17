from pydantic import BaseModel
from typing import Dict, Any

class PerformanceMetricsOut(BaseModel):
    stt_latency_ms: float
    nlp_latency_ms: float
    embedding_latency_ms: float
    vector_search_latency_ms: float
    llm_latency_ms: float
    tts_latency_ms: float
    total_response_latency_ms: float
    retrieved_chunks_count: int
    total_documents: int
    total_conversations: int
