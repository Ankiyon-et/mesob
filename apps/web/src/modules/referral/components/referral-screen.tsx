'use client';

import { encryptForOrg } from '@bruh/crypto';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckCircle2,
  ChevronRight,
  EmptyState,
  PageHeader,
  Share2,
  Skeleton,
  StepDots,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { formatDate } from '@/shared/lib/format-date';
import { listEntries, loadMedia, type VaultEntry } from '../../vault';
import { useAppStore } from '@/shared/app-state/store';
import { mediaBytesToDataUrl } from '@/shared/lib/media';

type Org = Readonly<{ id: string; name: string; publicKeyJwk: string }>;

type Stage = 'pick-org' | 'pick-entries' | 'preview' | 'sending' | 'done' | 'error';

const MAX_MEDIA_BYTES = 8 * 1024 * 1024;

export function ReferralScreen() {
  const t = useTranslations('referral');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
  const [stage, setStage] = useState<Stage>('pick-org');
  const [orgs, setOrgs] = useState<readonly Org[]>([]);
  const [org, setOrg] = useState<Org | null>(null);
  const [entries, setEntries] = useState<readonly VaultEntry[]>([]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [includeMedia, setIncludeMedia] = useState(false);
  const [mediaTooLarge, setMediaTooLarge] = useState(false);
  const [caseCode, setCaseCode] = useState('');
  const [online] = useState(() => typeof navigator === 'undefined' || navigator.onLine);

  useEffect(() => {
    if (!online) return;
    fetch('/api/orgs')
      .then((res) => (res.ok ? res.json() : { orgs: [] }))
      .then((body: { orgs: Org[] }) => setOrgs(body.orgs))
      .catch(() => setOrgs([]));
  }, [online]);

  const loadEntries = useCallback(() => {
    listEntries()
      .then(setEntries)
      .catch(() => setEntries([]));
  }, []);

  useEffect(() => {
    if (stage === 'pick-entries') loadEntries();
  }, [stage, loadEntries]);

  const toggle = (entryId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(entryId)) {
        next.delete(entryId);
      } else {
        next.add(entryId);
      }
      return next;
    });
  };

  const chosen = entries.filter((entry) => selected.has(entry.entryId));

  const send = async () => {
    if (!org) return;
    setMediaTooLarge(false);
    try {
      let mediaBytes = 0;
      const entries = await Promise.all(
        chosen.map(async (entry) => {
          const item: {
            createdAt: string;
            title: string;
            description?: string;
            tags?: readonly string[];
            media?: readonly { kind: 'image' | 'audio'; dataUrl: string }[];
          } = {
            createdAt: entry.createdAt,
            title: entry.payload.title,
            description: entry.payload.description,
            tags: entry.payload.tags,
          };
          if (includeMedia) {
            const media: { kind: 'image' | 'audio'; dataUrl: string }[] = [];
            for (const mediaId of entry.payload.mediaIds ?? []) {
              const bytes = await loadMedia(mediaId);
              if (!bytes) continue;
              mediaBytes += bytes.byteLength;
              media.push(mediaBytesToDataUrl(bytes));
            }
            if (media.length > 0) item.media = media;
          }
          return item;
        }),
      );
      if (mediaBytes > MAX_MEDIA_BYTES) {
        setMediaTooLarge(true);
        return;
      }
      setStage('sending');
      const payload = { sharedAt: new Date().toISOString(), entries };
      const plaintext = new TextEncoder().encode(JSON.stringify(payload));
      const encrypted = await encryptForOrg(org.publicKeyJwk, plaintext);
      const response = await fetch('/api/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId: org.id, ...encrypted }),
      });
      if (!response.ok) throw new Error('send failed');
      const body = (await response.json()) as { caseCode: string };
      setCaseCode(body.caseCode);
      setStage('done');
    } catch {
      setStage('error');
    }
  };

  if (!online) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t('intro.title')}
          backLabel={tCommon('actions.back')}
          onBack={() => goTo('home')}
        />
        <EmptyState icon={<Share2 />} title={t('offline.title')} description={t('offline.body')} />
      </div>
    );
  }

  if (stage === 'pick-org') {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t('intro.title')}
          description={t('intro.body')}
          backLabel={tCommon('actions.back')}
          onBack={() => goTo('home')}
        />
        <StepDots total={3} current={1} label={t('intro.title')} />
        {orgs.length === 0 ? (
          <EmptyState icon={<Share2 />} title={t('noOrgs.title')} description={t('noOrgs.body')} />
        ) : (
          <div className="flex flex-col gap-2.5">
            {orgs.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant="outline"
                className="min-h-13 w-full justify-between px-4 text-left"
                onClick={() => {
                  setOrg(item);
                  setStage('pick-entries');
                }}
              >
                <span className="font-medium">{item.name}</span>
                <ChevronRight aria-hidden className="text-muted-foreground size-4 shrink-0" />
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (stage === 'pick-entries') {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t('pick.title')}
          description={org?.name}
          backLabel={tCommon('actions.back')}
          onBack={() => setStage('pick-org')}
        />
        <StepDots total={3} current={2} label={t('intro.title')} />
        <Card>
          <CardContent className="flex flex-col gap-2 pt-6">
            {entries.map((entry) => (
              <label
                key={entry.entryId}
                className="hover:bg-accent/40 flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm"
              >
                <Checkbox
                  checked={selected.has(entry.entryId)}
                  onChange={() => toggle(entry.entryId)}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate font-medium">{entry.payload.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {formatDate(locale, entry.createdAt)}
                  </p>
                </div>
              </label>
            ))}
            {entries.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t('pick.empty')}</p>
            ) : null}
            <label className="border-border mt-2 flex min-h-12 cursor-pointer items-center gap-3 border-t pt-3 text-sm">
              <Checkbox
                checked={includeMedia}
                onChange={(event) => setIncludeMedia(event.target.checked)}
              />
              <span>{t('pick.includeMedia')}</span>
            </label>
          </CardContent>
        </Card>
        <Button
          type="button"
          className="min-h-12 font-semibold"
          disabled={selected.size === 0}
          onClick={() => setStage('preview')}
        >
          {t('pick.continue')}
        </Button>
      </div>
    );
  }

  if (stage === 'preview') {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t('preview.title')}
          description={t('preview.body', { org: org?.name ?? '' })}
          backLabel={t('preview.back')}
          onBack={() => setStage('pick-entries')}
        />
        <StepDots total={3} current={3} label={t('intro.title')} />
        <div className="flex flex-col gap-3">
          {chosen.map((entry) => (
            <Card key={entry.entryId}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{entry.payload.title}</CardTitle>
                <CardDescription>{formatDate(locale, entry.createdAt)}</CardDescription>
              </CardHeader>
              {entry.payload.description ? (
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-6 whitespace-pre-wrap">
                    {entry.payload.description}
                  </p>
                </CardContent>
              ) : null}
            </Card>
          ))}
          {includeMedia ? (
            <p className="text-muted-foreground text-sm">{t('preview.mediaNote')}</p>
          ) : null}
          {mediaTooLarge ? <p className="text-destructive text-sm">{t('error.tooLarge')}</p> : null}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={() => setStage('pick-entries')}
          >
            {t('preview.back')}
          </Button>
          <Button
            type="button"
            className="min-h-12 flex-1 font-semibold"
            onClick={() => void send()}
          >
            {t('preview.confirm')}
          </Button>
        </div>
      </div>
    );
  }

  if (stage === 'sending') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('sending.title')}</CardTitle>
          <CardDescription>{t('sending.body')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-3 w-full rounded-full" />
        </CardContent>
      </Card>
    );
  }

  if (stage === 'error') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('error.title')}</CardTitle>
          <CardDescription>{t('error.body')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="outline"
            className="min-h-12 w-full"
            onClick={() => setStage('preview')}
          >
            {t('error.retry')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Card className="border-success/40">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-success size-5 shrink-0" aria-hidden />
            <CardTitle>{t('done.title')}</CardTitle>
          </div>
          <CardDescription>{t('done.body')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="bg-muted flex items-center justify-center rounded-xl py-5">
            <Badge variant="outline" className="px-4 py-2 font-mono text-2xl tracking-widest">
              {caseCode}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm leading-6">{t('done.instructions')}</p>
        </CardContent>
      </Card>
      <Button type="button" variant="secondary" className="min-h-12" onClick={() => goTo('home')}>
        {t('done.close')}
      </Button>
    </div>
  );
}
