"""Multi-format CV/Resume parser supporting PDF, DOCX, TXT, and Markdown."""

import io
import os
import re
import zipfile
import xml.etree.ElementTree as ET
from typing import Dict, List

from core.config import ALLOWED_UPLOAD_EXTENSIONS, MAX_UPLOAD_BYTES

SECTION_HEADERS = {
    "education": ("education", "academic", "academics", "qualifications", "degree"),
    "experience": ("experience", "work experience", "employment", "internships", "work history"),
    "projects": ("projects", "key projects", "selected projects", "research", "publications"),
    "skills": ("skills", "technical skills", "tech stack", "technologies", "tools"),
    "achievements": ("achievements", "honors", "awards", "distinctions", "leadership", "extracurricular"),
}


class ResumeValidationError(ValueError):
    """Raised when an uploaded CV fails extension, size, or format checks."""


def _extract_docx_text(file_bytes: bytes) -> str:
    try:
        with zipfile.ZipFile(io.BytesIO(file_bytes)) as zf:
            if "word/document.xml" not in zf.namelist():
                raise ResumeValidationError("Invalid DOCX file: missing document body.")
            xml_content = zf.read("word/document.xml")
        root = ET.fromstring(xml_content)
    except ResumeValidationError:
        raise
    except Exception as exc:
        raise ResumeValidationError("Could not read DOCX file. Please check the file is not corrupted.") from exc

    paragraphs: List[str] = []
    for para in root.iter():
        if para.tag.endswith("}p"):
            texts = [node.text for node in para.iter() if node.tag.endswith("}t") and node.text]
            if texts:
                paragraphs.append("".join(texts))
    return "\n".join(paragraphs)


def parse_resume_bytes(file_bytes: bytes, filename: str = "resume.txt") -> str:
    if not file_bytes or not file_bytes.strip():
        raise ResumeValidationError("Uploaded file is empty.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise ResumeValidationError("Uploaded file exceeds the 5 MB limit.")

    _, ext = os.path.splitext((filename or "resume.txt").lower())
    if ext not in ALLOWED_UPLOAD_EXTENSIONS:
        raise ResumeValidationError(
            f"Unsupported file type '{ext or 'unknown'}'. Upload PDF, DOCX, TXT, or Markdown."
        )

    if ext == ".pdf":
        if not file_bytes.lstrip().startswith(b"%PDF"):
            raise ResumeValidationError("Invalid PDF header. Please upload a valid PDF file.")
        try:
            import pypdf

            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            pages = [p.extract_text() or "" for p in reader.pages]
            text = "\n".join(pages).strip()
            if not text:
                raise ResumeValidationError("PDF contains no extractable text (it may be a scanned image).")
            return text
        except ResumeValidationError:
            raise
        except Exception as exc:
            raise ResumeValidationError("Could not parse PDF file. Try saving as TXT or a clean PDF.") from exc

    if ext == ".docx":
        if not file_bytes.startswith(b"PK"):
            raise ResumeValidationError("Invalid DOCX archive header.")
        text = _extract_docx_text(file_bytes).strip()
        if not text:
            raise ResumeValidationError("DOCX file contains no extractable text.")
        return text

    # TXT / MD
    if b"\x00" in file_bytes[:1024]:
        raise ResumeValidationError("File appears to be binary rather than plain text.")
    raw = file_bytes.decode("utf-8", errors="ignore")
    clean_lines = [
        line.strip()
        for line in re.sub(r"[^\x20-\x7E\n\r\t]", " ", raw).splitlines()
        if len(line.strip()) > 1
    ]
    text = "\n".join(clean_lines).strip()
    if not text:
        raise ResumeValidationError("Uploaded text document contains no readable content.")
    return text


def segment_sections(raw_text: str) -> Dict[str, List[str]]:
    sections: Dict[str, List[str]] = {
        "header": [],
        "education": [],
        "experience": [],
        "projects": [],
        "skills": [],
        "achievements": [],
    }
    current = "header"
    for raw_line in (raw_text or "").splitlines():
        line = raw_line.strip()
        if not line:
            continue
        normalized = re.sub(r"[^a-z\s]", "", line.lower()).strip()
        matched_section = None
        if len(line) <= 42:
            for sec_name, aliases in SECTION_HEADERS.items():
                if normalized in aliases or any(
                    normalized.startswith(a) and len(normalized) < len(a) + 8 for a in aliases
                ):
                    matched_section = sec_name
                    break
        if matched_section:
            current = matched_section
            continue
        sections[current].append(line)
    return sections
