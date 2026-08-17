import logging
from typing import List, Dict, Any, Tuple
from app.services.embeddings.service import embedding_service
from app.services.rag.vector_store import VectorStoreService

logger = logging.getLogger("omnivoice.rag_engine")

class RAGPipeline:
    """
    Retrieval-Augmented Generation (RAG) Pipeline.
    Manages vector similarity retrieval, context scoring, and source citation construction.
    """

    def retrieve_context(self, query: str, user_id: str, top_k: int = 4) -> Tuple[str, List[Dict[str, Any]]]:
        """
        1. Embed question.
        2. Query user's FAISS vector store.
        3. Rank & construct context prompt block.
        4. Return context string and citation source metadata list.
        """
        vector_store = VectorStoreService(user_id=user_id)
        query_vec = embedding_service.generate_embedding(query)
        
        retrieved_chunks = vector_store.search(query_vec, top_k=top_k, threshold=0.15)
        
        if not retrieved_chunks:
            return "", []

        context_blocks = []
        sources = []

        for idx, chunk in enumerate(retrieved_chunks):
            doc_name = chunk.get("document_name", "Document")
            page_num = chunk.get("page_number", 1)
            content = chunk.get("text", chunk.get("content", ""))
            score = chunk.get("score", 0.0)

            context_blocks.append(f"[Source {idx+1}: {doc_name} (Page {page_num})]\n{content}")
            
            sources.append({
                "document_id": chunk.get("document_id", ""),
                "document_name": doc_name,
                "page_number": page_num,
                "chunk_id": chunk.get("chunk_id", f"chunk_{idx}"),
                "snippet": content[:180] + "..." if len(content) > 180 else content,
                "score": round(float(score), 4)
            })

        formatted_context = "\n\n".join(context_blocks)
        return formatted_context, sources

rag_pipeline = RAGPipeline()
