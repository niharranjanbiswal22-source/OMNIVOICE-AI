# OmniVoice AI – API Reference

## Authentication Endpoints
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Authenticate and retrieve JWT token
- `GET /api/auth/me` - Get current user profile

## Document Intelligence
- `POST /api/documents/upload` - Upload PDF, DOCX, TXT, or MD for vector indexing
- `GET /api/documents` - List uploaded documents
- `DELETE /api/documents/{id}` - Delete document & purge vectors
- `POST /api/documents/compare` - Compare two documents
- `POST /api/documents/job-match` - Analyze resume against job description

## Conversational Chat & Voice
- `POST /api/chat` - Send text query with intent classification & RAG
- `GET /api/conversations` - List user threads
- `GET /api/conversations/{id}` - Retrieve message history
- `DELETE /api/conversations/{id}` - Delete thread

## Speech & Analytics
- `POST /api/transcribe` - Transcribe audio file to text
- `GET /api/tts/stream` - Stream synthesized voice WAV bytes
- `GET /api/analytics/metrics` - Fetch real-time pipeline latency metrics

## WebSocket
- `ws://localhost:8000/ws/voice` - Real-time full-duplex voice pipeline streaming
