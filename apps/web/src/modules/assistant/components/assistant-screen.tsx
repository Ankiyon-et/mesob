'use client';

import type { AssistResponse } from '@bruh/contracts';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  PageHeader,
  Phone,
  Send,
  Shield,
  Skeleton,
} from '@bruh/ui';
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
      <PageHeader
        title={t('chat.title')}
        description={t('chat.disclaimer')}
        actions={
          consentChoice !== 'unset' && !consentOpen ? (
            <Button type="button" variant="outline" size="sm" onClick={() => setConsentOpen(true)}>
              {t('consent.change')}
            </Button>
          ) : null
        }
      />

      {consentOpen ? (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="text-primary size-5 shrink-0" aria-hidden />
              <CardTitle className="text-lg">{t('consent.title')}</CardTitle>
            </div>
            <CardDescription className="leading-6">{t('consent.body')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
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
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-col gap-3" aria-live="polite">
        {messages.length === 0 ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('empty.title')}</CardTitle>
              <CardDescription className="leading-6">{t('empty.body')}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {suggestions.map((key) => (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="md"
                  className="h-auto min-h-12 py-2 text-left whitespace-normal"
                  onClick={() => submit(t(`suggestions.${key}`))}
                >
                  {t(`suggestions.${key}`)}
                </Button>
              ))}
            </CardContent>
          </Card>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground ml-10 self-end rounded-2xl rounded-br-xs px-4 py-3 shadow-xs'
                  : 'border-border bg-card text-card-foreground mr-6 rounded-2xl rounded-bl-xs border px-4 py-3 shadow-xs'
              }
            >
              <p className="text-sm leading-6 whitespace-pre-wrap">{message.text}</p>
              {message.response ? (
                <div className="mt-3 flex flex-col gap-2">
                  {message.response.recommendedResourceIds.map((id) => {
                    const resource = resources.find((item) => item.id === id);
                    if (!resource) return null;
                    return (
                      <a
                        key={id}
                        href={`tel:${resource.phones[0] ?? ''}`}
                        className="border-border bg-muted/50 hover:bg-accent text-foreground flex min-h-12 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Phone aria-hidden className="text-primary size-4 shrink-0" />
                          <span>
                            {(resource.name as Record<string, string>)[locale] ?? resource.name.en}
                          </span>
                        </span>
                        <span className="font-mono text-xs tabular-nums">{resource.phones[0]}</span>
                      </a>
                    );
                  })}
                  <p className="text-muted-foreground text-xs leading-5">
                    {message.response.disclaimer}
                  </p>
                </div>
              ) : null}
            </div>
          ))
        )}
        {pending ? (
          <div className="mr-12 flex flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-14 w-full rounded-2xl" />
            <span className="sr-only">{t('thinking')}</span>
          </div>
        ) : null}
      </div>

      {messages.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((key) => (
            <Button
              key={key}
              type="button"
              variant="ghost"
              size="sm"
              className="border-border h-auto min-h-10 border px-3 py-1.5 text-xs whitespace-normal"
              onClick={() => submit(t(`suggestions.${key}`))}
            >
              {t(`suggestions.${key}`)}
            </Button>
          ))}
        </div>
      ) : null}

      <form
        className="border-border bg-card flex items-center gap-2 rounded-xl border p-2 shadow-xs"
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
      >
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('input.placeholder')}
          aria-label={t('chat.inputLabel')}
          className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          autoComplete="off"
        />
        <Button type="submit" size="md" disabled={pending || input.trim().length === 0}>
          <Send aria-hidden className="size-4" />
          {t('input.send')}
        </Button>
      </form>
    </div>
  );
}
