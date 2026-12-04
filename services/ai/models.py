from typing import Literal

from pydantic import BaseModel, Field


class AssistRequest(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    language: Literal["en", "am", "om"]

    model_config = {"extra": "forbid"}


class AssistResponse(BaseModel):
    answer: str
    recommendedResourceIds: list[str]
    isEmergency: bool
    disclaimer: str
    source: Literal["server", "offline-fallback"]

    model_config = {"extra": "forbid"}
