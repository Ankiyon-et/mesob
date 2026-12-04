from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_emergency_short_circuits_retrieval() -> None:
    response = client.post("/assist", json={"query": "he is going to kill me right now", "language": "en"})
    assert response.status_code == 200
    body = response.json()
    assert body["isEmergency"] is True
    assert "police-emergency-991" in body["recommendedResourceIds"]
    assert body["disclaimer"]
    assert body["source"] == "server"


def test_unknown_question_falls_back_safely() -> None:
    response = client.post("/assist", json={"query": "zzzz unrelated nonsense qqq", "language": "en"})
    assert response.status_code == 200
    body = response.json()
    assert body["isEmergency"] is False
    assert "don't have" in body["answer"]


def test_response_schema_is_exact() -> None:
    response = client.post("/assist", json={"query": "where can I get legal help", "language": "en"})
    assert response.status_code == 200
    assert set(response.json().keys()) == {
        "answer",
        "recommendedResourceIds",
        "isEmergency",
        "disclaimer",
        "source",
    }


def test_language_routing_disclaimer() -> None:
    response = client.post("/assist", json={"query": "gorsa seeraa eessaa", "language": "om"})
    assert response.status_code == 200
    assert response.json()["disclaimer"] != ""


def test_amharic_emergency_detection() -> None:
    response = client.post("/assist", json={"query": "ይገድለኛል እርዱኝ", "language": "am"})
    assert response.json()["isEmergency"] is True


def test_transcribe_disabled_by_default() -> None:
    response = client.post("/transcribe")
    assert response.status_code == 404
