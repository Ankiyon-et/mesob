'use client';

import { FoundationCard } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '../shared/components/language-switcher';

export default function Home() {
  const t = useTranslations('disguise');
  const tSettings = useTranslations('settings');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-12">
      <div className="flex w-full flex-col gap-6">
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>
        <FoundationCard title={t('home.title')}>
          <p>{t('home.description')}</p>
          <p className="text-muted-foreground mt-3 text-sm">{tSettings('sample.description')}</p>
        </FoundationCard>
      </div>
    </main>
  );
}
