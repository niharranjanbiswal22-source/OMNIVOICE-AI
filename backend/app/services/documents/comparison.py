from typing import Dict, Any
from app.services.embeddings.service import embedding_service
from app.services.nlp.pipeline import nlp_pipeline

class DocumentComparisonEngine:
    """
    Document Comparator analyzing two uploaded documents.
    Extracts matching topics, differences, shared technologies, and comparative summaries.
    """

    def compare_documents(self, doc1_name: str, doc1_text: str, doc2_name: str, doc2_text: str) -> Dict[str, Any]:
        kw1 = set(nlp_pipeline.extract_keywords(doc1_text, top_n=10))
        kw2 = set(nlp_pipeline.extract_keywords(doc2_text, top_n=10))

        common_topics = list(kw1.intersection(kw2))
        unique_doc1 = list(kw1.difference(kw2))
        unique_doc2 = list(kw2.difference(kw1))

        emb1 = embedding_service.generate_embedding(doc1_text[:2000])
        emb2 = embedding_service.generate_embedding(doc2_text[:2000])
        sim = embedding_service.calculate_similarity(emb1, emb2)

        differences = []
        if unique_doc1:
            differences.append(f"{doc1_name} emphasizes: {', '.join(unique_doc1[:4])}")
        if unique_doc2:
            differences.append(f"{doc2_name} emphasizes: {', '.join(unique_doc2[:4])}")

        summary = (
            f"The documents '{doc1_name}' and '{doc2_name}' share a {round(sim*100, 1)}% semantic similarity. "
            f"Both cover shared themes around {', '.join(common_topics[:3]) if common_topics else 'core project domains'}."
        )

        return {
            "document_1_name": doc1_name,
            "document_2_name": doc2_name,
            "matching_topics": common_topics if common_topics else ["General Topics"],
            "differences": differences if differences else ["No major divergence found."],
            "technologies": list(kw1.union(kw2))[:8],
            "summary_comparison": summary
        }

doc_comparison_engine = DocumentComparisonEngine()
