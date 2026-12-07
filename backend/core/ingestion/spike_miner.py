"""Proof-of-Work Spike Miner: extracts ONLY genuine quantified achievements from CV text."""

import re
from typing import Any, Dict, List

METRIC_REGEX = re.compile(
    r"(?:"
    r"\b\d+(?:[.,]\d+)?\s*(?:%|ms|s\b|qps|rps|x\b|k\+?|m\+?|users|orders|students|customers|requests|documents|docs)\b"
    r"|\b\d+(?:\.\d+)?\s*(?:f1|auc|dice|iou|ragas|accuracy|precision|recall)\b"
    r"|\b(?:f1|auc|dice|iou|ragas|accuracy|top)\s*(?:of|:|=)?\s*\d+(?:\.\d+)?%?"
    r")",
    re.I,
)


def mine_proof_of_work_spikes(
    raw_text: str, candidate_lines: List[str] | None = None
) -> List[Dict[str, Any]]:
    """
    Mines genuine quantified engineering/research achievements.
    Never fabricates a spike or metric when none exists in the resume.
    """
    lines = candidate_lines if candidate_lines is not None else (raw_text or "").splitlines()
    mined: List[Dict[str, Any]] = []
    seen = set()

    for raw_line in lines:
        clean = raw_line.strip().lstrip("-*• ")
        if len(clean) < 18 or clean in seen:
            continue
        matches = [m.group(0).strip() for m in METRIC_REGEX.finditer(clean)]
        if not matches:
            continue

        # Ignore plain date ranges like "2023-2027" unless an actual metric matched
        seen.add(clean)
        metric_str = " · ".join(dict.fromkeys(matches[:2]))[:48]
        title = clean.split(":")[0].strip() if ":" in clean else clean[:75]
        keywords = [
            tok
            for tok in re.findall(r"[a-z0-9+.#-]+", clean.lower())
            if len(tok) >= 2 and not tok.isdigit()
        ]
        confidence = "high" if len(matches) >= 2 or any(
            u in metric_str.lower() for u in ("%", "qps", "ms", "f1", "auc", "dice", "iou", "ragas", "x")
        ) else "medium"

        mined.append(
            {
                "spike_id": f"spk_mined_{len(mined) + 1}",
                "title": title[:95],
                "metric": metric_str,
                "bullet": clean,
                "detail": clean[:240],
                "keywords": list(dict.fromkeys(keywords))[:12],
                "evidence": clean,
                "confidence": confidence,
            }
        )
        if len(mined) >= 6:
            break

    return mined
