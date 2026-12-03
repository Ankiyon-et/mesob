# ADR-010: Optional retrieval-first FastAPI assistant service

- Status: Accepted
- Date: 2026-12-03

## Context

The assistant must answer only from verified safety and support content. Open-domain generative answers could hallucinate legal, medical, or safety advice.

## Decision

Implement the optional AI service in Python with FastAPI. Use retrieval-first responses over curated human-written snippets; do not provide generative answers by default.

## Consequences

The assistant can produce grounded responses with mandatory disclaimers and deterministic fallbacks. Retrieval mistakes remain possible, so evaluation questions, fallbacks, and emergency-keyword routing are required. The offline survivor core must continue working when this service is unavailable.
