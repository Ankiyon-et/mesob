'use client';

import {
  AlertTriangle,
  ArrowRight,
  Badge,
  Button,
  Card,
  CardContent,
  Download,
  FileText,
  HeartHandshake,
  IconAction,
  PageHeader,
  Plus,
  Share2,
  Shield,
  Sparkles,
  Users,
} from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { listEntries, verifyIntegrity } from '../lib/repo';

export function VaultHomeScreen() {
  const t = useTranslations('vault');
  const tSettings = useTranslations('settings');
  const tReferral = useTranslations('referral');
  const goTo = useAppStore((state) => state.goTo);
  const mode = useAppStore((state) => state.mode);
  const [count, setCount] = useState<number | null>(null);
  const [integrity, setIntegrity] = useState<boolean | null>(null);

  useEffect(() => {
    void listEntries()
      .then((entries) => setCount(entries.length))
      .catch(() => setCount(0));
    void verifyIntegrity()
      .then((result) => setIntegrity(result.chainOk && result.payloadsOk))
      .catch(() => setIntegrity(null));
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('home.welcome')}
        description={count !== null ? t('home.entriesSummary', { count }) : undefined}
        actions={
          integrity !== null ? (
            <Badge variant={integrity ? 'success' : 'destructive'}>
              {integrity ? t('home.integrityOk') : t('home.integrityFailed')}
            </Badge>
          ) : null
        }
      />

      {mode === 'decoy' ? null : (
        <Card className="border-warning/40 bg-warning/10">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <AlertTriangle className="text-warning-foreground size-5 shrink-0" aria-hidden />
              <span className="text-foreground text-sm font-medium">{t('home.dangerNow')}</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="bg-card shrink-0"
              aria-label={t('home.dangerNow')}
              onClick={() => goTo('triage', { danger: true })}
            >
              <ArrowRight aria-hidden className="size-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <IconAction
          icon={<Plus aria-hidden />}
          label={t('home.newEntry')}
          onClick={() => goTo('editor')}
        />
        <IconAction
          icon={<FileText aria-hidden />}
          label={t('home.viewEntries')}
          description={count !== null ? t('entries.count', { count }) : undefined}
          onClick={() => goTo('entries')}
        />
        <IconAction
          icon={<HeartHandshake aria-hidden />}
          label={t('nav.triage')}
          onClick={() => goTo('triage')}
        />
        <IconAction
          icon={<Sparkles aria-hidden />}
          label={t('nav.assistant')}
          onClick={() => goTo('assistant')}
        />
        <IconAction
          icon={<Shield aria-hidden />}
          label={tSettings('tools.safetyPlan')}
          onClick={() => goTo('safetyPlan')}
        />
        <IconAction
          icon={<Users aria-hidden />}
          label={tSettings('tools.allies')}
          onClick={() => goTo('allies')}
        />
        <IconAction
          icon={<Share2 aria-hidden />}
          label={tReferral('intro.title')}
          onClick={() => goTo('referral')}
        />
        <IconAction
          icon={<Download aria-hidden />}
          label={tSettings('backup.title')}
          onClick={() => goTo('export')}
        />
      </div>
    </div>
  );
}
