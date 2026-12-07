"""Application configuration and security/assignment constants."""

from dataclasses import dataclass, field
import os
from pathlib import Path
from typing import Tuple

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
CORE_DIR = BACKEND_DIR / "core"

DEFAULT_DB_PATH = os.environ.get("PROOFMAP_DB_PATH", str(BACKEND_DIR / "proofmap.db"))
DEFAULT_SEED_JSON = str(DATA_DIR / "curated_indian_startups.json")
DEFAULT_TAXONOMY_JSON = str(DATA_DIR / "taxonomy.json")
DEFAULT_COST_MODEL_JSON = str(DATA_DIR / "email_cost_model.json")
OUTBOX_DIR = str(BACKEND_DIR / "outbox")

ALLOWED_UPLOAD_EXTENSIONS: Tuple[str, ...] = (".pdf", ".docx", ".txt", ".md")
MAX_UPLOAD_BYTES: int = 5 * 1024 * 1024  # 5 MB

CANONICAL_TRACKER_STATUSES: Tuple[str, ...] = (
    "Preview Saved",
    "Test Sent",
    "Follow-up Due",
    "Replied",
    "Archived",
)

CANONICAL_SEQUENCE_STAGES: Tuple[str, ...] = (
    "day0",
    "short",
    "day3",
    "day7",
)


@dataclass(frozen=True)
class Settings:
    app_name: str = "ProofMap"
    version: str = "3.1.0"
    assignment_safe_mode: bool = True
    zero_api_key_mode: bool = True
    max_email_words: int = 155
    min_email_words: int = 25
    allowed_origins: Tuple[str, ...] = field(
        default_factory=lambda: tuple(
            o.strip()
            for o in os.environ.get(
                "PROOFMAP_ALLOWED_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
            ).split(",")
            if o.strip()
        )
    )


settings = Settings()
