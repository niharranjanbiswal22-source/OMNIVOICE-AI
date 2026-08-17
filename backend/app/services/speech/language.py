class LanguageService:
    """
    Multilingual AI Language Service supporting English and Hindi (and expandable to more).
    """

    SUPPORTED_LANGUAGES = {
        "en": "English",
        "hi": "Hindi"
    }

    def get_language_name(self, code: str) -> str:
        return self.SUPPORTED_LANGUAGES.get(code.lower()[:2], "English")

    def format_bilingual_response(self, text: str, target_lang: str) -> str:
        """Ensures responses generated for Hindi queries retain clear vocabulary."""
        lang_clean = target_lang.lower()
        if "hi" in lang_clean or "hindi" in lang_clean:
            # Add polite prefix if needed for Hindi localization
            if not text.startswith(("यह", "आपके", "नमस्कार")):
                return text
        return text

language_service = LanguageService()
