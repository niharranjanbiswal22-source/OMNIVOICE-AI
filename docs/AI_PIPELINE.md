# OmniVoice AI – AI Pipeline Technical Deep Dive

## 1. Voice Processing & STT Pipeline
```
Microphone Audio -> Silero VAD -> AudioProcessor (16kHz Mono) -> Faster-Whisper -> Text + Language Code
```
- **Silero VAD**: Detects active speech vs background silence thresholds.
- **AudioProcessor**: Handles stereo to mono conversion, RMS volume normalization, and silence trimming using Librosa and SoundFile.
- **Faster-Whisper**: Performs auto language identification (English/Hindi) and beam search transcription.

## 2. NLP Pipeline
- **Normalizer**: Lowercases text, cleans punctuation and noise.
- **Sentence Segmenter**: Splits raw paragraphs into discrete analytical sentences.
- **Keyword Extractor**: Filters stop words and calculates domain term frequency.
- **Semantic Intent Classifier**: Categorizes queries into 8 distinct intents:
  1. `GENERAL_QUESTION`
  2. `DOCUMENT_QUESTION`
  3. `SUMMARIZATION`
  4. `EXPLANATION`
  5. `COMPARISON`
  6. `TECHNICAL_QUESTION`
  7. `FOLLOW_UP`
  8. `VOICE_COMMAND`

## 3. RAG Vector Search Pipeline
```
Document Upload -> PyMuPDF / python-docx -> Overlapping Chunking -> SentenceTransformers -> FAISS Index -> Similarity Retrieval -> Grounded LLM Prompt
```
- **Embeddings**: Uses `all-MiniLM-L6-v2` generating 384-dimensional dense vectors.
- **FAISS Vector Database**: Performs inner-product k-NN vector search with per-user data isolation.
- **Citation Engine**: Returns page numbers, chunk IDs, similarity scores, and text excerpts.

## 4. LLM & Prompt Guard
- Local Ollama interface (`qwen2.5:7b` / `llama3.2:3b`).
- Prompt guard enforces grounded RAG responses, anti-hallucination rules, and prompt injection rejection.

## 5. TTS Pipeline
- Converts generated response text into 16kHz WAV audio using Kokoro TTS interface.
