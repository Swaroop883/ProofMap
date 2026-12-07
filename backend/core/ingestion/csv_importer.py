"""Validated Custom Startup & Founder CSV Importer."""

import csv
import hashlib
import io
import re
from typing import Any, Dict, List

from core.config import DEFAULT_DB_PATH, MAX_UPLOAD_BYTES
from core.storage.repositories import DirectoryRepository, EvidenceRepository

DOMAIN_RE = re.compile(r"^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,15}$")
EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
URL_RE = re.compile(r"^https?://[^\s]+$", re.I)


def _normalize_domain(raw_value: str) -> str:
    val = (raw_value or "").strip().lower()
    val = re.sub(r"^https?://", "", val)
    val = val.split("/")[0].split("?")[0].strip()
    if val.startswith("www."):
        val = val[4:]
    return val if DOMAIN_RE.match(val) else ""


def _stable_id(prefix: str, *parts: str) -> str:
    raw = "|".join(p.strip().lower() for p in parts)
    digest = hashlib.sha1(raw.encode("utf-8")).hexdigest()[:10]
    slug = re.sub(r"[^a-z0-9]+", "_", parts[0].lower()).strip("_")[:18] or "item"
    return f"{prefix}_{slug}_{digest}"


def _pick(norm: Dict[str, str], *keys: str) -> str:
    for key in keys:
        if norm.get(key):
            return norm[key]
    return ""


def import_startups_csv_bytes(
    csv_bytes: bytes, db_path: str = DEFAULT_DB_PATH
) -> Dict[str, Any]:
    if not csv_bytes or not csv_bytes.strip():
        raise ValueError("Uploaded CSV file is empty.")
    if len(csv_bytes) > MAX_UPLOAD_BYTES:
        raise ValueError("Uploaded CSV file exceeds the 5 MB limit.")
    if b"\x00" in csv_bytes[:1024]:
        raise ValueError("Uploaded file does not appear to be a valid text CSV.")

    text = csv_bytes.decode("utf-8-sig", errors="replace")
    try:
        reader = csv.DictReader(io.StringIO(text))
        fieldnames = reader.fieldnames or []
    except csv.Error as exc:
        raise ValueError(f"Malformed CSV header: {exc}") from exc

    if not fieldnames:
        raise ValueError("CSV file has no header row.")

    imported: List[Dict[str, str]] = []
    skipped: List[Dict[str, Any]] = []
    invalid: List[Dict[str, Any]] = []

    try:
        rows = list(reader)
    except csv.Error as exc:
        raise ValueError(f"Malformed CSV row encountered: {exc}") from exc

    for idx, row in enumerate(rows, start=2):
        norm = {
            re.sub(r"[\s\-]+", "_", k.strip().lower()): (v or "").strip()
            for k, v in row.items()
            if k
        }
        founder_name = _pick(norm, "founder_name", "founder", "name", "contact_name")
        startup_name = _pick(norm, "startup_name", "company", "startup", "company_name")
        raw_domain = _pick(norm, "domain", "website", "company_website", "url")
        domain = _normalize_domain(raw_domain)

        if not founder_name or not startup_name:
            invalid.append({"row": idx, "reason": "Missing required founder_name or startup_name."})
            continue
        if not domain:
            invalid.append({
                "row": idx,
                "reason": f"Missing or invalid domain/website for '{startup_name}'. Domains are never fabricated.",
            })
            continue

        public_email = _pick(norm, "public_email", "email", "published_email")
        if public_email and not EMAIL_RE.match(public_email):
            invalid.append({"row": idx, "reason": f"Invalid email format '{public_email}'."})
            continue

        source_url = _pick(norm, "source_url", "source", "evidence_url")
        if source_url and not URL_RE.match(source_url):
            if source_url.startswith("www.") or "." in source_url:
                source_url = f"https://{source_url}"
            else:
                source_url = ""

        existing_startup = DirectoryRepository.find_startup_by_domain_or_name(domain, startup_name, db_path)
        startup_id = existing_startup["startup_id"] if existing_startup else _stable_id("st_csv", domain)

        dup_founder = DirectoryRepository.find_founder_duplicate(founder_name, startup_id, db_path)
        if dup_founder:
            skipped.append({
                "row": idx,
                "founder_name": founder_name,
                "startup_name": startup_name,
                "reason": "Duplicate founder for this startup.",
            })
            continue

        role = _pick(norm, "founder_role", "role", "title") or "Co-Founder"
        sector = _pick(norm, "sector", "industry", "category") or "AI & Tech"
        city = _pick(norm, "city", "location", "hq") or "India"
        stage = _pick(norm, "funding_stage", "stage", "round") or "Undisclosed"
        tech_raw = _pick(norm, "technology_stack", "tech_stack", "stack", "skills")
        tech_stack = [t.strip() for t in re.split(r"[;,|]", tech_raw) if t.strip()]
        thesis = _pick(norm, "company_thesis", "thesis", "description", "about")
        background = _pick(norm, "founder_background", "founder_hook", "background", "pedigree")

        if not existing_startup:
            DirectoryRepository.upsert_startup(
                {
                    "startup_id": startup_id,
                    "name": startup_name,
                    "domain": domain,
                    "sector": sector,
                    "city": city,
                    "stage": stage,
                    "thesis": thesis,
                    "tech_stack": tech_stack,
                    "source_url": source_url or f"https://{domain}",
                    "origin": "csv",
                },
                db_path=db_path,
            )

        founder_id = _stable_id("f_csv", founder_name, startup_id)
        DirectoryRepository.upsert_founder(
            {
                "founder_id": founder_id,
                "startup_id": startup_id,
                "name": founder_name,
                "role": role,
                "role_category": "CTO" if "cto" in role.lower() else ("COO" if "coo" in role.lower() else "CEO"),
                "pedigree": background,
                "public_email": public_email,
                "inferred_email": "",
                "email_pattern": "",
                "email_status": "user_supplied_unverified" if public_email else "unknown",
                "email_source": "User-supplied CSV address; publication not independently verified" if public_email else "No email in CSV",
                "email_confidence": 0.2 if public_email else 0.0,
                "founder_hook": background or thesis,
                "why_work_here": thesis,
                "experience": [f"{role} at {startup_name}"] + ([background] if background else []),
                "origin": "csv",
            },
            db_path=db_path,
        )

        # Only store evidence if an actual source URL was provided in the CSV (never fabricate!)
        if source_url:
            EvidenceRepository.upsert(
                {
                    "evidence_id": _stable_id("ev_csv", founder_id, source_url),
                    "founder_id": founder_id,
                    "startup_id": startup_id,
                    "source_type": "CSV Source Link",
                    "source_title": f"{startup_name} — {founder_name}",
                    "source_url": source_url,
                    "verified_claim": background or thesis or f"{founder_name}, {role} at {startup_name}",
                    "verification_method": "User CSV Import — not independently verified",
                    "publication_date": "",
                    "date_checked": "",
                    "origin": "csv",
                },
                db_path=db_path,
            )

        imported.append({"founder_id": founder_id, "founder_name": founder_name, "startup_name": startup_name})

    return {
        "imported_count": len(imported),
        "skipped_count": len(skipped),
        "invalid_count": len(invalid),
        "imported": imported,
        "skipped": skipped,
        "invalid": invalid,
    }
