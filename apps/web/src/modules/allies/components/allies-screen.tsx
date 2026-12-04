'use client';

import { Button, ConfirmDialog, FoundationCard, Input, Label, Phone, Trash } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { deleteEnvelope, listEnvelopes, writeEnvelope } from '../../vault';

type AllyPayload = Readonly<{
  allyId: string;
  name: string;
  phone: string;
  phrase: Record<string, string>;
}>;

const defaultPhrases: Record<string, Record<string, string>> = {
  en: {
    en: 'Can you bring the spices today?',
    am: 'ዛሬ ቅመሞችን ማምጣት ትችላለህ?',
    om: "Har'a imimmaan naaf fiduu dandeessaa?",
  },
  am: {
    en: 'Can you bring the spices today?',
    am: 'ዛሬ ቅመሞችን ማምጣት ትችላለህ?',
    om: "Har'a imimmaan naaf fiduu dandeessaa?",
  },
  om: {
    en: 'Can you bring the spices today?',
    am: 'ዛሬ ቅመሞችን ማምጣት ትችላለህ?',
    om: "Har'a imimmaan naaf fiduu dandeessaa?",
  },
};

type AllyEntry = Readonly<{ recordId: string; payload: AllyPayload }>;

export function AlliesScreen() {
  const t = useTranslations('allies');
  const locale = useLocale();
  const [allies, setAllies] = useState<readonly AllyEntry[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    listEnvelopes<AllyPayload>('ally')
      .then((entries) => {
        // keep latest version per allyId
        const latest = new Map<string, AllyEntry>();
        for (const entry of entries) {
          const existing = latest.get(entry.payload.allyId);
          if (!existing || existing.recordId < entry.recordId)
            latest.set(entry.payload.allyId, entry);
        }
        setAllies([...latest.values()]);
        setLoading(false);
      })
      .catch(() => {
        setAllies([]);
        setLoading(false);
      });
  }, []);

  useEffect(reload, [reload]);

  const add = async () => {
    setError('');
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedPhone) return;
    if (allies.length >= 5) {
      setError(t('errors.maxReached'));
      return;
    }
    const phrases = defaultPhrases.en ?? {};
    await writeEnvelope<AllyPayload>('ally', {
      allyId: globalThis.crypto.randomUUID(),
      name: trimmedName,
      phone: trimmedPhone,
      phrase: phrase.trim() ? { ...phrases, [locale]: phrase.trim() } : { ...phrases },
    });
    setName('');
    setPhone('');
    setPhrase('');
    reload();
  };

  const confirmDelete = async () => {
    if (deleteTarget) await deleteEnvelope(deleteTarget);
    setDeleteTarget(null);
    reload();
  };

  if (loading) return <div className="min-h-40" aria-hidden />;

  return (
    <div className="flex flex-col gap-4">
      <FoundationCard title={t('intro.title')}>
        <p className="text-muted-foreground text-sm">{t('intro.body')}</p>
      </FoundationCard>

      {allies.map((ally) => {
        const phraseText = ally.payload.phrase[locale] ?? ally.payload.phrase.en ?? '';
        return (
          <FoundationCard key={ally.recordId} title={ally.payload.name}>
            <p className="text-muted-foreground mb-1 text-sm">{ally.payload.phone}</p>
            <p className="mb-3 text-sm italic">
              {'“'}
              {phraseText}
              {'”'}
            </p>
            <div className="flex gap-2">
              <a
                href={`sms:${ally.payload.phone}?body=${encodeURIComponent(phraseText)}`}
                className="bg-primary text-primary-foreground flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium"
              >
                <Phone aria-hidden className="size-5" />
                {t('sendSms')}
              </a>
              <Button
                type="button"
                variant="ghost"
                className="min-h-12"
                aria-label={t('delete')}
                onClick={() => setDeleteTarget(ally.recordId)}
              >
                <Trash aria-hidden className="size-5" />
              </Button>
            </div>
          </FoundationCard>
        );
      })}

      {allies.length < 5 ? (
        <FoundationCard title={t('add.title')}>
          <div className="flex flex-col gap-3">
            <div>
              <Label htmlFor="ally-name">{t('add.name')}</Label>
              <Input
                id="ally-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="min-h-12"
                autoComplete="off"
              />
            </div>
            <div>
              <Label htmlFor="ally-phone">{t('add.phone')}</Label>
              <Input
                id="ally-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="min-h-12"
                inputMode="tel"
                autoComplete="off"
              />
            </div>
            <div>
              <Label htmlFor="ally-phrase">{t('add.phrase')}</Label>
              <Input
                id="ally-phrase"
                value={phrase}
                onChange={(event) => setPhrase(event.target.value)}
                placeholder={defaultPhrases.en?.[locale] ?? ''}
                className="min-h-12"
                autoComplete="off"
              />
            </div>
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
            <Button
              type="button"
              className="min-h-12"
              disabled={!name.trim() || !phone.trim()}
              onClick={() => void add()}
            >
              {t('add.submit')}
            </Button>
          </div>
        </FoundationCard>
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t('confirmDelete.title')}
        description={t('confirmDelete.body')}
        confirmLabel={t('confirmDelete.confirm')}
        cancelLabel={t('confirmDelete.cancel')}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
