"""Emergency detection and disclaimers. Keyword lists are validated by the localisation reviewer."""

EMERGENCY_KEYWORDS: dict[str, list[str]] = {
    "en": [
        "kill me", "killing me", "going to die", "bleeding", "he is here now",
        "right now", "help me now", "attacked me", "threatening", "weapon",
        "knife", "emergency", "in danger",
    ],
    "am": [
        "ይገድለኛል", "ድንገተኛ", "ደም", "አሁን", "አደጋ", "ቢላዋ", "ተጠቅቼ", "እርዱኝ",
    ],
    "om": [
        "na ajjeesa", "balaa", "amma", "dhigaa", "knii", "hatattamaa", "gargaarii",
    ],
}

DISCLAIMERS: dict[str, str] = {
    "en": "This information comes from verified support resources, but it is not legal or medical advice. You decide what to do with it.",
    "am": "ይህ መረጃ ከተረጋገጡ የድጋፍ አገልግሎቶች የመጣ ነው፣ ግን የሕግ ወይም የሕክምና ምክር አይደለም። ምን ማድረግ እንዳለብዎ እርስዎ ይወስናሉ።",
    "om": "Odeeffannoon kun tajaajiloota mirkanaa'an irraa dhufe, garuu gorsa seeraa ykn fayyaa miti. Maal gochuu akka qabdan isaan murteeffatu.",
}

UNKNOWN_ANSWERS: dict[str, str] = {
    "en": "I don't have a verified answer for that question. Here are services that may be able to help, or try asking in a different way.",
    "am": "ለዚያ ጥያቄ የተረጋገጠ መልስ የለኝም። እዚህ ጋር ሊረዱ ሊችሉ የሚችሉ አገልግሎቶች አሉ፣ ወይም በሌላ መንገድ መጠየቅ ይሞክሩ።",
    "om": "Gaaffii sanaaf deebii mirkanaa'e hin qabu. Asitti tajaajiloota gargaaruu danda'an jiru, ykn karaa biraatiin gaafachuuf yaali.",
}


def detect_emergency(query: str, language: str) -> bool:
    lowered = query.lower()
    keywords = EMERGENCY_KEYWORDS.get(language, EMERGENCY_KEYWORDS["en"])
    return any(keyword in lowered for keyword in keywords)


def disclaimer_for(language: str) -> str:
    return DISCLAIMERS.get(language, DISCLAIMERS["en"])


def unknown_answer_for(language: str) -> str:
    return UNKNOWN_ANSWERS.get(language, UNKNOWN_ANSWERS["en"])
