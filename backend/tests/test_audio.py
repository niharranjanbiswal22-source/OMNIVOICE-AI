import numpy as np
from app.services.audio.processor import AudioProcessor
from app.services.speech.stt import stt_service
from app.services.speech.vad import vad_service

def test_audio_processing():
    processor = AudioProcessor(target_sample_rate=16000)
    # 1 second sine wave
    t = np.linspace(0, 1.0, 16000, False)
    sine = np.sin(2 * np.pi * 440 * t).astype(np.float32)
    
    wav_bytes = processor.save_wav_bytes(sine)
    assert len(wav_bytes) > 0
    
    processed_arr, duration = processor.process_raw_audio(wav_bytes)
    assert duration > 0.5
    assert processed_arr.ndim == 1

def test_vad_detection():
    # Noise/tone test
    t = np.linspace(0, 1.0, 16000, False)
    sine = (np.sin(2 * np.pi * 440 * t) * 0.5).astype(np.float32)
    res = vad_service.detect_speech_segments(sine)
    assert "is_speech" in res

def test_stt_transcription():
    sine = np.zeros(16000, dtype=np.float32)
    res = stt_service.transcribe(sine)
    assert "text" in res
    assert "language" in res
