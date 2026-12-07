"""Taxonomy-aware text normalizer and n-gram tokenizer."""

from functools import lru_cache
import json
import re
from typing import Any, Dict, List

from core.config import DEFAULT_TAXONOMY_JSON

STOPWORDS = {
    "the", "and", "for", "with", "from", "that", "this", "into", "over",
    "across", "using", "built", "after", "under", "their", "your", "have",
    "has", "been", "are", "was", "were", "who", "what", "when", "where",
}


@lru_cache(maxsize=1)
def load_taxonomy() -> Dict[str, Any]:
    with open(DEFAULT_TAXONOMY_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def tokenize_with_aliases(text: str, include_bigrams: bool = True) -> List[str]:
    aliases = load_taxonomy().get("skill_aliases", {})
    clean = re.sub(r"[^a-z0-9+#.\s-]", " ", (text or "").lower())
    base_tokens = [t for t in clean.split() if len(t) >= 2 and t not in STOPWORDS]

    expanded: List[str] = []
    for tok in base_tokens:
        expanded.append(tok)
        if tok in aliases:
            expanded.extend(aliases[tok].split())

    if include_bigrams and len(base_tokens) >= 2:
        for i in range(len(base_tokens) - 1):
            expanded.append(f"{base_tokens[i]}_{base_tokens[i + 1]}")

    return expanded
