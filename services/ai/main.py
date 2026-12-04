import os

from fastapi import FastAPI

app = FastAPI(title="bruh-enat-ai")


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "status": "ok",
        "mode": "infrastructure-placeholder",
        "embeddingModel": os.environ.get(
            "EMBEDDING_MODEL", "intfloat/multilingual-e5-small"
        ),
        "transcribeEnabled": os.environ.get("ENABLE_TRANSCRIBE", "false").lower()
        == "true",
    }
