'use client';

import { Button, FoundationCard, PinPad, StepDots } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { PrivateMessagesProvider } from '@/shared/i18n/private-messages-provider';
import { requestPersistentStorage } from '@/shared/storage/db';
import { useAppStore } from '@/shared/app-state/store';
import { createVault, MIN_PIN_LENGTH, validatePins } from '../lib/setup';

type Step = 'intro' | 'real' | 'realConfirm' | 'duress' | 'duressConfirm' | 'warning';

const stepOrder: Step[] = ['intro', 'real', 'realConfirm', 'duress', 'duressConfirm', 'warning'];

function PinPadStep({
  title,
  description,
  error,
  onSubmit,
}: Readonly<{
  title: string;
  description?: string;
  error?: string | null;
  onSubmit: (digits: string) => void;
}>) {
  const [digits, setDigits] = useState('');

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <FoundationCard title={title}>
        {description ? (
          <p className="text-muted-foreground text-sm leading-6">{description}</p>
        ) : null}
        <p className="mt-4 text-center text-lg tracking-[0.5em]" aria-live="polite">
          {'•'.repeat(digits.length)}
        </p>
        {error ? (
          <p role="alert" className="text-destructive mt-2 text-center text-sm">
            {error}
          </p>
        ) : null}
      </FoundationCard>
      <PinPad
        haptic
        onDigit={(digit) => {
          const next = (digits + digit).slice(0, 12);
          setDigits(next);
        }}
        onBackspace={() => setDigits((current) => current.slice(0, -1))}
        onClear={() => setDigits('')}
      />
      <Button
        className="min-h-12 w-full max-w-xs"
        disabled={digits.length < MIN_PIN_LENGTH}
        onClick={() => onSubmit(digits)}
      >
        <NextLabel />
      </Button>
    </div>
  );
}

function NextLabel() {
  const t = useTranslations('access');
  return <>{t('setup.next')}</>;
}

function PinSetupContent() {
  const t = useTranslations('access');
  const unlock = useAppStore((state) => state.unlock);
  const [step, setStep] = useState<Step>('intro');
  const [realPin, setRealPin] = useState('');
  const [duressPin, setDuressPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  const stepIndex = stepOrder.indexOf(step);

  const finish = async () => {
    const validity = validatePins(realPin, duressPin);
    if (validity !== 'ok') {
      setError(t(`setup.error.${validity}`));
      setStep('real');
      return;
    }
    setBusy(true);
    try {
      await createVault(realPin, duressPin);
      unlock('vault');
    } finally {
      setBusy(false);
    }
  };

  if (step === 'intro') {
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <FoundationCard title={t('setup.intro.title')}>
          <ul className="text-muted-foreground flex flex-col gap-3 text-sm leading-6">
            <li>{t('setup.intro.line1')}</li>
            <li>{t('setup.intro.line2')}</li>
            <li>{t('setup.intro.line3')}</li>
          </ul>
        </FoundationCard>
        <Button className="min-h-12 w-full max-w-xs" onClick={() => setStep('real')}>
          {t('setup.next')}
        </Button>
      </div>
    );
  }

  if (step === 'warning') {
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <FoundationCard title={t('setup.warning.title')}>
          <p className="text-muted-foreground text-sm leading-6">
            {t('setup.warning.description')}
          </p>
        </FoundationCard>
        <Button className="min-h-12 w-full max-w-xs" disabled={busy} onClick={() => void finish()}>
          {t('setup.finish')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <StepDots total={stepOrder.length} current={stepIndex + 1} />
      {step === 'real' ? (
        <PinPadStep
          title={t('setup.realPin.title')}
          description={t('setup.realPin.description')}
          error={error}
          onSubmit={(digits) => {
            setError(null);
            setRealPin(digits);
            setStep('realConfirm');
          }}
        />
      ) : null}
      {step === 'realConfirm' ? (
        <PinPadStep
          title={t('setup.realConfirm.title')}
          error={error}
          onSubmit={(digits) => {
            if (digits !== realPin) {
              setError(t('setup.error.mismatch'));
              setStep('real');
              return;
            }
            setError(null);
            setStep('duress');
          }}
        />
      ) : null}
      {step === 'duress' ? (
        <PinPadStep
          title={t('setup.duressPin.title')}
          description={t('setup.duressPin.description')}
          error={error}
          onSubmit={(digits) => {
            if (digits === realPin) {
              setError(t('setup.error.same'));
              return;
            }
            setError(null);
            setDuressPin(digits);
            setStep('duressConfirm');
          }}
        />
      ) : null}
      {step === 'duressConfirm' ? (
        <PinPadStep
          title={t('setup.duressConfirm.title')}
          error={error}
          onSubmit={(digits) => {
            if (digits !== duressPin) {
              setError(t('setup.error.mismatch'));
              setStep('duress');
              return;
            }
            setError(null);
            setStep('warning');
          }}
        />
      ) : null}
    </div>
  );
}

export function PinSetup() {
  return (
    <PrivateMessagesProvider>
      <main className="bg-background flex min-h-screen items-center justify-center px-6 py-10">
        <PinSetupContent />
      </main>
    </PrivateMessagesProvider>
  );
}
