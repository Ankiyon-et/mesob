'use client';

import { Button, ConfirmDialog, Input, Label } from '@bruh/ui';
import { Download, Printer } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { listEntries, type VaultEntry } from '../../vault';
import { download } from '@/shared/lib/download';
import { createBackup, MIN_PASSPHRASE_LENGTH } from '../lib/backup';
import { buildSummaryHtml, printSummary } from '../lib/summary';

export function ExportScreen() {
  const t = useTranslations('export');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [passphrase, setPassphrase] = useState('');
  const [confirmBackup, setConfirmBackup] = useState(false);
  const [backupDone, setBackupDone] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);

  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmSummary, setConfirmSummary] = useState<null | 'print' | 'download'>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void listEntries()
      .then(setEntries)
      .catch(() => setEntries([]));
  }, []);

  const doBackup = async () => {
    setBusy(true);
    setBackupError(null);
    try {
      const json = await createBackup(passphrase);
      download(new Blob([json], { type: 'application/json' }), `birr-notes-backup.hh`);
      setBackupDone(true);
      setPassphrase('');
    } catch {
      setBackupError(t('backup.tooShort'));
    } finally {
      setBusy(false);
      setConfirmBackup(false);
    }
  };

  const summaryLabels = () => ({
    title: t('summary.docTitle'),
    entry: t('summary.entry'),
    date: t('summary.date'),
    hash: t('summary.hash'),
    integrityOk: t('summary.integrityOk'),
    integrityFailed: t('summary.integrityFailed'),
    chainHead: t('summary.chainHead'),
    footer: t('summary.footer'),
  });

  const buildSelected = async () => {
    const chosen = entries.filter((entry) => selected.has(entry.entryId));
    return buildSummaryHtml(chosen, locale, summaryLabels());
  };

  const doSummary = async (mode: 'print' | 'download') => {
    setBusy(true);
    try {
      const html = await buildSelected();
      if (mode === 'print') {
        if (!printSummary(html)) {
          download(new Blob([html], { type: 'text/html' }), 'summary.html');
        }
      } else {
        download(new Blob([html], { type: 'text/html' }), 'summary.html');
      }
    } finally {
      setBusy(false);
      setConfirmSummary(null);
    }
  };

  const toggle = (entryId: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(entryId)) next.delete(entryId);
      else next.add(entryId);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <h1 className="text-foreground text-xl font-semibold">{t('title')}</h1>

      <section className="border-border flex flex-col gap-3 rounded-lg border p-4">
        <h2 className="text-foreground text-lg font-medium">{t('backup.title')}</h2>
        <p className="text-muted-foreground text-sm leading-6">{t('backup.description')}</p>
        <Label htmlFor="backup-pass">{t('backup.passphrase')}</Label>
        <Input
          id="backup-pass"
          type="password"
          value={passphrase}
          autoComplete="off"
          onChange={(event) => {
            setPassphrase(event.target.value);
            setBackupDone(false);
          }}
        />
        {backupError ? (
          <p role="alert" className="text-destructive text-sm">
            {backupError}
          </p>
        ) : null}
        {backupDone ? <p className="text-success text-sm">{t('backup.created')}</p> : null}
        <Button
          className="min-h-12"
          disabled={busy || passphrase.length < MIN_PASSPHRASE_LENGTH}
          onClick={() => setConfirmBackup(true)}
        >
          <Download aria-hidden className="size-5" />
          {t('backup.create')}
        </Button>
      </section>

      <section className="border-border flex flex-col gap-3 rounded-lg border p-4">
        <h2 className="text-foreground text-lg font-medium">{t('summary.title')}</h2>
        <p className="text-muted-foreground text-sm leading-6">{t('summary.description')}</p>

        {entries.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t('summary.empty')}</p>
        ) : (
          <>
            <fieldset className="flex flex-col gap-2">
              <legend className="text-foreground text-sm font-medium">{t('summary.select')}</legend>
              {entries.map((entry) => (
                <label
                  key={entry.entryId}
                  className="text-foreground flex min-h-12 items-center gap-3 text-sm"
                >
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={selected.has(entry.entryId)}
                    onChange={() => toggle(entry.entryId)}
                  />
                  {entry.payload.title || t('summary.entry')}
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                className="min-h-12"
                disabled={busy || selected.size === 0}
                onClick={() => setConfirmSummary('print')}
              >
                <Printer aria-hidden className="size-5" />
                {t('summary.print')}
              </Button>
              <Button
                variant="secondary"
                className="min-h-12"
                disabled={busy || selected.size === 0}
                onClick={() => setConfirmSummary('download')}
              >
                <Download aria-hidden className="size-5" />
                {t('summary.download')}
              </Button>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={confirmBackup}
        title={t('confirm.title')}
        description={t('confirm.encrypted')}
        confirmLabel={t('confirm.continue')}
        cancelLabel={tCommon('actions.cancel')}
        onConfirm={() => void doBackup()}
        onCancel={() => setConfirmBackup(false)}
      />
      <ConfirmDialog
        open={confirmSummary !== null}
        title={t('confirm.title')}
        description={t('confirm.readable')}
        confirmLabel={t('confirm.continue')}
        cancelLabel={tCommon('actions.cancel')}
        onConfirm={() => {
          if (confirmSummary) void doSummary(confirmSummary);
        }}
        onCancel={() => setConfirmSummary(null)}
      />
    </div>
  );
}
