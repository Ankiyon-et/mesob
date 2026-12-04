'use client';

import { Button, FoundationCard, Printer, Textarea } from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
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

  if (loading) return <div className="min-h-40" aria-hidden />;

  if (existing && !editing) {
    return (
      <div className="flex flex-col gap-4">
        <FoundationCard title={t('view.title')}>
          {stepKeys.map((key) => (
            <div key={key} className="mb-3">
              <h3 className="text-sm font-semibold">{t(`steps.${key}.title`)}</h3>
              <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                {existing.payload[key] || '—'}
              </p>
            </div>
          ))}
        </FoundationCard>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-12 flex-1"
            onClick={() => setEditing(true)}
          >
            {t('view.edit')}
          </Button>
          <Button type="button" variant="outline" className="min-h-12 flex-1" onClick={print}>
            <Printer aria-hidden className="size-5" />
            {t('view.print')}
          </Button>
        </div>
      </div>
    );
  }

  const key = stepKeys[step] ?? 'warningSigns';
  const isLast = step === stepKeys.length - 1;
  return (
    <div className="flex flex-col gap-4">
      <FoundationCard title={t(`steps.${key}.title`)}>
        <p className="text-muted-foreground mb-2 text-sm">
          {t('wizard.step', { current: step + 1, total: stepKeys.length })}
        </p>
        <p className="text-muted-foreground mb-3 text-sm">{t(`steps.${key}.hint`)}</p>
        <Textarea
          value={draft[key]}
          onChange={(event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }))}
          rows={5}
          aria-label={t(`steps.${key}.title`)}
        />
      </FoundationCard>
      <div className="flex gap-2">
        {step > 0 ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-12"
            onClick={() => setStep(step - 1)}
          >
            {t('wizard.back')}
          </Button>
        ) : null}
        <Button
          type="button"
          className="min-h-12 flex-1"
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
