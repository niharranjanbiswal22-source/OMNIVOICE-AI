import json
import base64
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.services.audio.processor import AudioProcessor
from app.services.speech.stt import stt_service
from app.services.speech.language import language_service
from app.services.nlp.pipeline import nlp_pipeline
from app.services.rag.engine import rag_pipeline
from app.services.llm.provider import llm_provider
from app.services.llm.prompts import PromptRegistry
from app.services.tts.service import tts_service

logger = logging.getLogger("omnivoice.websocket")
router = APIRouter()
audio_processor = AudioProcessor()

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_event(self, websocket: WebSocket, event_type: str, data: dict):
        payload = {"event": event_type, "data": data}
        await websocket.send_text(json.dumps(payload))

manager = ConnectionManager()

@router.websocket("/ws/voice")
async def voice_websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    user_id = "default_ws_user" # Can decode token query params in production
    
    try:
        while True:
            raw_data = await websocket.receive_text()
            message = json.loads(raw_data)
            event_name = message.get("event")
            
            if event_name == "start_voice":
                await manager.send_event(websocket, "voice_started", {"status": "listening"})
                
            elif event_name == "stop_voice":
                await manager.send_event(websocket, "voice_stopped", {"status": "processing"})
                
            elif event_name == "audio_data":
                b64_audio = message.get("audio_b64", "")
                if not b64_audio:
                    continue
                    
                audio_bytes = base64.b64decode(b64_audio)
                await manager.send_event(websocket, "audio_received", {"byte_count": len(audio_bytes)})

                # STT Phase
                await manager.send_event(websocket, "transcription_started", {})
                audio_array, duration = audio_processor.process_raw_audio(audio_bytes)
                stt_res = stt_service.transcribe(audio_array)
                transcript = stt_res.get("text", "")
                detected_lang = language_service.get_language_name(stt_res.get("language", "en"))
                
                await manager.send_event(websocket, "transcription_complete", {
                    "transcript": transcript,
                    "language": detected_lang,
                    "confidence": stt_res.get("confidence", 0.95)
                })

                if not transcript.strip():
                    await manager.send_event(websocket, "error", {"message": "No speech detected in audio clip"})
                    continue

                # NLP Phase
                await manager.send_event(websocket, "nlp_processing", {"status": "analyzing_intent"})
                intent = nlp_pipeline.classify_intent(transcript)

                # Retrieval Phase
                await manager.send_event(websocket, "retrieval_started", {"intent": intent})
                context_str, sources = rag_pipeline.retrieve_context(transcript, user_id=user_id)
                await manager.send_event(websocket, "retrieval_complete", {
                    "chunks_count": len(sources),
                    "sources": sources
                })

                # LLM Streaming Phase
                await manager.send_event(websocket, "llm_started", {})
                if context_str:
                    prompt = PromptRegistry.build_rag_prompt(transcript, context_str)
                else:
                    prompt = PromptRegistry.build_chat_prompt(transcript)

                full_response = ""
                async for token in llm_provider.stream(prompt):
                    full_response += token
                    await manager.send_event(websocket, "llm_token", {"token": token})

                await manager.send_event(websocket, "llm_complete", {"full_text": full_response})

                # TTS Phase
                await manager.send_event(websocket, "tts_started", {})
                wav_bytes = tts_service.text_to_speech(full_response)
                b64_wav = base64.b64encode(wav_bytes).decode('utf-8')
                await manager.send_event(websocket, "tts_chunk", {"audio_b64": b64_wav})
                await manager.send_event(websocket, "tts_complete", {})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await manager.send_event(websocket, "error", {"message": str(e)})
        except Exception:
            pass
        manager.disconnect(websocket)
