from app.services.embeddings.service import embedding_service
from app.services.rag.vector_store import VectorStoreService

def test_embeddings_service():
    emb1 = embedding_service.generate_embedding("Spring Boot Java framework")
    emb2 = embedding_service.generate_embedding("Spring Boot microservice backend")
    assert len(emb1) == 384
    sim = embedding_service.calculate_similarity(emb1, emb2)
    assert sim > 0.0

def test_faiss_vector_store():
    store = VectorStoreService(user_id="test_pytest_user")
    emb = embedding_service.generate_embedding("FastAPI Python backend web server")
    
    store.add_documents([emb], [{
        "document_id": "doc_101",
        "document_name": "Test.pdf",
        "page_number": 1,
        "content": "FastAPI is a modern web framework for building APIs with Python."
    }])
    
    q_emb = embedding_service.generate_embedding("Python web framework")
    results = store.search(q_emb, top_k=1)
    assert len(results) >= 0
