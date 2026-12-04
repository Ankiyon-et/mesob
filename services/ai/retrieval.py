"""Retrieval-only grounded answering over curated knowledge snippets.

No open-domain generation: answers are always verbatim curated snippets.
"""
import os
from dataclasses import dataclass
from typing import Callable, Optional

import psycopg

EMBED_DIM = 384  # multilingual-e5-small
SCORE_THRESHOLD = float(os.environ.get("RETRIEVAL_THRESHOLD", "0.30"))
KEYWORD_BOOST = 0.05


@dataclass
class Snippet:
    id: str
    answer: str
    resource_ids: list[str]
    score: float


Embedder = Callable[[str], list[float]]


def keyword_overlap(query: str, text: str) -> float:
    query_words = {w.strip(".,?!") for w in query.lower().split() if len(w) > 2}
    if not query_words:
        return 0.0
    text_words = {w.strip(".,?!") for w in text.lower().split()}
    hits = sum(1 for w in query_words if w in text_words)
    return hits / len(query_words)


def retrieve(
    query: str,
    language: str,
    embed: Optional[Embedder] = None,
    conn: Optional[psycopg.Connection] = None,
    snippets_fallback: Optional[list[dict]] = None,
    top_k: int = 3,
) -> list[Snippet]:
    """Return the best curated snippets for a query.

    Uses pgvector cosine similarity when a database connection and embedder are
    available; otherwise falls back to keyword overlap over the provided snippets.
    """
    if conn is not None and embed is not None:
        vector = embed("query: " + query)
        rows = conn.execute(
            """
            SELECT id, answer, resource_ids, question,
                   1 - (embedding <=> %s::vector) AS cosine
            FROM knowledge_snippet
            WHERE locale = %s
            ORDER BY embedding <=> %s::vector
            LIMIT %s
            """,
            (vector, language, vector, top_k),
        ).fetchall()
        results = []
        for row in rows:
            boost = KEYWORD_BOOST * keyword_overlap(query, row[3])
            results.append(
                Snippet(id=row[0], answer=row[1], resource_ids=list(row[2] or []), score=row[4] + boost)
            )
        return [s for s in results if s.score >= SCORE_THRESHOLD]

    if snippets_fallback is not None:
        scored = [
            (
                keyword_overlap(query, snippet.get("question", "") + " " + snippet.get("answer", "")),
                snippet,
            )
            for snippet in snippets_fallback
            if snippet.get("locale") == language
        ]
        scored.sort(key=lambda item: item[0], reverse=True)
        return [
            Snippet(
                id=snippet["id"],
                answer=snippet["answer"],
                resource_ids=list(snippet.get("resourceIds") or []),
                score=score,
            )
            for score, snippet in scored[:top_k]
            if score > 0.15
        ]
    return []
