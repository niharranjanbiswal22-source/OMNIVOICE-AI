import os
import pickle
import logging
import numpy as np
from typing import List, Dict, Any, Optional
from app.core.config import settings

logger = logging.getLogger("omnivoice.vectorstore")

class VectorStoreService:
    """
    FAISS-backed Vector Database service with per-user index isolation and metadata management.
    Supports index building, insertion, k-NN similarity search, and document removal.
    """

    def __init__(self, user_id: str = "default"):
        self.user_id = user_id
        self.dimension = settings.EMBEDDING_DIMENSION
        self.storage_dir = os.path.join(settings.VECTOR_STORE_DIR, user_id)
        os.makedirs(self.storage_dir, exist_ok=True)
        
        self.index_path = os.path.join(self.storage_dir, "faiss.index")
        self.meta_path = os.path.join(self.storage_dir, "metadata.pkl")
        
        self.index = None
        self.metadata_store: List[Dict[str, Any]] = []
        self._load_or_create_index()

    def _load_or_create_index(self):
        try:
            import faiss
            if os.path.exists(self.index_path) and os.path.exists(self.meta_path):
                self.index = faiss.read_index(self.index_path)
                with open(self.meta_path, "rb") as f:
                    self.metadata_store = pickle.load(f)
                logger.info(f"Loaded existing FAISS index for user '{self.user_id}' with {self.index.ntotal} vectors.")
            else:
                self.index = faiss.IndexFlatIP(self.dimension)  # Inner Product for normalized vectors
                self.metadata_store = []
        except Exception as e:
            logger.warning(f"FAISS initialization fallback ({e}). Using in-memory NumPy vector store.")
            self.index = None
            self.metadata_store = []

    def _save_index(self):
        if self.index is not None:
            try:
                import faiss
                faiss.write_index(self.index, self.index_path)
                with open(self.meta_path, "wb") as f:
                    pickle.dump(self.metadata_store, f)
            except Exception as e:
                logger.error(f"Failed to persist FAISS index: {e}")

    def add_documents(self, embeddings: List[List[float]], metadatas: List[Dict[str, Any]]):
        """Adds document vector embeddings and corresponding metadata chunks to FAISS index."""
        if not embeddings or len(embeddings) != len(metadatas):
            return

        vecs = np.array(embeddings, dtype=np.float32)
        
        if self.index is not None:
            import faiss
            faiss.normalize_L2(vecs)
            self.index.add(vecs)
            self.metadata_store.extend(metadatas)
            self._save_index()
        else:
            # Fallback memory store
            for vec, meta in zip(embeddings, metadatas):
                meta["_vector"] = vec
                self.metadata_store.append(meta)

    def search(self, query_embedding: List[float], top_k: int = 4, threshold: float = 0.25) -> List[Dict[str, Any]]:
        """
        Performs k-NN vector search against FAISS index.
        Returns relevant metadata dictionaries sorted by similarity score.
        """
        if not self.metadata_store:
            return []

        q_vec = np.array([query_embedding], dtype=np.float32)

        if self.index is not None and self.index.ntotal > 0:
            import faiss
            faiss.normalize_L2(q_vec)
            k = min(top_k, self.index.ntotal)
            distances, indices = self.index.search(q_vec, k)
            
            results = []
            for dist, idx in zip(distances[0], indices[0]):
                if idx < len(self.metadata_store) and idx >= 0:
                    score = float(dist)
                    if score >= threshold:
                        meta = dict(self.metadata_store[idx])
                        meta["score"] = score
                        results.append(meta)
            return results
        else:
            # Fallback inner-product similarity search
            results = []
            for meta in self.metadata_store:
                if "_vector" in meta:
                    vec = np.array(meta["_vector"], dtype=np.float32)
                    score = float(np.dot(q_vec[0], vec))
                    if score >= threshold:
                        m = {k: v for k, v in meta.items() if k != "_vector"}
                        m["score"] = score
                        results.append(m)
            results = sorted(results, key=lambda x: x["score"], reverse=True)
            return results[:top_k]

    def delete_document(self, document_id: str):
        """Removes vectors corresponding to document_id and rebuilds index."""
        self.metadata_store = [m for m in self.metadata_store if m.get("document_id") != document_id]
        self.rebuild_index()

    def rebuild_index(self):
        """Rebuilds the FAISS index from active metadata store."""
        try:
            import faiss
            new_index = faiss.IndexFlatIP(self.dimension)
            if self.metadata_store:
                vecs = []
                for m in self.metadata_store:
                    if "_vector" in m:
                        vecs.append(m["_vector"])
                if vecs:
                    arr = np.array(vecs, dtype=np.float32)
                    faiss.normalize_L2(arr)
                    new_index.add(arr)
            self.index = new_index
            self._save_index()
        except Exception as e:
            logger.error(f"Error rebuilding index: {e}")
