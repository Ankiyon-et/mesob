'use client';

import {
  Badge,
  Button,
  ChevronRight,
  EmptyState,
  FileText,
  PageHeader,
  Paperclip,
  Plus,
  Skeleton,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { formatDate } from '@/shared/lib/format-date';
import { useDiscreet } from '@/shared/lib/use-discreet';
import { EntryDetailScreen } from './entry-detail-screen';
import { listEntries, type VaultEntry } from '../lib/repo';

export function EntriesScreen() {
  const t = useTranslations('vault');
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
  const [discreet] = useDiscreet();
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
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('entries.title')}
        description={
          entries !== null && entries.length > 0
            ? t('entries.count', { count: entries.length })
            : undefined
        }
        actions={
          <Button onClick={() => goTo('editor')}>
            <Plus aria-hidden className="size-5" />
            {t('entries.newEntry')}
          </Button>
        }
      />

      {entries === null ? (
        <div className="flex flex-col gap-2" aria-label={t('home.integrityChecking')}>
          <Skeleton className="h-18 w-full rounded-xl" />
          <Skeleton className="h-18 w-full rounded-xl" />
          <Skeleton className="h-18 w-full rounded-xl" />
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title={t('entries.empty')}
          description={t('entries.emptyHint')}
          action={
            <Button variant="secondary" onClick={() => goTo('editor')}>
              <Plus aria-hidden className="size-5" />
              {t('entries.newEntry')}
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          {entries.map((entry) => {
            const mediaCount = entry.payload.mediaIds?.length ?? 0;
            return (
              <li key={entry.recordId}>
                <button
                  type="button"
                  className="border-border bg-card hover:border-primary/40 hover:bg-accent/30 flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left shadow-2xs transition-colors"
                  onClick={() => setOpenId(entry.entryId)}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-sm font-semibold">
                      {discreet ? t('detail.title') : entry.payload.title || t('detail.title')}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {formatDate(locale, entry.createdAt)}
                    </p>
                    {!discreet && entry.payload.tags?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.payload.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {t(`tags.${tag}`)}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="text-muted-foreground flex shrink-0 items-center gap-2">
                    {mediaCount > 0 ? (
                      <Badge variant="outline" className="gap-1">
                        <Paperclip aria-hidden className="size-3.5" />
                        <span>{mediaCount}</span>
                      </Badge>
                    ) : null}
                    <ChevronRight aria-hidden className="size-4" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
