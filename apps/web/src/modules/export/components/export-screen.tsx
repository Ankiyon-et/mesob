'use client';

import { Button, ConfirmDialog, Label, PasswordInput } from '@bruh/ui';
import { Download, Printer, Upload } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { listEntries, loadMedia, type VaultEntry } from '../../vault';
import { MIN_PIN_LENGTH } from '../../access';
import { download } from '@/shared/lib/download';
import {
  createBackup,
  importBackup,
  MIN_PASSPHRASE_LENGTH,
  type ImportResult,
} from '../lib/backup';
import { buildSummaryHtml, printSummary, type SummaryMedia } from '../lib/summary';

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
  const [includeMedia, setIncludeMedia] = useState(false);

  const importFileRef = useRef<HTMLInputElement>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPass, setImportPass] = useState('');
  const [importPin, setImportPin] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [confirmImport, setConfirmImport] = useState(false);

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

  const doImport = async () => {
    if (!importFile) return;
    setBusy(true);
    try {
      const json = await importFile.text();
      const result = await importBackup(json, importPass, importPin);
      setImportResult(result);
      if (result === 'ok') {
        setImportFile(null);
        setImportPass('');
        setImportPin('');
        if (importFileRef.current) importFileRef.current.value = '';
      }
    } finally {
      setBusy(false);
      setConfirmImport(false);
    }
  };

  const collectMedia = async (chosen: readonly VaultEntry[]): Promise<SummaryMedia> => {
    const media = new Map<string, { url: string; kind: 'image' | 'audio' }[]>();
    for (const entry of chosen) {
      const items: { url: string; kind: 'image' | 'audio' }[] = [];
      for (const mediaId of entry.payload.mediaIds ?? []) {
        const bytes = await loadMedia(mediaId);
        if (!bytes) continue;
        const view = new Uint8Array(bytes);
        const isJpeg = view[0] === 0xff && view[1] === 0xd8;
        const mime = isJpeg ? 'image/jpeg' : 'audio/webm';
        let binary = '';
        for (let i = 0; i < view.length; i += 0x8000) {
          binary += String.fromCharCode(...view.subarray(i, i + 0x8000));
        }
        items.push({
          url: `data:${mime};base64,${btoa(binary)}`,
          kind: isJpeg ? 'image' : 'audio',
        });
      }
      if (items.length > 0) media.set(entry.entryId, items);
    }
    return media;
  };

  const buildSelected = async () => {
    const chosen = entries.filter((entry) => selected.has(entry.entryId));
    const media = includeMedia ? await collectMedia(chosen) : undefined;
    return buildSummaryHtml(chosen, locale, summaryLabels(), media);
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
        <PasswordInput
          id="backup-pass"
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
        <h2 className="text-foreground text-lg font-medium">{t('import.title')}</h2>
        <p className="text-muted-foreground text-sm leading-6">{t('import.description')}</p>
        <div>
          <Label htmlFor="import-file">{t('import.file')}</Label>
          <input
            ref={importFileRef}
            id="import-file"
            type="file"
            accept=".hh,.json,application/json"
            className="block min-h-12 w-full text-sm"
            onChange={(event) => {
              setImportFile(event.target.files?.[0] ?? null);
              setImportResult(null);
            }}
          />
        </div>
        <div>
          <Label htmlFor="import-pass">{t('import.passphrase')}</Label>
          <PasswordInput
            id="import-pass"
            value={importPass}
            autoComplete="off"
            onChange={(event) => setImportPass(event.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="import-pin">{t('import.pin')}</Label>
          <PasswordInput
            id="import-pin"
            inputMode="numeric"
            value={importPin}
            autoComplete="off"
            onChange={(event) => setImportPin(event.target.value)}
          />
        </div>
        {importResult ? (
          <p
            role="status"
            className={importResult === 'ok' ? 'text-success text-sm' : 'text-destructive text-sm'}
          >
            {t(`import.${importResult}`)}
          </p>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          className="min-h-12"
          disabled={
            busy || !importFile || importPass.length < 1 || importPin.length < MIN_PIN_LENGTH
          }
          onClick={() => setConfirmImport(true)}
        >
          <Upload aria-hidden className="size-5" />
          {t('import.button')}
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
            <label className="text-foreground flex min-h-12 items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-5"
                checked={includeMedia}
                onChange={(event) => setIncludeMedia(event.target.checked)}
              />
              {t('summary.includeMedia')}
            </label>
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
        open={confirmImport}
        title={t('import.title')}
        description={t('import.description')}
        confirmLabel={t('confirm.continue')}
        cancelLabel={tCommon('actions.cancel')}
        onConfirm={() => void doImport()}
        onCancel={() => setConfirmImport(false)}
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
