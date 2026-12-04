from main import health


def test_health_returns_placeholder_status() -> None:
    result = health()

    assert result["status"] == "ok"
    assert result["mode"] == "infrastructure-placeholder"
    assert result["embeddingModel"] == "intfloat/multilingual-e5-small"
    assert result["transcribeEnabled"] is False
