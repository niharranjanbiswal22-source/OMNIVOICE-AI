from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.api.deps import get_current_user
from app.models.user import User
from app.services.audio.processor import AudioProcessor
from app.services.speech.stt import stt_service
from app.services.speech.language import language_service

router = APIRouter(prefix="/transcribe", tags=["Speech Processing"])
audio_processor = AudioProcessor()

@router.post("")
async def transcribe_audio_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    bytes_data = await file.read()
    if not bytes_data:
        raise HTTPException(status_code=400, detail="Empty audio file")

    audio_array, duration = audio_processor.process_raw_audio(bytes_data)
    transcription_res = stt_service.transcribe(audio_array)

    lang_name = language_service.get_language_name(transcription_res.get("language", "en"))

    return {
        "text": transcription_res.get("text", ""),
        "language_code": transcription_res.get("language", "en"),
        "language_name": lang_name,
        "confidence": transcription_res.get("confidence", 0.0),
        "duration_seconds": round(duration, 2)
    }
