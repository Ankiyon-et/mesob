'use client';

import { Button, cn, FileText, Globe, Lock, Phone, QuickExitButton, Shield } from '@bruh/ui';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import type { ComponentType } from 'react';
import { clearDek } from '../../access';
import { useQuickExit, useQuickExitHotkey } from '../../exit';
import { PrivateMessagesProvider } from '@/shared/i18n/private-messages-provider';
import { useAppStore, type Screen } from '@/shared/app-state/store';
import { useIdleTimer } from '@/shared/lib/use-idle-timer';
import { useLocale } from 'next-intl';
import { useEffect, useState } from 'react';
import { seedDecoyEntries } from '../lib/decoy';
import { revokeAllBlobUrls } from '../lib/media';
import { resetMemoryBackend } from '../lib/storage';
import { useVisibilityChange } from '@/shared/lib/use-visibility-change';
import { db } from '@/shared/storage/db';
import { useDiscreet } from '@/shared/lib/use-discreet';
import { LanguageSwitcher } from '@/shared/components/language-switcher';

const loading = () => <div className="min-h-40" aria-hidden />;

const VaultHomeScreen = dynamic(() => import('./home-screen').then((mod) => mod.VaultHomeScreen), {
  ssr: false,
  loading,
});
const EntriesScreen = dynamic(() => import('./entries-screen').then((mod) => mod.EntriesScreen), {
  ssr: false,
  loading,
});
const EditorScreen = dynamic(() => import('./editor-screen').then((mod) => mod.EditorScreen), {
  ssr: false,
  loading,
});
const TriageScreen = dynamic(() => import('../../triage').then((mod) => mod.TriageScreen), {
  ssr: false,
  loading,
});
const AssistantScreen = dynamic(
  () => import('../../assistant').then((mod) => mod.AssistantScreen),
  { ssr: false, loading },
);
const SafetyPlanScreen = dynamic(
  () => import('../../safety-plan').then((mod) => mod.SafetyPlanScreen),
  { ssr: false, loading },
);
const AlliesScreen = dynamic(() => import('../../allies').then((mod) => mod.AlliesScreen), {
  ssr: false,
  loading,
});
const ReferralScreen = dynamic(() => import('../../referral').then((mod) => mod.ReferralScreen), {
  ssr: false,
  loading,
});
const ExportScreen = dynamic(() => import('../../export').then((mod) => mod.ExportScreen), {
  ssr: false,
  loading,
});
const SettingsScreen = dynamic(() => import('../../settings').then((mod) => mod.SettingsScreen), {
  ssr: false,
  loading,
});

const screens: Record<Screen, ComponentType> = {
  home: VaultHomeScreen,
  entries: EntriesScreen,
  editor: EditorScreen,
  triage: TriageScreen,
  assistant: AssistantScreen,
  safetyPlan: SafetyPlanScreen,
  allies: AlliesScreen,
  export: ExportScreen,
  referral: ReferralScreen,
  settings: SettingsScreen,
};

type NavigationScreen = Extract<Screen, 'home' | 'entries' | 'triage' | 'assistant' | 'settings'>;

type NavigationItem = Readonly<{
  screen: NavigationScreen;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}>;

const navigationItems: readonly NavigationItem[] = [
  { screen: 'home', icon: Lock },
  { screen: 'entries', icon: FileText },
  { screen: 'triage', icon: Phone },
  { screen: 'assistant', icon: Globe },
  { screen: 'settings', icon: Shield },
];

function VaultShellContent() {
  const t = useTranslations('vault');
  const tCommon = useTranslations('common');
  const screen = useAppStore((state) => state.screen);
  const goTo = useAppStore((state) => state.goTo);
  const lock = useAppStore((state) => state.lock);
  const quickExit = useQuickExit();
  const ActiveScreen = screens[screen] ?? VaultHomeScreen;
  const mode = useAppStore((state) => state.mode);
  const locale = useLocale();

  useEffect(() => {
    if (mode === 'decoy' && (locale === 'en' || locale === 'am' || locale === 'om')) {
      void seedDecoyEntries(locale);
    }
  }, [mode, locale]);

  const lockVault = () => {
    revokeAllBlobUrls();
    resetMemoryBackend();
    clearDek();
    lock();
  };

  const [autoLockMs, setAutoLockMs] = useState(120_000);
  const [discreet] = useDiscreet();
  useEffect(() => {
    void db.settings.get('cfg_autolock_ms').then((row) => {
      const value = (row?.value as { ms?: number } | undefined)?.ms;
      if (typeof value === 'number') setAutoLockMs(value);
    });
  }, [screen]);

  useIdleTimer(autoLockMs, lockVault);
  useVisibilityChange(lockVault);
  useQuickExitHotkey(quickExit);

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="border-border flex min-h-16 items-center justify-between border-b px-4">
        <div className="text-foreground text-lg font-semibold">{t('title')}</div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={lockVault}
            title={tCommon('actions.lock')}
          >
            <Lock aria-hidden className="size-5" />
            {tCommon('actions.lock')}
          </Button>
          <QuickExitButton onClick={quickExit} />
        </div>
      </header>
      {discreet ? (
        <div className="pointer-events-none fixed inset-0 z-40 bg-black/40" aria-hidden />
      ) : null}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-5 pb-24">
        <ActiveScreen />
      </main>
      <nav
        aria-label={t('nav.label')}
        className="border-border bg-background fixed inset-x-0 bottom-0 border-t"
      >
        <div className="mx-auto grid h-20 max-w-3xl grid-cols-5">
          {navigationItems.map(({ screen: itemScreen, icon: Icon }) => (
            <Button
              key={itemScreen}
              type="button"
              variant="ghost"
              className={cn(
                'h-full flex-col gap-1 rounded-none',
                screen === itemScreen && 'bg-accent',
              )}
              onClick={() => goTo(itemScreen)}
            >
              <Icon aria-hidden className="size-5" />
              <span className="text-xs">{t(`nav.${itemScreen}`)}</span>
            </Button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function VaultShell() {
  return (
    <PrivateMessagesProvider>
      <VaultShellContent />
    </PrivateMessagesProvider>
  );
}
