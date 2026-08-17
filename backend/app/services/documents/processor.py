import io
import os
import re
import logging
from typing import List, Dict, Any

logger = logging.getLogger("omnivoice.documents")

class DocumentProcessor:
    """
    Document Extractor & Chunking Engine supporting PDF, DOCX, TXT, and Markdown files.
    Generates text chunks with attached pagination and metadata index.
    """

    def extract_text_from_pdf(self, file_bytes: bytes) -> List[Dict[str, Any]]:
        """Extracts text per page using PyMuPDF (fitz)."""
        pages = []
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            for i, page in enumerate(doc):
                text = page.get_text("text")
                if text.strip():
                    pages.append({"page_number": i + 1, "text": text.strip()})
        except Exception as e:
            logger.error(f"PyMuPDF PDF extraction failed: {e}")
            # Fallback simple text decode
            try:
                text = file_bytes.decode('utf-8', errors='ignore')
                pages.append({"page_number": 1, "text": text})
            except Exception:
                pass
        return pages

    def extract_text_from_docx(self, file_bytes: bytes) -> List[Dict[str, Any]]:
        """Extracts text from DOCX using python-docx."""
        pages = []
        try:
            import docx
            doc = docx.Document(io.BytesIO(file_bytes))
            full_text = "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
            pages.append({"page_number": 1, "text": full_text})
        except Exception as e:
            logger.error(f"python-docx extraction failed: {e}")
            text = file_bytes.decode('utf-8', errors='ignore')
            pages.append({"page_number": 1, "text": text})
        return pages

    def extract_text_from_txt_or_md(self, file_bytes: bytes) -> List[Dict[str, Any]]:
        """Extracts text from UTF-8 raw text or markdown."""
        text = file_bytes.decode('utf-8', errors='ignore')
        return [{"page_number": 1, "text": text.strip()}]

    def extract_document(self, file_bytes: bytes, filename: str) -> List[Dict[str, Any]]:
        ext = os.path.splitext(filename)[1].lower()
        if ext == ".pdf":
            return self.extract_text_from_pdf(file_bytes)
        elif ext in [".docx", ".doc"]:
            return self.extract_text_from_docx(file_bytes)
        else:
            return self.extract_text_from_txt_or_md(file_bytes)

    def chunk_text(
        self, 
        pages: List[Dict[str, Any]], 
        document_id: str, 
        document_name: str,
        chunk_size: int = 500, 
        overlap: int = 80
    ) -> List[Dict[str, Any]]:
        """
        Splits extracted pages into overlapping text chunks with strict metadata tags.
        """
        chunks = []
        global_chunk_idx = 0

        for page_data in pages:
            page_num = page_data["page_number"]
            text = page_data["text"]
            
            # Sentence-aware chunking
            words = text.split()
            if not words:
                continue

            i = 0
            while i < len(words):
                chunk_words = words[i : i + chunk_size]
                chunk_text = " ".join(chunk_words)
                
                if len(chunk_text.strip()) > 20:
                    chunks.append({
                        "document_id": document_id,
                        "document_name": document_name,
                        "chunk_id": f"{document_id}_chunk_{global_chunk_idx}",
                        "chunk_index": global_chunk_idx,
                        "page_number": page_num,
                        "text": chunk_text,
                        "content": chunk_text
                    })
                    global_chunk_idx += 1
                
                i += (chunk_size - overlap)

        return chunks

doc_processor = DocumentProcessor()
