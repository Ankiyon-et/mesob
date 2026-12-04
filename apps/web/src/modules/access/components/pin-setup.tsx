'use client';

import { FoundationCard, PinPad } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { PrivateMessagesProvider } from '@/shared/i18n/private-messages-provider';
import { requestPersistentStorage } from '@/shared/storage/db';

function PinSetupContent() {
  const t = useTranslations('access');
  const [digits, setDigits] = useState('');

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6 py-10">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <FoundationCard title={t('setup.title')}>
          <p className="text-muted-foreground text-sm leading-6">{t('setup.description')}</p>
          <p
            className="mt-4 text-center text-lg tracking-[0.5em]"
            aria-label={t('setup.codeStatus')}
          >
            {'•'.repeat(digits.length)}
          </p>
        </FoundationCard>
        <PinPad
          haptic
          onDigit={(digit) => setDigits((current) => (current + digit).slice(0, 12))}
          onBackspace={() => setDigits((current) => current.slice(0, -1))}
          onClear={() => setDigits('')}
        />
      </div>
    </main>
  );
}

export function PinSetup() {
  return (
    <PrivateMessagesProvider>
      <PinSetupContent />
    </PrivateMessagesProvider>
  );
}
