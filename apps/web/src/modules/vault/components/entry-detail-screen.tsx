'use client';

import { Badge, Button, ChevronLeft } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { formatDate } from '@/shared/lib/format-date';
import { getEntry, loadMedia, verifyIntegrity, type VaultEntry } from '../lib/repo';
import { revokeBlobUrl, trackBlobUrl } from '../lib/media';

type MediaState = Readonly<{ photos: string[]; audios: string[] }>;

export function EntryDetailScreen({
  entryId,
  onBack,
}: Readonly<{ entryId: string; onBack: () => void }>) {
  const t = useTranslations('vault');
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
  const [entry, setEntry] = useState<VaultEntry | null | undefined>(undefined);
  const [integrity, setIntegrity] = useState<boolean | null>(null);
  const [media, setMedia] = useState<MediaState>({ photos: [], audios: [] });

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    void (async () => {
      const [found, check] = await Promise.all([getEntry(entryId), verifyIntegrity()]);
      if (cancelled) return;
      setEntry(found ?? null);
      setIntegrity(check.chainOk && check.payloadsOk);

      if (found) {
        const photos: string[] = [];
        const audios: string[] = [];
        for (const mediaId of found.payload.mediaIds ?? []) {
          const bytes = await loadMedia(mediaId);
          if (!bytes || cancelled) continue;
          // Photos are stored as JPEG bytes from the canvas pipeline; anything else is audio.
          const view = new Uint8Array(bytes);
          const isJpeg = view[0] === 0xff && view[1] === 0xd8;
          const blob = new Blob([bytes], { type: isJpeg ? 'image/jpeg' : 'audio/webm' });
          const url = trackBlobUrl(URL.createObjectURL(blob));
          urls.push(url);
          if (isJpeg) photos.push(url);
          else audios.push(url);
        }
        if (!cancelled) setMedia({ photos, audios });
      }
    })();
    return () => {
      cancelled = true;
      for (const url of urls) revokeBlobUrl(url);
    };
  }, [entryId]);

  if (entry === undefined) return null;

  if (entry === null) {
    return (
      <div className="flex flex-col gap-4">
        <Button variant="ghost" className="min-h-12 self-start" onClick={onBack}>
          <ChevronLeft aria-hidden className="size-5" />
          {t('entries.title')}
        </Button>
        <p className="text-muted-foreground">{t('detail.notFound')}</p>
      </div>
    );
  }

  const { payload } = entry;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" className="min-h-12" onClick={onBack}>
          <ChevronLeft aria-hidden className="size-5" />
          {t('entries.title')}
        </Button>
        <Button
          variant="secondary"
          className="min-h-12"
          onClick={() => goTo('editor', { id: entry.entryId })}
        >
          {t('detail.edit')}
        </Button>
      </div>

      <h1 className="text-foreground text-xl font-semibold">{payload.title}</h1>

      {integrity !== null ? (
        <div>
          <Badge variant={integrity ? 'success' : 'destructive'}>
            {integrity ? t('detail.integrityOk') : t('detail.integrityFailed')}
          </Badge>
          <p className="text-muted-foreground mt-1 text-xs">{t('detail.integrityNotice')}</p>
        </div>
      ) : null}

      <dl className="text-muted-foreground flex flex-col gap-1 text-sm">
        <div className="flex gap-2">
          <dt className="font-medium">
            {t('detail.when')}
            {':'}
          </dt>
          <dd>
            {payload.occurredAt ? formatDate(locale, payload.occurredAt) : '—'}
            {payload.occurredAtApproximate ? ` (${t('detail.approximate')})` : ''}
          </dd>
        </div>
        {payload.location ? (
          <div className="flex gap-2">
            <dt className="font-medium">
              {t('detail.where')}
              {':'}
            </dt>
            <dd>{payload.location}</dd>
          </div>
        ) : null}
      </dl>

      {payload.tags?.length ? (
        <div className="flex flex-wrap gap-2">
          {payload.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {t(`tags.${tag}`)}
            </Badge>
          ))}
        </div>
      ) : null}

      <p className="text-foreground text-sm leading-6 whitespace-pre-wrap">{payload.description}</p>

      {media.photos.map((url) => (
        // eslint-disable-next-line @next/next/no-img-element -- decrypted blob URLs cannot use next/image
        <img key={url} src={url} alt={t('detail.photo')} className="max-w-full rounded-md" />
      ))}
      {media.audios.map((url) => (
        <audio key={url} src={url} controls className="w-full" aria-label={t('detail.audio')} />
      ))}
    </div>
  );
}
