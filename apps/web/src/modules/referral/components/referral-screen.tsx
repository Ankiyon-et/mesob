'use client';

import { encryptForOrg } from '@bruh/crypto';
import { Button, FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { listEntries, type VaultEntry } from '../../vault';
import { useAppStore } from '@/shared/app-state/store';

type Org = Readonly<{ id: string; name: string; publicKeyJwk: string }>;

type Stage = 'pick-org' | 'pick-entries' | 'preview' | 'sending' | 'done' | 'error';

export function ReferralScreen() {
  const t = useTranslations('referral');
  const goTo = useAppStore((state) => state.goTo);
  const [stage, setStage] = useState<Stage>('pick-org');
  const [orgs, setOrgs] = useState<readonly Org[]>([]);
  const [org, setOrg] = useState<Org | null>(null);
  const [entries, setEntries] = useState<readonly VaultEntry[]>([]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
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
    setStage('sending');
    try {
      const payload = {
        sharedAt: new Date().toISOString(),
        entries: chosen.map((entry) => ({
          createdAt: entry.createdAt,
          title: entry.payload.title,
          description: entry.payload.description,
          tags: entry.payload.tags,
        })),
      };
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
      <FoundationCard title={t('offline.title')}>
        <p className="text-muted-foreground text-sm">{t('offline.body')}</p>
      </FoundationCard>
    );
  }

  if (stage === 'pick-org') {
    return (
      <div className="flex flex-col gap-4">
        <FoundationCard title={t('intro.title')}>
          <p className="text-muted-foreground text-sm">{t('intro.body')}</p>
        </FoundationCard>
        {orgs.length === 0 ? (
          <FoundationCard title={t('noOrgs.title')}>
            <p className="text-muted-foreground text-sm">{t('noOrgs.body')}</p>
          </FoundationCard>
        ) : (
          orgs.map((item) => (
            <Button
              key={item.id}
              type="button"
              variant="outline"
              className="min-h-12 w-full justify-start"
              onClick={() => {
                setOrg(item);
                setStage('pick-entries');
              }}
            >
              {item.name}
            </Button>
          ))
        )}
      </div>
    );
  }

  if (stage === 'pick-entries') {
    return (
      <div className="flex flex-col gap-4">
        <FoundationCard title={t('pick.title')}>
          <div className="flex flex-col gap-2">
            {entries.map((entry) => (
              <label key={entry.entryId} className="flex min-h-12 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={selected.has(entry.entryId)}
                  onChange={() => toggle(entry.entryId)}
                  className="size-5"
                />
                <span className="line-clamp-1">{entry.payload.title}</span>
              </label>
            ))}
            {entries.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t('pick.empty')}</p>
            ) : null}
          </div>
        </FoundationCard>
        <Button
          type="button"
          className="min-h-12"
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
      <div className="flex flex-col gap-4">
        <FoundationCard title={t('preview.title')}>
          <p className="text-muted-foreground mb-3 text-sm">
            {t('preview.body', { org: org?.name ?? '' })}
          </p>
          {chosen.map((entry) => (
            <div key={entry.entryId} className="border-border mb-2 rounded-md border p-3">
              <p className="text-sm font-medium">{entry.payload.title}</p>
              <p className="text-muted-foreground text-xs">{entry.createdAt}</p>
              {entry.payload.description ? (
                <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
                  {entry.payload.description}
                </p>
              ) : null}
            </div>
          ))}
        </FoundationCard>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            className="min-h-12"
            onClick={() => setStage('pick-entries')}
          >
            {t('preview.back')}
          </Button>
          <Button type="button" className="min-h-12 flex-1" onClick={() => void send()}>
            {t('preview.confirm')}
          </Button>
        </div>
      </div>
    );
  }

  if (stage === 'sending') {
    return (
      <FoundationCard title={t('sending.title')}>
        <p className="text-muted-foreground text-sm">{t('sending.body')}</p>
      </FoundationCard>
    );
  }

  if (stage === 'error') {
    return (
      <FoundationCard title={t('error.title')}>
        <p className="text-muted-foreground mb-3 text-sm">{t('error.body')}</p>
        <Button
          type="button"
          variant="outline"
          className="min-h-12"
          onClick={() => setStage('preview')}
        >
          {t('error.retry')}
        </Button>
      </FoundationCard>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <FoundationCard title={t('done.title')}>
        <p className="text-muted-foreground mb-3 text-sm">{t('done.body')}</p>
        <p className="text-center font-mono text-3xl tracking-widest">{caseCode}</p>
        <p className="text-muted-foreground mt-3 text-sm">{t('done.instructions')}</p>
      </FoundationCard>
      <Button type="button" variant="outline" className="min-h-12" onClick={() => goTo('home')}>
        {t('done.close')}
      </Button>
    </div>
  );
}
