'use client';

import { Badge, Button, Card, CardContent, PageHeader } from '@bruh/ui';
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
        <PageHeader title={t('detail.title')} backLabel={t('entries.title')} onBack={onBack} />
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">{t('detail.notFound')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { payload } = entry;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={payload.title || t('detail.title')}
        backLabel={t('entries.title')}
        onBack={onBack}
        actions={
          <Button
            variant="secondary"
            size="md"
            onClick={() => goTo('editor', { id: entry.entryId })}
          >
            {t('detail.edit')}
          </Button>
        }
      />

      {integrity !== null ? (
        <div className="flex flex-col items-start gap-1">
          <Badge variant={integrity ? 'success' : 'destructive'}>
            {integrity ? t('detail.integrityOk') : t('detail.integrityFailed')}
          </Badge>
          <p className="text-muted-foreground text-xs">{t('detail.integrityNotice')}</p>
        </div>
      ) : null}

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <dl className="text-muted-foreground flex flex-col gap-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="text-foreground font-medium">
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
                <dt className="text-foreground font-medium">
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

          {payload.description ? (
            <p className="text-foreground text-sm leading-7 whitespace-pre-wrap">
              {payload.description}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {media.photos.map((url) => (
        <Card key={url} className="overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- decrypted blob URLs cannot use next/image */}
          <img src={url} alt={t('detail.photo')} className="max-w-full" />
        </Card>
      ))}
      {media.audios.map((url) => (
        <Card key={url}>
          <CardContent className="pt-6">
            <audio src={url} controls className="w-full" aria-label={t('detail.audio')} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
