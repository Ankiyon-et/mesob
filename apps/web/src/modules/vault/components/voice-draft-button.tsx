'use client';

import { Button, ConfirmDialog } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

type Draft = Readonly<{ date: string; location: string; summary: string; transcript: string }>;

export function VoiceDraftButton({ onDraft }: { onDraft: (draft: Draft) => void }) {
  const t = useTranslations('vault');
  const locale = useLocale();
  const [consentOpen, setConsentOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (locale === 'om') {
    return <p className="text-muted-foreground text-sm">{t('voice.unavailableOm')}</p>;
  }

  const transcribe = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(false);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/transcribe', { method: 'POST', body: form });
      if (!response.ok) throw new Error('failed');
      onDraft((await response.json()) as Draft);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-12"
        disabled={busy}
        onClick={() => setConsentOpen(true)}
      >
        {busy ? t('voice.working') : t('voice.button')}
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept="audio/*"
        className="hidden"
        aria-hidden
        onChange={() => void transcribe()}
      />
      {error ? <p className="text-destructive text-sm">{t('voice.error')}</p> : null}
      <ConfirmDialog
        open={consentOpen}
        title={t('voice.consentTitle')}
        description={t('voice.consentBody')}
        confirmLabel={t('voice.consentConfirm')}
        cancelLabel={t('voice.consentCancel')}
        onConfirm={() => {
          setConsentOpen(false);
          fileRef.current?.click();
        }}
        onCancel={() => setConsentOpen(false)}
      />
    </div>
  );
}
