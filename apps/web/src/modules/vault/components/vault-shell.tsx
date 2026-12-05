'use client';

import {
  Button,
  cn,
  FileText,
  Globe,
  Lock,
  Phone,
  QuickExitButton,
  Settings,
  Shield,
} from '@bruh/ui';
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
  { screen: 'home', icon: Shield },
  { screen: 'entries', icon: FileText },
  { screen: 'triage', icon: Phone },
  { screen: 'assistant', icon: Globe },
  { screen: 'settings', icon: Settings },
];

function parentNavFor(screen: Screen): NavigationScreen {
  if (screen === 'editor') return 'entries';
  if (screen === 'referral') return 'triage';
  if (screen === 'safetyPlan' || screen === 'allies' || screen === 'export') return 'settings';
  return screen;
}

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

  const activeNav = parentNavFor(screen);

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="border-border bg-background/95 sticky top-0 z-20 border-b backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
                aria-hidden="true"
              >
                <Shield className="size-4" />
              </span>
              <span className="text-foreground truncate text-base font-semibold sm:text-lg">
                {t('title')}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2 md:hidden">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={lockVault}
                title={tCommon('actions.lock')}
              >
                <Lock aria-hidden className="size-4" />
                {tCommon('actions.lock')}
              </Button>
              <QuickExitButton position="inline" onClick={quickExit} />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <LanguageSwitcher compact />
            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={lockVault}
                title={tCommon('actions.lock')}
              >
                <Lock aria-hidden className="size-4" />
                {tCommon('actions.lock')}
              </Button>
              <QuickExitButton position="inline" onClick={quickExit} />
            </div>
          </div>
        </div>
      </header>
      {discreet ? (
        <div className="pointer-events-none fixed inset-0 z-40 bg-black/40" aria-hidden />
      ) : null}
      <div className="mx-auto flex w-full max-w-5xl flex-1 gap-6 px-4 py-5 pb-28 sm:px-6 md:py-6 md:pb-8">
        <nav
          aria-label={t('nav.label')}
          className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur-xs md:static md:z-auto md:w-52 md:shrink-0 md:self-start md:border-t-0 md:bg-transparent md:backdrop-blur-none"
        >
          <div className="mx-auto grid h-20 max-w-3xl grid-cols-5 px-1 md:sticky md:top-24 md:flex md:h-auto md:flex-col md:gap-1 md:px-0">
            {navigationItems.map(({ screen: itemScreen, icon: Icon }) => {
              const active = activeNav === itemScreen;
              return (
                <Button
                  key={itemScreen}
                  type="button"
                  variant="ghost"
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'h-full flex-col gap-1 rounded-none px-1 md:h-12 md:w-full md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3',
                    active
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() => goTo(itemScreen)}
                >
                  <Icon aria-hidden className="size-5 shrink-0" />
                  <span className="max-w-full truncate text-xs md:text-sm">
                    {t(`nav.${itemScreen}`)}
                  </span>
                </Button>
              );
            })}
          </div>
        </nav>
        <main className="min-w-0 flex-1">
          <ActiveScreen />
        </main>
      </div>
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
