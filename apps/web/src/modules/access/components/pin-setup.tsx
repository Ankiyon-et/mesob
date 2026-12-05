'use client';

import {
  AlertTriangle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckCircle2,
  PinPad,
  Shield,
  StepDots,
} from '@bruh/ui';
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
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div
            className="bg-muted/60 border-border flex min-h-13 items-center justify-center rounded-lg border px-4"
            aria-live="polite"
          >
            <span className="text-foreground text-xl tracking-[0.5em]">
              {'•'.repeat(digits.length)}
            </span>
          </div>
          {error ? (
            <p role="alert" className="text-destructive text-center text-sm font-medium">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>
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
        className="min-h-12 w-full max-w-xs font-semibold"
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

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <StepDots total={stepOrder.length} current={stepIndex + 1} label={t('setup.title')} />

      {step === 'intro' ? (
        <div className="flex w-full flex-col items-center gap-5">
          <Card className="w-full">
            <CardHeader>
              <div
                className="bg-primary/10 text-primary mb-2 flex size-11 items-center justify-center rounded-xl"
                aria-hidden="true"
              >
                <Shield className="size-5" />
              </div>
              <CardTitle className="text-2xl">{t('setup.intro.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground flex flex-col gap-3 text-sm leading-6">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="text-primary mt-1 size-4 shrink-0" aria-hidden />
                  <span>{t('setup.intro.line1')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="text-primary mt-1 size-4 shrink-0" aria-hidden />
                  <span>{t('setup.intro.line2')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="text-primary mt-1 size-4 shrink-0" aria-hidden />
                  <span>{t('setup.intro.line3')}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
          <Button
            className="min-h-12 w-full max-w-xs font-semibold"
            onClick={() => setStep('real')}
          >
            {t('setup.next')}
          </Button>
        </div>
      ) : null}

      {step === 'warning' ? (
        <div className="flex w-full flex-col items-center gap-5">
          <Card className="border-warning/50 bg-warning/10 w-full">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="text-warning-foreground size-5 shrink-0" aria-hidden />
                <CardTitle>{t('setup.warning.title')}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-foreground text-sm leading-6">{t('setup.warning.description')}</p>
            </CardContent>
          </Card>
          <Button
            className="min-h-12 w-full max-w-xs font-semibold"
            disabled={busy}
            onClick={() => void finish()}
          >
            {t('setup.finish')}
          </Button>
        </div>
      ) : null}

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
      <main className="bg-background flex min-h-screen items-center justify-center px-4 py-8">
        <PinSetupContent />
      </main>
    </PrivateMessagesProvider>
  );
}
