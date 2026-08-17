import os
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "OmniVoice AI"
    API_V1_STR: str = "/api"
    
    # Environment
    ENV: str = os.getenv("ENV", "development")
    DEBUG: bool = True
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./omnivoice.db"  # Fallback to local SQLite if PG unavailable during quick runs
    )
    
    # Authentication & JWT
    JWT_SECRET: str = os.getenv("JWT_SECRET", "super-secret-key-omnivoice-ai-2026-production-secure")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Audio & Speech Processing
    WHISPER_MODEL: str = os.getenv("WHISPER_MODEL", "base")
    WHISPER_DEVICE: str = os.getenv("WHISPER_DEVICE", "cpu")
    AUDIO_SAMPLE_RATE: int = 16000
    MAX_AUDIO_SIZE_MB: int = 25
    
    # NLP & Embeddings
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
    EMBEDDING_DIMENSION: int = 384
    
    # Vector DB (FAISS)
    VECTOR_STORE_DIR: str = os.getenv("VECTOR_STORE_DIR", "./faiss_indexes")
    
    # LLM (Ollama)
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")
    LLM_TEMPERATURE: float = 0.3
    
    # TTS (Text-to-Speech)
    TTS_PROVIDER: str = os.getenv("TTS_PROVIDER", "kokoro")
    TTS_VOICE: str = os.getenv("TTS_VOICE", "af_bella")
    TTS_SPEED: float = 1.0
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ]

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
