import io
import os
import soundfile as sf
import librosa
import numpy as np

class AudioProcessor:
    """
    Production Audio Processor using Librosa, NumPy, and SoundFile.
    Handles resampling, mono conversion, volume normalization, silence removal,
    and format conversion for the STT and VAD pipelines.
    """
    
    def __init__(self, target_sample_rate: int = 16000):
        self.target_sample_rate = target_sample_rate

    def load_audio_bytes(self, audio_bytes: bytes) -> tuple[np.ndarray, int]:
        """Loads audio byte buffer into numpy float array and sample rate."""
        buffer = io.BytesIO(audio_bytes)
        try:
            audio_data, sr = sf.read(buffer, dtype='float32')
        except Exception:
            # Fallback to librosa decoding if sf fails on generic formats
            buffer.seek(0)
            audio_data, sr = librosa.load(buffer, sr=None, mono=False)
            
        return audio_data, sr

    def to_mono(self, audio_data: np.ndarray) -> np.ndarray:
        """Converts multi-channel audio to single-channel mono."""
        if audio_data.ndim > 1:
            return np.mean(audio_data, axis=1 if audio_data.shape[1] < audio_data.shape[0] else 0)
        return audio_data

    def resample(self, audio_data: np.ndarray, orig_sr: int) -> np.ndarray:
        """Resamples audio array to target_sample_rate (default 16kHz)."""
        if orig_sr != self.target_sample_rate:
            audio_data = librosa.resample(y=audio_data, orig_sr=orig_sr, target_sr=self.target_sample_rate)
        return audio_data

    def normalize_volume(self, audio_data: np.ndarray, target_db: float = -20.0) -> np.ndarray:
        """Normalizes audio RMS volume to target peak/dB level."""
        rms = np.sqrt(np.mean(audio_data ** 2) + 1e-9)
        if rms > 0:
            scalar = 10 ** (target_db / 20) / (rms + 1e-9)
            return np.clip(audio_data * scalar, -1.0, 1.0)
        return audio_data

    def trim_silence(self, audio_data: np.ndarray, top_db: float = 30.0) -> np.ndarray:
        """Trims leading and trailing silence using librosa effects."""
        trimmed, _ = librosa.effects.trim(audio_data, top_db=top_db)
        return trimmed

    def process_raw_audio(self, audio_bytes: bytes) -> tuple[np.ndarray, float]:
        """
        Complete processing pipeline: Load -> Mono -> Resample -> Normalize -> Trim.
        Returns processed numpy array and audio duration in seconds.
        """
        audio_data, sr = self.load_audio_bytes(audio_bytes)
        audio_data = self.to_mono(audio_data)
        audio_data = self.resample(audio_data, sr)
        audio_data = self.normalize_volume(audio_data)
        audio_data = self.trim_silence(audio_data)
        
        duration = len(audio_data) / float(self.target_sample_rate)
        return audio_data, duration

    def save_wav_bytes(self, audio_data: np.ndarray) -> bytes:
        """Encodes numpy audio array into WAV binary bytes."""
        buffer = io.BytesIO()
        sf.write(buffer, audio_data, self.target_sample_rate, format='WAV', subtype='PCM_16')
        return buffer.getvalue()
