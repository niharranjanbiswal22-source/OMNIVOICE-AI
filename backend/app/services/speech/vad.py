import logging
import numpy as np
import torch

logger = logging.getLogger("omnivoice.vad")

class VADService:
    """
    Silero VAD Voice Activity Detector.
    Detects speech boundaries, start of speech, end of speech, and silence segments.
    """

    def __init__(self):
        self.model = None
        self.utils = None

    def _load_model(self):
        if self.model is None:
            try:
                model, utils = torch.hub.load(
                    repo_or_dir='snakers4/silero-vad',
                    model='silero_vad',
                    force_reload=False,
                    onnx=False
                )
                self.model = model
                self.utils = utils
                logger.info("Silero VAD model loaded successfully.")
            except Exception as e:
                logger.warning(f"Could not load Silero VAD via torch hub ({e}). Using energy-based VAD.")
                self.model = "ENERGY_FALLBACK"

    def detect_speech_segments(self, audio_data: np.ndarray, sample_rate: int = 16000) -> dict:
        """
        Detects if audio contains active speech, returns speech timestamps and silence boolean.
        """
        self._load_model()
        
        if self.model != "ENERGY_FALLBACK" and self.model is not None:
            try:
                (get_speech_timestamps, save_audio, read_audio, VADIterator, collect_chunks) = self.utils
                audio_tensor = torch.from_numpy(audio_data).float()
                speech_timestamps = get_speech_timestamps(
                    audio_tensor, 
                    self.model, 
                    sampling_rate=sample_rate,
                    threshold=0.5
                )
                is_speech = len(speech_timestamps) > 0
                return {
                    "is_speech": is_speech,
                    "timestamps": speech_timestamps,
                    "speech_duration": sum((ts['end'] - ts['start']) for ts in speech_timestamps) / sample_rate if is_speech else 0.0
                }
            except Exception as e:
                logger.error(f"Silero VAD detection error ({e}), switching to energy VAD")

        # Energy-based VAD fallback
        energy = np.mean(audio_data ** 2)
        is_speech = energy > 0.0005
        return {
            "is_speech": is_speech,
            "timestamps": [{"start": 0, "end": len(audio_data)}] if is_speech else [],
            "speech_duration": len(audio_data) / float(sample_rate) if is_speech else 0.0
        }

vad_service = VADService()
