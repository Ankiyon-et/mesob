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
KNOWLEDGE_DIR = Path(os.environ.get("KNOWLEDGE_DIR", "data/knowledge"))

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
        "en": "What help do you need?\n1. Emergency\n2. Legal advice\n3. Medical care\n4. Safe shelter\n5. Someone to talk to\n6. Safety information\n7. What to do right now\n8. About this bot",
        "am": "ምን እርዳታ ይፈልጋሉ?\n1. አስቸኳይ\n2. የሕግ ምክር\n3. የሕክምና እንክብካቤ\n4. ደህና መጠለያ\n5. ከአንድ ሰው ጋር መነጋገር\n6. የደህንነት መረጃ\n7. አሁን ምን ማድረግ እንዳለብዎ\n8. ስለዚህ ቦት",
        "om": "Gargaarsa akkamiin feeta?\n1. Hatattamaa\n2. Gorsa seeraa\n3. Tajaajila fayyaa\n4. Mana nageenyaa\n5. Nama waliin haasofuu\n6. Odeeffannoo nageenyaa\n7. Amma maal gochuu qabda\n8. Waa'ee bot kanaa",
    },
    "info": {
        "en": "Which topic? Send 0 to go back.",
        "am": "የትኛው ርዕስ? ለመመለስ 0 ይላኩ።",
        "om": "Mata duree kam? Deebi'uuf 0 ergaa.",
    },
    "steps": {
        "en": "If you are in danger right now:\n1. Get to a safe place if you can.\n2. Call the police on 991 or an ambulance on 907.\n3. If you can, tell someone you trust where you are.\n4. Keep any evidence safe — messages, photos, clothing.\n\nSend a number from the menu to continue.",
        "am": "አሁን በአደጋ ላይ ከሆኑ:\n1. ቢችሉ ወደ ደህና ቦታ ይሂዱ።\n2. ፖሊስን በ991 ወይም አምቡላንስን በ907 ይደውሉ።\n3. ቢቻል የሚያምኑትን ሰው የት እንዳሉ ይንገሩት።\n4. ማስረጃዎችን ያስቀምጡ — መልዕክቶች፣ ፎቶዎች፣ ልብሶች።\n\nለመቀጠል ከምናሌው ቁጥር ይላኩ።",
        "om": "Yoo amma balaa keessa jirtan:\n1. Yoo danda'uu bakka nageenyaatti seenaa.\n2. Poolisiif 991 ykn ambulaansii 907 bilbilaa.\n3. Yoo danda'uu namni isin amantu eessa akka jirtan himaa.\n4. Ragaa kamiyyuu eegaa — ergaa, suuraa, uffata.\n\nItti fufuuf filannoo keessaa lakkoofsa ergaa.",
    },
    "about": {
        "en": "This bot shares verified support contacts and safety information for Ethiopia. Nothing you send is stored or logged. To remove this chat, use Telegram's clear-history option.\n\nSend a number from the menu to continue.",
        "am": "ይህ ቦት የተረጋገጡ የድጋፍ አገልግሎቶችን እና የደህንነት መረጃዎችን ለኢትዮጵያ ያጋራል። የምትልኩት ምንም አይቀመጥም ወይም አይመዘገብም። ይህንን ውይይት ከስልክዎ ለመሰረዝ የቴሌግራምን ውይይት ማጽዳት ይጠቀሙ።\n\nለመቀጠል ከምናሌው ቁጥር ይላኩ።",
        "om": "Botichi kun quunnamtii fi odeeffannoo nageenyaa mirkanaa'e Itoophiyaaf qooda. Wanni isin eritan hin kuufamu ykn hin galmaa'u. Marii kana haquuf filannoo Telegram 'clear history' fayyadamaa.\n\nItti fufuuf filannoo keessaa lakkoofsa ergaa.",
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


def load_knowledge() -> dict[str, list[dict]]:
    """Curated snippet topics per language — same content as the app assistant."""
    topics: dict[str, list[dict]] = {"en": [], "am": [], "om": []}
    if KNOWLEDGE_DIR.exists():
        for path in sorted(KNOWLEDGE_DIR.glob("*.yaml")):
            if path.stem.startswith("_"):
                continue
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
            locale = data.get("locale")
            if locale in topics and data.get("answer"):
                topics[locale].append(
                    {"label": data.get("question", path.stem), "answer": data["answer"]}
                )
    return topics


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


def send_menu(chat_id: int, lang: str, sessions: dict[int, dict]) -> None:
    sessions[chat_id] = {"step": "need", "lang": lang}
    send(chat_id, PROMPTS["need"][lang])


def main() -> None:
    if not TOKEN:
        raise SystemExit("TELEGRAM_BOT_TOKEN is not set")
    resources = load_resources()
    knowledge = load_knowledge()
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
                send_menu(chat_id, LANGS[text], sessions)
                continue

            if state.get("step") == "need":
                lang = state["lang"]

                if text in NEEDS:
                    matches = [
                        r for r in resources if r["category"] in NEEDS[text]
                    ][:4]
                    if not matches:
                        matches = [
                            r
                            for r in resources
                            if r["category"] in ("emergency", "police")
                        ][:2]
                    lines = []
                    for r in matches:
                        name = r["name"].get(lang, r["name"]["en"])
                        lines.append(f"{name}: {', '.join(r['phones'])}")
                    send(
                        chat_id,
                        "\n".join(lines) if lines else "No verified services found.",
                    )
                    send_menu(chat_id, lang, sessions)
                    continue

                if text == "6":
                    topics = knowledge.get(lang, [])
                    if not topics:
                        send(chat_id, "No information available.")
                        send_menu(chat_id, lang, sessions)
                        continue
                    sessions[chat_id] = {"step": "info", "lang": lang}
                    labels = "\n".join(
                        f"{i}. {t['label']}" for i, t in enumerate(topics, start=1)
                    )
                    send(chat_id, f"{labels}\n\n{PROMPTS['info'][lang]}")
                    continue

                if text == "7":
                    send(chat_id, PROMPTS["steps"][lang])
                    send_menu(chat_id, lang, sessions)
                    continue

                if text == "8":
                    send(chat_id, PROMPTS["about"][lang])
                    send_menu(chat_id, lang, sessions)
                    continue

                send_menu(chat_id, lang, sessions)
                continue

            if state.get("step") == "info":
                lang = state["lang"]
                topics = knowledge.get(lang, [])
                if text == "0":
                    send_menu(chat_id, lang, sessions)
                    continue
                if text.isdigit() and 1 <= int(text) <= len(topics):
                    send(chat_id, topics[int(text) - 1]["answer"])
                send_menu(chat_id, lang, sessions)
                continue

            sessions[chat_id] = {"step": "lang"}
            send(chat_id, PROMPTS["lang"])


if __name__ == "__main__":
    main()
