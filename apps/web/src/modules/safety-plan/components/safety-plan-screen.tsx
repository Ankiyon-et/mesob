'use client';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
  Printer,
  Separator,
  Skeleton,
  StepDots,
  Textarea,
} from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { deleteEnvelope, listEnvelopes, writeEnvelope } from '../../vault';

type PlanPayload = Readonly<{
  planId: string;
  warningSigns: string;
  safePlaces: string;
  trustedPeople: string;
  documents: string;
  codeWord: string;
}>;

const stepKeys = ['warningSigns', 'safePlaces', 'trustedPeople', 'documents', 'codeWord'] as const;
type StepKey = (typeof stepKeys)[number];

export function SafetyPlanScreen() {
  const t = useTranslations('safetyPlan');
  const tCommon = useTranslations('common');
  const goTo = useAppStore((state) => state.goTo);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Record<StepKey, string>>({
    warningSigns: '',
    safePlaces: '',
    trustedPeople: '',
    documents: '',
    codeWord: '',
  });
  const [existing, setExisting] = useState<{ recordId: string; payload: PlanPayload } | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    listEnvelopes<PlanPayload>('safetyPlan')
      .then((entries) => {
        const latest = entries.at(-1);
        if (latest) {
          setExisting({ recordId: latest.recordId, payload: latest.payload });
          setDraft({
            warningSigns: latest.payload.warningSigns,
            safePlaces: latest.payload.safePlaces,
            trustedPeople: latest.payload.trustedPeople,
            documents: latest.payload.documents,
            codeWord: latest.payload.codeWord,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  useEffect(load, [load]);

  const save = async () => {
    if (existing) await deleteEnvelope(existing.recordId);
    await writeEnvelope<PlanPayload>('safetyPlan', {
      planId: globalThis.crypto.randomUUID(),
      ...draft,
    });
    setEditing(false);
    setStep(0);
    load();
  };

  const print = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  if (existing && !editing) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t('view.title')}
          description={t('plan.description')}
          backLabel={tCommon('actions.back')}
          onBack={() => goTo('home')}
        />
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            {stepKeys.map((key, index) => (
              <div key={key} className="flex flex-col gap-1.5">
                {index > 0 ? <Separator className="mb-2" /> : null}
                <h2 className="text-foreground text-sm font-semibold">{t(`steps.${key}.title`)}</h2>
                <p className="text-muted-foreground text-sm leading-6 whitespace-pre-wrap">
                  {existing.payload[key] || '—'}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="min-h-12 flex-1"
            onClick={() => setEditing(true)}
          >
            {t('view.edit')}
          </Button>
          <Button type="button" variant="secondary" className="min-h-12 flex-1" onClick={print}>
            <Printer aria-hidden className="size-4" />
            {t('view.print')}
          </Button>
        </div>
      </div>
    );
  }

  const key = stepKeys[step] ?? 'warningSigns';
  const isLast = step === stepKeys.length - 1;
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('plan.title')}
        description={t('plan.description')}
        backLabel={tCommon('actions.back')}
        onBack={() => (existing ? setEditing(false) : goTo('home'))}
      />
      <StepDots total={stepKeys.length} current={step + 1} label={t('plan.title')} />
      <Card>
        <CardHeader>
          <CardDescription>
            {t('wizard.step', { current: step + 1, total: stepKeys.length })}
          </CardDescription>
          <CardTitle>{t(`steps.${key}.title`)}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted-foreground text-sm leading-6">{t(`steps.${key}.hint`)}</p>
          <Textarea
            value={draft[key]}
            onChange={(event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }))}
            rows={5}
            aria-label={t(`steps.${key}.title`)}
          />
        </CardContent>
      </Card>
      <div className="flex gap-3">
        {step > 0 ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={() => setStep(step - 1)}
          >
            {t('wizard.back')}
          </Button>
        ) : null}
        <Button
          type="button"
          className="min-h-12 flex-1 font-semibold"
          onClick={() => {
            if (isLast) {
              void save();
            } else {
              setStep(step + 1);
            }
          }}
        >
          {isLast ? t('wizard.save') : t('wizard.continue')}
        </Button>
      </div>
    </div>
  );
}
