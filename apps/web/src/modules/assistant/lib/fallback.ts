import type { AssistResponse } from '@bruh/contracts';

export type KnowledgeSnippet = Readonly<{
  id: string;
  locale: string;
  question: string;
  answer: string;
  resourceIds?: readonly string[];
}>;

const emergencyKeywords: Record<string, readonly string[]> = {
  en: ['kill me', 'going to die', 'bleeding', 'in danger', 'emergency', 'threatening', 'weapon'],
  am: ['ይገድለኛል', 'ድንገተኛ', 'አደጋ'],
  om: ['na ajjeesa', 'balaa', 'hatattamaa'],
};

const emergencyAnswers: Record<string, string> = {
  en: 'If you are in danger right now, please call the police emergency number 991 or an ambulance on 907 as soon as you safely can.',
  am: 'አሁን በአደጋ ላይ ከሆኑ፣ እባክዎ በተቻለ ፍጥነት የፖሊስ አስቸኳይ ቁጥር 991 ወይም አምቡላንስ 907 ይደውሉ።',
  om: 'Yoo amma balaa keessa jirta, maaloo saffisaan lakkoofsa poolisii 991 ykn ambulaansii 907 bilbili.',
};

export const disclaimers: Record<string, string> = {
  en: 'This information comes from verified support resources, but it is not legal or medical advice. You decide what to do with it.',
  am: 'ይህ መረጃ ከተረጋገጡ የድጋፍ አገልግሎቶች የመጣ ነው፣ ግን የሕግ ወይም የሕክምና ምክር አይደለም። ምን ማድረግ እንዳለብዎ እርስዎ ይወስናሉ።',
  om: "Odeeffannoon kun tajaajiloota mirkanaa'an irraa dhufe, garuu gorsa seeraa ykn fayyaa miti. Maal gochuu akka qabdan isaan murteeffatu.",
};

const unknownAnswers: Record<string, string> = {
  en: "I don't have a verified answer for that question. Here are services that may be able to help, or try asking in a different way.",
  am: 'ለዚያ ጥያቄ የተረጋገጠ መልስ የለኝም። እዚህ ጋር ሊረዱ የሚችሉ አገልግሎቶች አሉ፣ ወይም በሌላ መንገድ መጠየቅ ይሞክሩ።',
  om: "Gaaffii sanaaf deebii mirkanaa'e hin qabu. Asitti tajaajiloota gargaaruu danda'an jiru, ykn karaa biraatiin gaafachuuf yaali.",
};

function keywordOverlap(query: string, text: string): number {
  const queryWords = new Set(
    query
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word.replace(/[.,?!]/g, ''))
      .filter((word) => word.length > 2),
  );
  if (queryWords.size === 0) return 0;
  const textWords = new Set(
    text
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word.replace(/[.,?!]/g, '')),
  );
  let hits = 0;
  for (const word of queryWords) {
    if (textWords.has(word)) hits += 1;
  }
  return hits / queryWords.size;
}

export function fallbackAssist(
  query: string,
  language: string,
  snippets: readonly KnowledgeSnippet[],
): AssistResponse {
  const lang = language in disclaimers ? language : 'en';
  const disclaimer = disclaimers[lang] ?? disclaimers.en;
  const lowered = query.toLowerCase();
  const keywords = emergencyKeywords[lang] ?? emergencyKeywords.en ?? [];
  if (keywords.some((keyword) => lowered.includes(keyword))) {
    return {
      answer: emergencyAnswers[lang] ?? emergencyAnswers.en ?? '',
      recommendedResourceIds: ['police-emergency-991', 'ambulance-emergency-907'],
      isEmergency: true,
      disclaimer: disclaimer ?? '',
      source: 'offline-fallback',
    };
  }

  const scored = snippets
    .filter((snippet) => snippet.locale === lang)
    .map((snippet) => ({
      snippet,
      score: keywordOverlap(query, `${snippet.question} ${snippet.answer}`),
    }))
    .filter((item) => item.score > 0.15)
    .sort((a, b) => b.score - a.score);

  const best = scored[0]?.snippet;
  if (!best) {
    return {
      answer: unknownAnswers[lang] ?? unknownAnswers.en ?? '',
      recommendedResourceIds: ['police-emergency-991'],
      isEmergency: false,
      disclaimer: disclaimer ?? '',
      source: 'offline-fallback',
    };
  }
  return {
    answer: best.answer,
    recommendedResourceIds: [...(best.resourceIds ?? [])],
    isEmergency: false,
    disclaimer: disclaimer ?? '',
    source: 'offline-fallback',
  };
}
