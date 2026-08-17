# OmniVoice AI – Intelligent Multimodal Voice & Document Assistant

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688.svg?logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2-61DAFB.svg?logo=react)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1.svg?logo=postgresql)](https://www.postgresql.org)
[![FAISS](https://img.shields.io/badge/FAISS-1.8.0-blue.svg)](https://github.com/facebookresearch/faiss)
[![Whisper](https://img.shields.io/badge/Whisper-STT-orange.svg)](https://github.com/openai/whisper)

**OmniVoice AI** is an enterprise-grade, multimodal, voice-first assistant and document intelligence platform. It seamlessly combines real-time Speech-to-Text (STT), Voice Activity Detection (Silero VAD), Audio Signal Processing, Natural Language Processing (NLP), Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), FAISS Vector Database, and Text-to-Speech (TTS).

---

## 🏗️ Architecture

```mermaid
graph TD
    A[React 18 + Vite Frontend UI] -->|WebSocket / REST API| B[FastAPI Backend Engine]
    B --> C[Speech Layer: Faster-Whisper + Silero VAD]
    B --> D[Audio Layer: Librosa + SoundFile]
    B --> E[NLP Layer: Intent Classifier + Keyword Extractor]
    B --> F[RAG Layer: FAISS Vector DB + SentenceTransformers]
    B --> G[Document Engine: PyMuPDF + python-docx]
    B --> H[LLM Layer: Ollama Qwen2.5 / Llama]
    B --> I[TTS Layer: Kokoro Engine]
    B --> J[PostgreSQL Relational DB]
```

---

## ✨ Features

- 🎙️ **Voice-First AI Interaction**: Speak naturally through the web microphone with automated Silero VAD speech activity detection.
- ⚡ **Real-Time WebSocket Streaming**: Full-duplex WebSocket events (`voice_started`, `transcription_complete`, `llm_token`, `tts_chunk`).
- 📄 **Document Intelligence & RAG**: Upload PDF, DOCX, TXT, or Markdown documents. Uses FAISS and SentenceTransformers for semantic retrieval with verified source citations.
- 💼 **AI Job Match & Skill Gap Analyzer**: Calculate match scores, missing technical skill gaps, and resume recommendations.
- 📑 **Multi-Document Comparison**: Compare shared themes, differences, and technology stacks across files.
- 🌐 **Multilingual AI**: Automatic English and Hindi language detection and transcription.
- 📊 **Performance Monitor Dashboard**: Track sub-second end-to-end latency across STT, NLP, Embedding, Vector Search, LLM, and TTS inference.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Query, Web Audio API, WebSockets.
- **Backend**: Python 3.10, FastAPI, Pydantic v2, SQLAlchemy, Uvicorn, Pytest.
- **AI & Audio Models**: Faster-Whisper, Silero VAD, Librosa, SoundFile, SentenceTransformers (`all-MiniLM-L6-v2`), FAISS, Ollama (`qwen2.5:7b`), Kokoro TTS.
- **Database & DevOps**: PostgreSQL, Docker, Docker Compose.

---

## 🚀 Quick Start (Local Setup)

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.ai) installed locally

### 2. Download AI LLM Model
```bash
# Pull local Ollama LLM model
ollama pull qwen2.5:7b
```

### 3. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000` with Swagger docs at `http://localhost:8000/docs`.

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will be running at `http://localhost:5173`.

---

## 🐳 Docker Deployment

To launch the full system including PostgreSQL, Ollama, Backend, and Frontend:

```bash
docker compose up --build
```

---

## 🧪 Running Tests

Run the Pytest suite for backend audio, NLP, vector store, and RAG services:

```bash
cd backend
pytest tests/ -v
```

---

## 📜 License
MIT License. Free for development and production use.
