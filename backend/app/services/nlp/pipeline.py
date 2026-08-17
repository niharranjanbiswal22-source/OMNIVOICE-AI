import re
from typing import List, Dict, Any

class NLPPipeline:
    """
    Dedicated Natural Language Processing (NLP) Pipeline for OmniVoice AI.
    Handles text normalization, sentence segmentation, keyword extraction,
    semantic intent classification, and query rewriting.
    """

    INTENTS = [
        "GENERAL_QUESTION",
        "DOCUMENT_QUESTION",
        "SUMMARIZATION",
        "EXPLANATION",
        "COMPARISON",
        "TECHNICAL_QUESTION",
        "FOLLOW_UP",
        "VOICE_COMMAND"
    ]

    def normalize_text(self, text: str) -> str:
        """Normalizes casing, whitespace, and strips special noise characters."""
        if not text:
            return ""
        text = text.strip().lower()
        text = re.sub(r'\s+', ' ', text)
        return text

    def sentence_segmentation(self, text: str) -> List[str]:
        """Splits paragraph into sentences using regex boundary detection."""
        if not text:
            return []
        sentences = re.split(r'(?<=[.!?])\s+', text)
        return [s.strip() for s in sentences if s.strip()]

    def tokenize(self, text: str) -> List[str]:
        """Simple word tokenization removing punctuation."""
        clean = re.sub(r'[^\w\s]', '', text)
        return [word for word in clean.split() if word]

    def extract_keywords(self, text: str, top_n: int = 5) -> List[str]:
        """Extracts key informative domain keywords filtering stop words."""
        stopwords = {
            "a", "an", "the", "is", "are", "was", "were", "what", "which", "who", "whom",
            "this", "that", "these", "those", "am", "is", "are", "be", "been", "being",
            "have", "has", "had", "do", "does", "did", "but", "at", "by", "with", "from",
            "here", "there", "when", "where", "why", "how", "all", "any", "both", "each",
            "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only",
            "own", "same", "so", "than", "too", "very", "can", "will", "just", "should",
            "now", "tell", "me", "explain", "please", "my", "your"
        }
        tokens = self.tokenize(self.normalize_text(text))
        filtered = [t for t in tokens if t not in stopwords and len(t) > 2]
        
        # Count frequencies
        freq: Dict[str, int] = {}
        for token in filtered:
            freq[token] = freq.get(token, 0) + 1
            
        sorted_kw = sorted(freq.items(), key=lambda item: item[1], reverse=True)
        return [kw[0] for kw in sorted_kw[:top_n]]

    def classify_intent(self, query: str, conversation_history_len: int = 0) -> str:
        """
        Semantic & Rule-augmented Intent Classifier for user prompts.
        """
        norm = self.normalize_text(query)
        
        # 1. Voice commands
        if any(cmd in norm for cmd in ["upload document", "start new chat", "clear chat", "read again", "stop speaking", "new conversation"]):
            return "VOICE_COMMAND"

        # 2. Summarization
        if any(w in norm for w in ["summarize", "summary", "overview", "tl;dr", "brief", "main points"]):
            return "SUMMARIZATION"

        # 3. Comparison
        if any(w in norm for w in ["compare", "vs", "versus", "difference between", "differ", "comparison", "match score"]):
            return "COMPARISON"

        # 4. Document Questions
        if any(w in norm for w in ["in document", "pdf", "docx", "file", "uploaded", "my resume", "report", "my skills", "in my project"]):
            return "DOCUMENT_QUESTION"

        # 5. Technical Questions
        if any(w in norm for w in ["code", "spring boot", "react", "fastapi", "python", "sql", "api", "framework", "architecture", "database", "docker", "rag", "llm"]):
            return "TECHNICAL_QUESTION"

        # 6. Explanation
        if any(w in norm for w in ["explain", "how does", "why is", "elaborate", "describe"]):
            return "EXPLANATION"

        # 7. Follow-up
        if conversation_history_len > 0 and any(w in norm for w in ["its", "it", "his", "her", "that", "this", "above", "advantages", "disadvantages", "why"]):
            return "FOLLOW_UP"

        # Default fallback
        return "GENERAL_QUESTION"

    def rewrite_query(self, query: str, context_history: List[str] = None) -> str:
        """
        Rewrites conversational follow-up questions to be self-contained for RAG lookup.
        """
        if not context_history or len(context_history) == 0:
            return query
            
        # Example pronoun resolution logic
        last_subject = context_history[-1]
        norm = query.lower()
        if "its" in norm or "it" in norm:
            # Append context keyword if query is ambiguous
            keywords = self.extract_keywords(last_subject, top_n=2)
            if keywords:
                return f"{query} (Context regarding: {' '.join(keywords)})"
                
        return query

nlp_pipeline = NLPPipeline()
