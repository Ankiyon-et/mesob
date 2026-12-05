'use client';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChevronRight,
  ConfirmDialog,
  Download,
  Label,
  LanguageSwitcher,
  PageHeader,
  PasswordInput,
  Shield,
  ThemeToggle,
  Users,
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
    <div className="flex flex-col gap-4 pb-6">
      <PageHeader title={t('page.title')} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('language')}</CardTitle>
          </CardHeader>
          <CardContent>
            <LanguageSwitcher />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('theme')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ThemeToggle />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('autoLock.title')}</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('pin.title')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="old-pin">{t('pin.current')}</Label>
              <PasswordInput
                id="old-pin"
                inputMode="numeric"
                autoComplete="off"
                value={oldPin}
                onChange={(event) => setOldPin(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-pin">{t('pin.new')}</Label>
              <PasswordInput
                id="new-pin"
                inputMode="numeric"
                autoComplete="off"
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('backup.title')}</CardTitle>
            <CardDescription>{t('backup.body')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              className="min-h-12 w-full justify-between"
              onClick={() => goTo('export')}
            >
              <span className="flex items-center gap-2">
                <Download aria-hidden className="size-4" />
                {t('backup.open')}
              </span>
              <ChevronRight aria-hidden className="text-muted-foreground size-4" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('tools.title')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-12 w-full justify-between"
              onClick={() => goTo('safetyPlan')}
            >
              <span className="flex items-center gap-2">
                <Shield aria-hidden className="size-4" />
                {t('tools.safetyPlan')}
              </span>
              <ChevronRight aria-hidden className="text-muted-foreground size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-12 w-full justify-between"
              onClick={() => goTo('allies')}
            >
              <span className="flex items-center gap-2">
                <Users aria-hidden className="size-4" />
                {t('tools.allies')}
              </span>
              <ChevronRight aria-hidden className="text-muted-foreground size-4" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('help.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm leading-6 whitespace-pre-wrap">
              {t('help.body')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">{t('discreet.title')}</CardTitle>
              <Badge variant={discreet ? 'default' : 'secondary'}>
                {discreet ? t('discreet.on') : t('discreet.off')}
              </Badge>
            </div>
            <CardDescription>{t('discreet.body')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant={discreet ? 'default' : 'outline'}
              className="min-h-12 w-full"
              onClick={() => void setDiscreet(!discreet)}
            >
              {discreet ? t('discreet.on') : t('discreet.off')}
            </Button>
          </CardContent>
        </Card>

        <InstallHint />

        <Card className="border-destructive/30 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-destructive text-base">{t('danger.title')}</CardTitle>
            <CardDescription>{t('danger.body')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="destructive"
              className="min-h-12 w-full sm:w-auto"
              onClick={() => setConfirmWipe(true)}
            >
              {t('danger.button')}
            </Button>
          </CardContent>
        </Card>
      </div>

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
