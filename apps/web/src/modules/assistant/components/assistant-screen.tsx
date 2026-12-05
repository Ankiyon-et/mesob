'use client';

import type { AssistResponse } from '@bruh/contracts';
import { Button, FoundationCard, Input } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useResources } from '../../triage';
import { fallbackAssist, type KnowledgeSnippet } from '../lib/fallback';
import { db } from '@/shared/storage/db';

const CONSENT_KEY = 'cfg_assistant_consent';
type ConsentChoice = 'unset' | 'online' | 'offline';

type Message = Readonly<{
  role: 'user' | 'assistant';
  text: string;
  response?: AssistResponse;
}>;

const snippetCache: Record<string, KnowledgeSnippet[]> = {};

async function loadSnippets(locale: string): Promise<KnowledgeSnippet[]> {
  if (snippetCache[locale]) return snippetCache[locale];
  try {
    const response = await fetch(`/data/knowledge.${locale}.json`);
    if (!response.ok) return [];
    const data = (await response.json()) as KnowledgeSnippet[];
    snippetCache[locale] = data;
    return data;
  } catch {
    return [];
  }
}

export function AssistantScreen() {
  const t = useTranslations('assistant');
  const locale = useLocale();
  const resources = useResources();
  const [messages, setMessages] = useState<readonly Message[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [consentChoice, setConsentChoice] = useState<ConsentChoice>('unset');
  const [consentOpen, setConsentOpen] = useState(false);
  const pendingQuestion = useRef<string | null>(null);

  useEffect(() => {
    void db.settings
      .get(CONSENT_KEY)
      .then((row) => {
        const value = (row?.value as { online?: boolean } | undefined)?.online;
        if (typeof value === 'boolean') setConsentChoice(value ? 'online' : 'offline');
      })
      .catch(() => undefined);
  }, []);

  const answerOffline = async (question: string): Promise<AssistResponse> => {
    const snippets = await loadSnippets(locale);
    return fallbackAssist(question, locale, snippets);
  };

  const ask = async (question: string, allowOnline: boolean) => {
    setPending(true);
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    let response: AssistResponse | null = null;
    if (allowOnline && navigator.onLine) {
      try {
        const res = await fetch('/api/assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: question, language: locale }),
        });
        if (res.ok) {
          const body = (await res.json()) as AssistResponse;
          if (body.answer) response = body;
        }
      } catch {
        response = null;
      }
    }
    if (!response) response = await answerOffline(question);
    setMessages((prev) => [...prev, { role: 'assistant', text: response.answer, response }]);
    setPending(false);
  };

  const submit = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || pending) return;
    setInput('');
    if (consentChoice === 'unset' && navigator.onLine) {
      pendingQuestion.current = trimmed;
      setConsentOpen(true);
      return;
    }
    void ask(trimmed, consentChoice === 'online');
  };

  const consent = (allowOnline: boolean) => {
    setConsentOpen(false);
    setConsentChoice(allowOnline ? 'online' : 'offline');
    void db.settings.put({ key: CONSENT_KEY, value: { online: allowOnline } });
    const question = pendingQuestion.current;
    pendingQuestion.current = null;
    if (question) void ask(question, allowOnline);
  };

  const suggestions = ['legal', 'police', 'medical', 'shelter'] as const;

  return (
    <div className="flex flex-col gap-4">
      {consentOpen ? (
        <FoundationCard title={t('consent.title')}>
          <p className="text-muted-foreground mb-3 text-sm">{t('consent.body')}</p>
          <div className="flex flex-col gap-2">
            <Button type="button" className="min-h-12" onClick={() => consent(true)}>
              {t('consent.online')}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-12"
              onClick={() => consent(false)}
            >
              {t('consent.offline')}
            </Button>
          </div>
        </FoundationCard>
      ) : null}

      <div className="flex flex-col gap-3" aria-live="polite">
        {messages.length === 0 ? (
          <FoundationCard title={t('empty.title')}>
            <p className="text-muted-foreground text-sm">{t('empty.body')}</p>
          </FoundationCard>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground ml-8 rounded-lg p-3'
                  : 'bg-muted mr-8 rounded-lg p-3'
              }
            >
              <p className="text-sm whitespace-pre-wrap">{message.text}</p>
              {message.response ? (
                <div className="mt-2 flex flex-col gap-2">
                  {message.response.recommendedResourceIds.map((id) => {
                    const resource = resources.find((item) => item.id === id);
                    if (!resource) return null;
                    return (
                      <a
                        key={id}
                        href={`tel:${resource.phones[0] ?? ''}`}
                        className="bg-background text-foreground block rounded-md border px-3 py-2 text-sm font-medium"
                      >
                        {(resource.name as Record<string, string>)[locale] ?? resource.name.en}
                        {' — '}
                        {resource.phones[0]}
                      </a>
                    );
                  })}
                  <p className="text-muted-foreground text-xs italic">
                    {message.response.disclaimer}
                  </p>
                </div>
              ) : null}
            </div>
          ))
        )}
        {pending ? <p className="text-muted-foreground text-sm">{t('thinking')}</p> : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((key) => (
          <Button
            key={key}
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={() => submit(t(`suggestions.${key}`))}
          >
            {t(`suggestions.${key}`)}
          </Button>
        ))}
      </div>

      {consentChoice !== 'unset' && !consentOpen ? (
        <button
          type="button"
          className="text-muted-foreground self-start text-xs underline"
          onClick={() => setConsentOpen(true)}
        >
          {t('consent.change')}
        </button>
      ) : null}

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
      >
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('input.placeholder')}
          className="min-h-12 flex-1"
          autoComplete="off"
        />
        <Button type="submit" className="min-h-12" disabled={pending || input.trim().length === 0}>
          {t('input.send')}
        </Button>
      </form>
    </div>
  );
}
