from app.services.nlp.pipeline import nlp_pipeline

def test_nlp_intent_classification():
    assert nlp_pipeline.classify_intent("Explain my Spring Boot project") in ["TECHNICAL_QUESTION", "EXPLANATION"]
    assert nlp_pipeline.classify_intent("Summarize this document") == "SUMMARIZATION"
    assert nlp_pipeline.classify_intent("Compare these two files") == "COMPARISON"
    assert nlp_pipeline.classify_intent("Start a new conversation") == "VOICE_COMMAND"

def test_nlp_keyword_extraction():
    keywords = nlp_pipeline.extract_keywords("Explain my Spring Boot project and tell me which technologies I used.")
    assert "spring" in keywords or "boot" in keywords or "technologies" in keywords

def test_sentence_segmentation():
    sentences = nlp_pipeline.sentence_segmentation("React is a UI framework. Spring Boot is Java based.")
    assert len(sentences) == 2
