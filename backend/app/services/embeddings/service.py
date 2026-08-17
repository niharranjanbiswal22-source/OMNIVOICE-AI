import logging
import numpy as np
from typing import List
from app.core.config import settings

logger = logging.getLogger("omnivoice.embeddings")

class EmbeddingService:
    """
    Embedding Service using SentenceTransformers.
    Generates 384-dimensional vector embeddings for text chunks and queries.
    """

    def __init__(self, model_name: str = None):
        self.model_name = model_name or settings.EMBEDDING_MODEL
        self.model = None

    def _load_model(self):
        if self.model is None:
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading SentenceTransformer model '{self.model_name}'...")
                self.model = SentenceTransformer(self.model_name)
            except Exception as e:
                logger.warning(f"SentenceTransformers load failed ({e}). Activating deterministic embedding fallback.")
                self.model = "DETERMINISTIC_FALLBACK"

    def generate_embedding(self, text: str) -> List[float]:
        """Generates embedding float list for a single text string."""
        self._load_model()
        if self.model == "DETERMINISTIC_FALLBACK" or self.model is None:
            # Deterministic 384-dim normalized pseudo embedding based on character hash for fallback
            np.random.seed(abs(hash(text)) % (2**32 - 1))
            vec = np.random.randn(settings.EMBEDDING_DIMENSION).astype(np.float32)
            norm = np.linalg.norm(vec)
            return (vec / (norm + 1e-9)).tolist()

        try:
            vector = self.model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
            return vector.tolist()
        except Exception as e:
            logger.error(f"Failed to generate embedding: {e}")
            return [0.0] * settings.EMBEDDING_DIMENSION

    def generate_batch_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generates batch embedding float lists for a list of strings."""
        if not texts:
            return []
            
        self._load_model()
        if self.model == "DETERMINISTIC_FALLBACK" or self.model is None:
            return [self.generate_embedding(t) for t in texts]

        try:
            vectors = self.model.encode(texts, convert_to_numpy=True, normalize_embeddings=True, batch_size=32)
            return vectors.tolist()
        except Exception as e:
            logger.error(f"Failed batch embeddings generation: {e}")
            return [self.generate_embedding(t) for t in texts]

    def calculate_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculates cosine similarity between two vector embeddings."""
        v1 = np.array(vec1, dtype=np.float32)
        v2 = np.array(vec2, dtype=np.float32)
        dot_product = np.dot(v1, v2)
        norm_v1 = np.linalg.norm(v1)
        norm_v2 = np.linalg.norm(v2)
        if norm_v1 == 0 or norm_v2 == 0:
            return 0.0
        return float(dot_product / (norm_v1 * norm_v2))

embedding_service = EmbeddingService()
