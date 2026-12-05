'use client';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  Input,
  Label,
  PageHeader,
  Phone,
  Skeleton,
  Trash,
  Users,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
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
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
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

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('intro.title')}
        description={t('intro.body')}
        backLabel={tCommon('actions.back')}
        onBack={() => goTo('home')}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-3">
          {allies.length === 0 ? (
            <EmptyState icon={<Users />} title={t('list.empty')} />
          ) : (
            allies.map((ally) => {
              const phraseText = ally.payload.phrase[locale] ?? ally.payload.phrase.en ?? '';
              return (
                <Card key={ally.recordId}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-lg">{ally.payload.name}</CardTitle>
                        <CardDescription className="font-mono tabular-nums">
                          {ally.payload.phone}
                        </CardDescription>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t('delete')}
                        onClick={() => setDeleteTarget(ally.recordId)}
                      >
                        <Trash aria-hidden className="size-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="border-border bg-muted/40 text-foreground rounded-lg border px-3 py-2 text-sm italic">
                      {'“'}
                      {phraseText}
                      {'”'}
                    </p>
                    <a
                      href={`sms:${ally.payload.phone}?body=${encodeURIComponent(phraseText)}`}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors"
                    >
                      <Phone aria-hidden className="size-4" />
                      {t('sendSms')}
                    </a>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {allies.length < 5 ? (
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('add.title')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ally-name">{t('add.name')}</Label>
                <Input
                  id="ally-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ally-phone">{t('add.phone')}</Label>
                <Input
                  id="ally-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  inputMode="tel"
                  autoComplete="off"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ally-phrase">{t('add.phrase')}</Label>
                <Input
                  id="ally-phrase"
                  value={phrase}
                  onChange={(event) => setPhrase(event.target.value)}
                  placeholder={defaultPhrases.en?.[locale] ?? ''}
                  autoComplete="off"
                />
              </div>
              {error ? <p className="text-destructive text-sm">{error}</p> : null}
              <Button
                type="button"
                className="mt-1 min-h-12"
                disabled={!name.trim() || !phone.trim()}
                onClick={() => void add()}
              >
                {t('add.submit')}
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t('confirmDelete.title')}
        description={t('confirmDelete.body')}
        confirmLabel={t('confirmDelete.confirm')}
        cancelLabel={t('confirmDelete.cancel')}
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
