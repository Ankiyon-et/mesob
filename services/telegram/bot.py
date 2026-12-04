"""Telegram basic-phone fallback bot. Serves the same verified resource data.
No message storage: updates are processed in memory and discarded.
Set TELEGRAM_BOT_TOKEN to run. Polls the Bot API directly — no extra deps.
"""
import json
import os
import time
import urllib.request
from pathlib import Path

import yaml  # type: ignore[import-untyped]

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
DATA_DIR = Path(os.environ.get("RESOURCES_DIR", "data/resources"))

LANGS = {"1": "en", "2": "am", "3": "om"}
NEEDS = {
    "1": ["emergency", "police"],
    "2": ["legal"],
    "3": ["medical"],
    "4": ["shelter"],
    "5": ["hotline", "psychosocial"],
}

PROMPTS = {
    "lang": "Choose language / ቋንቋ ምረጥ / Afaan filadhu:\n1. English\n2. አማርኛ\n3. Afaan Oromoo",
    "need": {
        "en": "What help do you need?\n1. Emergency\n2. Legal advice\n3. Medical care\n4. Safe shelter\n5. Someone to talk to",
        "am": "ምን እርዳታ ይፈልጋሉ?\n1. አስቸኳይ\n2. የሕግ ምክር\n3. የሕክምና እንክብካቤ\n4. ደህና መጠለያ\n5. ከአንድ ሰው ጋር መነጋገር",
        "om": "Gargaarsa akkamiin feeta?\n1. Hatattamaa\n2. Gorsa seeraa\n3. Tajaajila fayyaa\n4. Mana nageenyaa\n5. Nama waliin haasofuu",
    },
}


def load_resources() -> list[dict]:
    resources = []
    if DATA_DIR.exists():
        for path in sorted(DATA_DIR.glob("*.yaml")):
            if path.stem.startswith("_"):
                continue
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
            if data.get("lastVerifiedDate"):
                resources.append(data)
    return resources


def api(method: str, payload: dict) -> dict:
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{TOKEN}/{method}",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.loads(res.read())


def send(chat_id: int, text: str) -> None:
    api("sendMessage", {"chat_id": chat_id, "text": text})


def main() -> None:
    if not TOKEN:
        raise SystemExit("TELEGRAM_BOT_TOKEN is not set")
    resources = load_resources()
    sessions: dict[int, dict] = {}  # in-memory only, never persisted
    offset = 0
    while True:
        try:
            updates = api("getUpdates", {"offset": offset, "timeout": 25}).get("result", [])
        except Exception:
            time.sleep(5)
            continue
        for update in updates:
            offset = update["update_id"] + 1
            message = update.get("message")
            if not message or "text" not in message:
                continue
            chat_id = message["chat"]["id"]
            text = message["text"].strip()
            state = sessions.get(chat_id, {})

            if text == "/start" or not state:
                sessions[chat_id] = {"step": "lang"}
                send(chat_id, PROMPTS["lang"])
                continue

            if state.get("step") == "lang" and text in LANGS:
                lang = LANGS[text]
                sessions[chat_id] = {"step": "need", "lang": lang}
                send(chat_id, PROMPTS["need"][lang])
                continue

            if state.get("step") == "need" and text in NEEDS:
                lang = state["lang"]
                categories = NEEDS[text]
                matches = [r for r in resources if r["category"] in categories][:4]
                if not matches:
                    matches = [r for r in resources if r["category"] in ("emergency", "police")][:2]
                lines = []
                for r in matches:
                    name = r["name"].get(lang, r["name"]["en"])
                    lines.append(f"{name}: {', '.join(r['phones'])}")
                send(chat_id, "\n".join(lines) if lines else "No verified services found.")
                sessions.pop(chat_id, None)
                continue

            sessions[chat_id] = {"step": "lang"}
            send(chat_id, PROMPTS["lang"])


if __name__ == "__main__":
    main()
