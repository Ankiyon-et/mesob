# Dockerfile for the Hugging Face Space "mesob-ai".
# HF Spaces builds THIS file (from the Space's own git repo); it clones the
# mesob repo at build time so the service code stays in one place.
# To pick up new code: Space Settings -> "Factory rebuild".

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ARG MESOB_REF=dev
RUN git clone --depth 1 --branch ${MESOB_REF} https://github.com/Ankiyon-et/mesob.git .

RUN pip install --no-cache-dir -r services/ai/requirements.txt

WORKDIR /app/services/ai
ENV KNOWLEDGE_DIR=/app/data/knowledge

# HF Spaces requires the app on port 7860.
EXPOSE 7860
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
