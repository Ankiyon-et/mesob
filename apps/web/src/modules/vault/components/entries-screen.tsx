'use client';

import { Button, EmptyState, FileText, Image as ImageIcon, Mic, Plus } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { formatDate } from '@/shared/lib/format-date';
import { EntryDetailScreen } from './entry-detail-screen';
import { listEntries, type VaultEntry } from '../lib/repo';

export function EntriesScreen() {
  const t = useTranslations('vault');
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
  const [entries, setEntries] = useState<VaultEntry[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    listEntries()
      .then(setEntries)
      .catch(() => setEntries([]));
  }, []);

  useEffect(refresh, [refresh]);

  if (openId) {
    return (
      <EntryDetailScreen
        entryId={openId}
        onBack={() => {
          setOpenId(null);
          refresh();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-foreground text-xl font-semibold">{t('entries.title')}</h1>
        <Button className="min-h-12" onClick={() => goTo('editor')}>
          <Plus aria-hidden className="size-5" />
          {t('entries.newEntry')}
        </Button>
      </div>

      {entries === null ? (
        <p className="text-muted-foreground text-sm">{t('home.integrityChecking')}</p>
      ) : entries.length === 0 ? (
        <EmptyState title={t('entries.empty')} description={t('entries.emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li key={entry.recordId}>
              <button
                type="button"
                className="border-border hover:bg-accent flex min-h-14 w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left"
                onClick={() => setOpenId(entry.entryId)}
              >
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">
                    {entry.payload.title || t('detail.title')}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatDate(locale, entry.createdAt)}
                  </p>
                </div>
                <span className="text-muted-foreground flex items-center gap-2">
                  {(entry.payload.mediaIds?.length ?? 0) > 0 ? (
                    <>
                      <ImageIcon aria-hidden className="size-4" />
                      <Mic aria-hidden className="size-4" />
                    </>
                  ) : (
                    <FileText aria-hidden className="size-4" />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
