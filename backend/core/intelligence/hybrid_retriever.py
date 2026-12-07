"""Hybrid Retrieval: Okapi BM25 + Sublinear TF-IDF Cosine + Reciprocal Rank Fusion (RRF)."""

import math
from typing import Dict, List


def compute_bm25_scores(
    query_tokens: List[str],
    docs_tokens: List[List[str]],
    k1: float = 1.5,
    b: float = 0.75,
) -> List[float]:
    if not docs_tokens or not query_tokens:
        return [0.0] * len(docs_tokens)
    n_docs = len(docs_tokens)
    avgdl = sum(len(d) for d in docs_tokens) / max(1, n_docs)

    df: Dict[str, int] = {}
    for doc in docs_tokens:
        for tok in set(doc):
            df[tok] = df.get(tok, 0) + 1

    unique_query = list(dict.fromkeys(query_tokens))
    scores: List[float] = []
    for doc in docs_tokens:
        dl = len(doc)
        tf: Dict[str, int] = {}
        for tok in doc:
            tf[tok] = tf.get(tok, 0) + 1

        score = 0.0
        for q in unique_query:
            freq = tf.get(q, 0)
            if freq == 0:
                continue
            n_q = df.get(q, 0)
            idf = math.log(1.0 + (n_docs - n_q + 0.5) / (n_q + 0.5))
            denom = freq + k1 * (1.0 - b + b * (dl / max(1.0, avgdl)))
            score += idf * ((freq * (k1 + 1.0)) / max(1e-9, denom))
        scores.append(score)
    return scores


def compute_tfidf_cosine_scores(
    query_tokens: List[str], docs_tokens: List[List[str]]
) -> List[float]:
    if not docs_tokens or not query_tokens:
        return [0.0] * len(docs_tokens)

    all_docs = [query_tokens] + docs_tokens
    n_docs = len(all_docs)
    df: Dict[str, int] = {}
    for doc in all_docs:
        for tok in set(doc):
            df[tok] = df.get(tok, 0) + 1

    def _to_vec(tokens: List[str]) -> Dict[str, float]:
        tf: Dict[str, int] = {}
        for t in tokens:
            tf[t] = tf.get(t, 0) + 1
        vec: Dict[str, float] = {}
        for t, cnt in tf.items():
            sublinear_tf = 1.0 + math.log(cnt)
            idf = math.log((1.0 + n_docs) / (1.0 + df.get(t, 1))) + 1.0
            vec[t] = sublinear_tf * idf
        return vec

    q_vec = _to_vec(query_tokens)
    q_norm = math.sqrt(sum(v * v for v in q_vec.values()))
    if q_norm == 0.0:
        return [0.0] * len(docs_tokens)

    cosines: List[float] = []
    for doc in docs_tokens:
        d_vec = _to_vec(doc)
        d_norm = math.sqrt(sum(v * v for v in d_vec.values()))
        if d_norm == 0.0:
            cosines.append(0.0)
            continue
        dot = sum(val * d_vec.get(tok, 0.0) for tok, val in q_vec.items())
        cosines.append(dot / (q_norm * d_norm))
    return cosines


def reciprocal_rank_fusion(
    bm25_scores: List[float], tfidf_scores: List[float], rrf_k: int = 12
) -> List[float]:
    n = len(bm25_scores)
    if n == 0:
        return []

    # Do not artificially inflate scores when all retrieval signals are zero
    if max(bm25_scores, default=0.0) <= 0.0 and max(tfidf_scores, default=0.0) <= 0.0:
        return [0.0] * n

    bm25_order = sorted(range(n), key=lambda i: (-bm25_scores[i], i))
    tfidf_order = sorted(range(n), key=lambda i: (-tfidf_scores[i], i))

    bm25_ranks = {idx: rank + 1 for rank, idx in enumerate(bm25_order)}
    tfidf_ranks = {idx: rank + 1 for rank, idx in enumerate(tfidf_order)}

    fused: List[float] = []
    max_possible = 2.0 / (rrf_k + 1)
    for i in range(n):
        if bm25_scores[i] <= 0.0 and tfidf_scores[i] <= 0.0:
            fused.append(0.0)
        else:
            raw_rrf = (1.0 / (rrf_k + bm25_ranks[i])) + (1.0 / (rrf_k + tfidf_ranks[i]))
            fused.append(raw_rrf / max_possible)
    return fused
