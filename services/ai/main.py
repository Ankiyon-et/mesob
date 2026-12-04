"""Grounded assistant service. Never logs request bodies or query text."""
import json
import os
from pathlib import Path
from typing import Optional

import psycopg
import yaml  # type: ignore[import-untyped]
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel

from models import AssistRequest, AssistResponse
from retrieval import retrieve
from safety import detect_emergency, disclaimer_for, unknown_answer_for

app = FastAPI(title="bruh-enat-ai")

DATABASE_URL = os.environ.get("DATABASE_URL")
ADMIN_SECRET = os.environ.get("AI_ADMIN_SECRET")
EMERGENCY_RESOURCE_IDS = ["police-emergency-991", "ambulance-emergency-907"]

_embedder = None


def get_embedder():
    global _embedder
    if _embedder is None:
        from sentence_transformers import SentenceTransformer

        model = SentenceTransformer(os.environ.get("EMBEDDING_MODEL", "intfloat/multilingual-e5-small"))
        _embedder = lambda text: model.encode(text, normalize_embeddings=True).tolist()  # noqa: E731
    return _embedder


def get_conn() -> Optional[psycopg.Connection]:
    if not DATABASE_URL:
        return None
    try:
        return psycopg.connect(DATABASE_URL)
    except psycopg.Error:
        return None


def load_fallback_snippets() -> list[dict]:
    data_dir = Path(os.environ.get("KNOWLEDGE_DIR", "data/knowledge"))
    snippets: list[dict] = []
    if data_dir.exists():
        for path in sorted(data_dir.glob("*.yaml")):
            if path.stem.startswith("_"):
                continue
            snippets.append(yaml.safe_load(path.read_text(encoding="utf-8")))
    return snippets


FALLBACK_SNIPPETS = load_fallback_snippets()


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "status": "ok",
        "mode": "infrastructure-placeholder" if not DATABASE_URL else "database-configured",
        "embeddingModel": os.environ.get("EMBEDDING_MODEL", "intfloat/multilingual-e5-small"),
        "transcribeEnabled": os.environ.get("ENABLE_TRANSCRIBE", "false").lower() == "true",
    }


@app.post("/assist", response_model=AssistResponse)
def assist(request: AssistRequest) -> AssistResponse:
    # NOTE: never log request.query — the question may contain sensitive details.
    disclaimer = disclaimer_for(request.language)
    if detect_emergency(request.query, request.language):
        return AssistResponse(
            answer=unknown_answer_for(request.language)
            if request.language not in ("en", "am", "om")
            else _emergency_answer(request.language),
            recommendedResourceIds=EMERGENCY_RESOURCE_IDS,
            isEmergency=True,
            disclaimer=disclaimer,
            source="server",
        )

    conn = get_conn()
    try:
        if conn is not None:
            try:
                snippets = retrieve(request.query, request.language, embed=get_embedder(), conn=conn)
            except Exception:
                snippets = retrieve(request.query, request.language, snippets_fallback=FALLBACK_SNIPPETS)
        else:
            snippets = retrieve(request.query, request.language, snippets_fallback=FALLBACK_SNIPPETS)
    finally:
        if conn is not None:
            conn.close()

    if not snippets:
        return AssistResponse(
            answer=unknown_answer_for(request.language),
            recommendedResourceIds=EMERGENCY_RESOURCE_IDS,
            isEmergency=False,
            disclaimer=disclaimer,
            source="server",
        )

    best = snippets[0]
    resource_ids: list[str] = list(dict.fromkeys(best.resource_ids))
    return AssistResponse(
        answer=best.answer,
        recommendedResourceIds=resource_ids,
        isEmergency=False,
        disclaimer=disclaimer,
        source="server",
    )


def _emergency_answer(language: str) -> str:
    answers = {
        "en": "If you are in danger right now, please call the police emergency number 991 or an ambulance on 907 as soon as you safely can.",
        "am": "አሁን በአደጋ ላይ ከሆኑ፣ እባክዎ በተቻለ ፍጥነት የፖሊስ አስቸኳይ ቁጥር 991 ወይም አምቡላንስ 907 ይደውሉ።",
        "om": "Yoo amma balaa keessa jirta, maaloo saffisaan lakkoofsa poolisii 991 ykn ambulaansii 907 bilbili.",
    }
    return answers.get(language, answers["en"])


class ReindexResult(BaseModel):
    indexed: int


@app.post("/admin/reindex", response_model=ReindexResult)
def reindex(x_admin_secret: Optional[str] = Header(default=None)) -> ReindexResult:
    if not ADMIN_SECRET or x_admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=401, detail="unauthorized")
    conn = get_conn()
    if conn is None:
        raise HTTPException(status_code=503, detail="database unavailable")
    try:
        embed = get_embedder()
        indexed = 0
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS knowledge_snippet (
                id text PRIMARY KEY,
                locale text NOT NULL,
                question text NOT NULL,
                answer text NOT NULL,
                resource_ids jsonb NOT NULL DEFAULT '[]',
                embedding vector(384)
            )
            """
        )
        for snippet in FALLBACK_SNIPPETS:
            vector = embed("passage: " + snippet["question"] + " " + snippet["answer"])
            conn.execute(
                """
                INSERT INTO knowledge_snippet (id, locale, question, answer, resource_ids, embedding)
                VALUES (%s, %s, %s, %s, %s, %s::vector)
                ON CONFLICT (id) DO UPDATE SET
                    question = EXCLUDED.question,
                    answer = EXCLUDED.answer,
                    resource_ids = EXCLUDED.resource_ids,
                    embedding = EXCLUDED.embedding
                """,
                (
                    snippet["id"],
                    snippet["locale"],
                    snippet["question"],
                    snippet["answer"],
                    json.dumps(snippet.get("resourceIds") or []),
                    vector,
                ),
            )
            indexed += 1
        conn.commit()
        return ReindexResult(indexed=indexed)
    finally:
        conn.close()


class TranscribeResponse(BaseModel):
    transcript: str


@app.post("/transcribe", response_model=TranscribeResponse)
def transcribe() -> TranscribeResponse:
    if os.environ.get("ENABLE_TRANSCRIBE", "false").lower() != "true":
        raise HTTPException(status_code=404, detail="transcription disabled")
    raise HTTPException(status_code=501, detail="transcription not implemented in this build")
