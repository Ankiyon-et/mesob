'use client';

import {
  Button,
  ConfirmDialog,
  FoundationCard,
  Label,
  LanguageSwitcher,
  PasswordInput,
  ThemeToggle,
} from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { changePin, deleteEverything, MIN_PIN_LENGTH } from '../../access';
import { useAppStore } from '@/shared/app-state/store';
import { db } from '@/shared/storage/db';
import { InstallHint } from './install-hint';
import { useDiscreet } from '@/shared/lib/use-discreet';

const AUTOLOCK_KEY = 'cfg_autolock_ms';

export function SettingsScreen() {
  const t = useTranslations('settings');
  const [autoLock, setAutoLock] = useState<number>(120_000);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [confirmWipeFinal, setConfirmWipeFinal] = useState(false);
  const goTo = useAppStore((state) => state.goTo);
  const [discreet, setDiscreet] = useDiscreet();

  useEffect(() => {
    void db.settings.get(AUTOLOCK_KEY).then((row) => {
      const value = (row?.value as { ms?: number } | undefined)?.ms;
      if (typeof value === 'number') setAutoLock(value);
    });
  }, []);

  const saveAutoLock = async (ms: number) => {
    setAutoLock(ms);
    await db.settings.put({ key: AUTOLOCK_KEY, value: { ms } });
  };

  const submitPinChange = async () => {
    setPinMessage('');
    if (newPin.length < MIN_PIN_LENGTH) {
      setPinMessage(t('pin.tooShort'));
      return;
    }
    const ok = await changePin(oldPin, newPin);
    setPinMessage(ok ? t('pin.changed') : t('pin.wrongCurrent'));
    if (ok) {
      setOldPin('');
      setNewPin('');
    }
  };

  const wipeEverything = async () => {
    await deleteEverything();
    db.close();
    // Reset to a fresh-install disguise state without a reload navigation.
    goTo('home');
    window.location.replace(window.location.pathname);
  };

  return (
    <div className="flex flex-col gap-4">
      <FoundationCard title={t('language')}>
        <LanguageSwitcher />
      </FoundationCard>
      <FoundationCard title={t('theme')}>
        <ThemeToggle />
      </FoundationCard>

      <FoundationCard title={t('autoLock.title')}>
        <div className="flex gap-2">
          {(
            [
              { ms: 60_000, label: t('autoLock.minutes1') },
              { ms: 120_000, label: t('autoLock.minutes2') },
              { ms: 300_000, label: t('autoLock.minutes5') },
            ] as const
          ).map(({ ms, label }) => (
            <Button
              key={ms}
              type="button"
              variant={autoLock === ms ? 'default' : 'outline'}
              className="min-h-12 flex-1"
              onClick={() => void saveAutoLock(ms)}
            >
              {label}
            </Button>
          ))}
        </div>
      </FoundationCard>

      <FoundationCard title={t('pin.title')}>
        <div className="flex flex-col gap-3">
          <div>
            <Label htmlFor="old-pin">{t('pin.current')}</Label>
            <PasswordInput
              id="old-pin"
              inputMode="numeric"
              autoComplete="off"
              className="min-h-12"
              value={oldPin}
              onChange={(event) => setOldPin(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="new-pin">{t('pin.new')}</Label>
            <PasswordInput
              id="new-pin"
              inputMode="numeric"
              autoComplete="off"
              className="min-h-12"
              value={newPin}
              onChange={(event) => setNewPin(event.target.value)}
            />
          </div>
          {pinMessage ? <p className="text-muted-foreground text-sm">{pinMessage}</p> : null}
          <Button
            type="button"
            className="min-h-12"
            disabled={!oldPin || newPin.length < MIN_PIN_LENGTH}
            onClick={() => void submitPinChange()}
          >
            {t('pin.submit')}
          </Button>
        </div>
      </FoundationCard>

      <FoundationCard title={t('backup.title')}>
        <p className="text-muted-foreground mb-3 text-sm">{t('backup.body')}</p>
        <Button
          type="button"
          variant="outline"
          className="min-h-12 w-full"
          onClick={() => goTo('export')}
        >
          {t('backup.open')}
        </Button>
      </FoundationCard>

      <FoundationCard title={t('tools.title')}>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-12 w-full"
            onClick={() => goTo('safetyPlan')}
          >
            {t('tools.safetyPlan')}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-12 w-full"
            onClick={() => goTo('allies')}
          >
            {t('tools.allies')}
          </Button>
        </div>
      </FoundationCard>

      <FoundationCard title={t('help.title')}>
        <p className="text-muted-foreground text-sm whitespace-pre-wrap">{t('help.body')}</p>
      </FoundationCard>

      <FoundationCard title={t('discreet.title')}>
        <p className="text-muted-foreground mb-3 text-sm">{t('discreet.body')}</p>
        <Button
          type="button"
          variant={discreet ? 'default' : 'outline'}
          className="min-h-12 w-full"
          onClick={() => void setDiscreet(!discreet)}
        >
          {discreet ? t('discreet.on') : t('discreet.off')}
        </Button>
      </FoundationCard>

      <InstallHint />

      <FoundationCard title={t('danger.title')}>
        <p className="text-muted-foreground mb-3 text-sm">{t('danger.body')}</p>
        <Button
          type="button"
          variant="destructive"
          className="min-h-12 w-full"
          onClick={() => setConfirmWipe(true)}
        >
          {t('danger.button')}
        </Button>
      </FoundationCard>

      <ConfirmDialog
        open={confirmWipe}
        title={t('danger.confirm1Title')}
        description={t('danger.confirm1Body')}
        confirmLabel={t('danger.confirm1Button')}
        cancelLabel={t('danger.cancel')}
        destructive
        onConfirm={() => {
          setConfirmWipe(false);
          setConfirmWipeFinal(true);
        }}
        onCancel={() => setConfirmWipe(false)}
      />
      <ConfirmDialog
        open={confirmWipeFinal}
        title={t('danger.confirm2Title')}
        description={t('danger.confirm2Body')}
        confirmLabel={t('danger.confirm2Button')}
        cancelLabel={t('danger.cancel')}
        destructive
        onConfirm={() => void wipeEverything()}
        onCancel={() => setConfirmWipeFinal(false)}
      />
    </div>
  );
}
