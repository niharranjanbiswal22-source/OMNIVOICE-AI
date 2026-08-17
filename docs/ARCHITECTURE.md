# OmniVoice AI – Architecture Specification

## Overview
OmniVoice AI is built using a decoupled modular architecture separating real-time audio streams, document intelligence RAG pipelines, and conversational AI generation.

```
                ┌────────────────────────────────────────┐
                │     React + TypeScript Web UI          │
                │ (Voice Recorder, Audio Player, RAG UI) │
                └───────────────────┬────────────────────┘
                                    │
                         WebSocket / REST (FastAPI)
                                    │
                ┌───────────────────▼────────────────────┐
                │          FastAPI App Engine            │
                │      Auth / Middleware / Pipelines     │
                └─────────┬──────────────────┬───────────┘
                          │                  │
       ┌──────────────────┴──────────┐   ┌───┴────────────────────────┐
       │   Voice & Audio Pipeline    │   │ Document Intelligence & RAG│
       ├─────────────────────────────┤   ├────────────────────────────┤
       │ • Silero VAD                │   │ • PyMuPDF / python-docx    │
       │ • AudioProcessor (Librosa)  │   │ • Chunking Engine          │
       │ • Faster-Whisper (STT)      │   │ • SentenceTransformers     │
       │ • Kokoro TTS Service        │   │ • FAISS Vector Store       │
       └──────────────┬──────────────┘   └─────────────┬──────────────┘
                      │                                │
                      └────────────────┬───────────────┘
                                       │
                         ┌─────────────▼─────────────┐
                         │   NLP Intent & LLM Engine │
                         ├───────────────────────────┤
                         │ • Sentence Segmentation   │
                         │ • Keyword & Intent Class. │
                         │ • Ollama (Qwen2.5 / Llama)│
                         └─────────────┬─────────────┘
                                       │
                         ┌─────────────▼─────────────┐
                         │    PostgreSQL Database    │
                         │ (Users, Conversations,    │
                         │  Messages, Documents,     │
                         │  Chunks, Preferences)     │
                         └───────────────────────────┘
```

## Modular Layers
1. **Audio & Voice Layer**: Silero VAD + AudioProcessor (librosa/soundfile) + Faster-Whisper STT + Kokoro TTS.
2. **Document & RAG Layer**: PyMuPDF / python-docx + Chunking + SentenceTransformers embeddings + FAISS Vector Store.
3. **NLP & Prompt Layer**: Sentence Tokenization + Keyword Extraction + Intent Classifier + Prompt Enforcement.
4. **LLM Engine**: Ollama Provider Interface supporting local Qwen2.5 / Llama3 models.
5. **Storage Layer**: PostgreSQL relational tables + isolated user vector indexes.
