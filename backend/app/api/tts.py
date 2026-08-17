from fastapi import APIRouter, Response, Query
from app.services.tts.service import tts_service

router = APIRouter(prefix="/tts", tags=["Text to Speech"])

@router.get("/stream")
def tts_stream(
    text: str = Query(..., description="Text content to speak"),
    voice: str = Query("af_bella", description="Voice profile name"),
    speed: float = Query(1.0, description="Speech rate multiplier")
):
    wav_bytes = tts_service.text_to_speech(text, voice=voice, speed=speed)
    return Response(content=wav_bytes, media_type="audio/wav")
