'use client';

import { Button, FoundationCard, Phone } from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useResources } from '../hooks/use-resources';
import { useAppStore } from '@/shared/app-state/store';
import { triageResources, type TriageAnswers } from '../lib/rules';

type Step = 0 | 1 | 2 | 3;

export function TriageScreen() {
  const t = useTranslations('triage');
  const resources = useResources();
  const locale = useLocale();
  const goTo = useAppStore((state) => state.goTo);
  const [step, setStep] = useState<Step>(0);
  const [answers, setAnswers] = useState<Partial<TriageAnswers>>({});

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  if (step === 3) {
    const result = triageResources(answers as TriageAnswers, resources);
    return (
      <div className="flex flex-col gap-4">
        <FoundationCard title={result.urgent ? t('result.urgentTitle') : t('result.title')}>
          <p className="text-muted-foreground text-sm">{t('result.disclaimer')}</p>
        </FoundationCard>
        {result.resources.length === 0 ? (
          <FoundationCard title={t('result.emptyTitle')}>
            <p className="text-sm">{t('result.empty')}</p>
          </FoundationCard>
        ) : (
          result.resources.map((resource) => (
            <FoundationCard
              key={resource.id}
              title={(resource.name as Record<string, string>)[locale] ?? resource.name.en}
            >
              <p className="text-muted-foreground mb-2 text-sm">
                {(resource.description as Record<string, string>)[locale] ??
                  resource.description.en}
              </p>
              <div className="flex flex-col gap-2">
                {resource.acceptsReferrals ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-12 w-full"
                    onClick={() => goTo('referral')}
                  >
                    {t('result.refer')}
                  </Button>
                ) : null}
                {resource.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className="bg-primary text-primary-foreground flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-medium"
                  >
                    <Phone aria-hidden className="size-5" />
                    {phone}
                  </a>
                ))}
              </div>
            </FoundationCard>
          ))
        )}
        <Button type="button" variant="ghost" className="min-h-12" onClick={restart}>
          {t('result.restart')}
        </Button>
      </div>
    );
  }

  if (step === 0) {
    return (
      <QuestionCard
        title={t('q1.title')}
        step={1}
        total={3}
        options={[
          {
            label: t('q1.safe'),
            onSelect: () => {
              setAnswers((a) => ({ ...a, safeNow: true }));
              setStep(1);
            },
          },
          {
            label: t('q1.unsafe'),
            onSelect: () => {
              setAnswers((a) => ({ ...a, safeNow: false }));
              setStep(3);
            },
          },
        ]}
      />
    );
  }

  if (step === 1) {
    const needs: readonly TriageAnswers['need'][] = [
      'emergency',
      'legal',
      'medical',
      'shelter',
      'someone-to-talk-to',
    ];
    return (
      <QuestionCard
        title={t('q2.title')}
        step={2}
        total={3}
        options={needs.map((need) => ({
          label: t(`q2.${need}`),
          onSelect: () => {
            setAnswers((a) => ({ ...a, need }));
            setStep(2);
          },
        }))}
      />
    );
  }

  const regions = ['addis-ababa', 'oromia', 'other'] as const;
  return (
    <QuestionCard
      title={t('q3.title')}
      step={3}
      total={3}
      options={regions.map((region) => ({
        label: t(`q3.${region}`),
        onSelect: () => {
          setAnswers((a) => ({ ...a, region: region === 'other' ? undefined : region }));
          setStep(3);
        },
      }))}
    />
  );
}

function QuestionCard({
  title,
  step,
  total,
  options,
}: {
  title: string;
  step: number;
  total: number;
  options: readonly { label: string; onSelect: () => void }[];
}) {
  const t = useTranslations('triage');
  return (
    <FoundationCard title={title}>
      <p className="text-muted-foreground mb-3 text-sm">
        {t('wizard.step', { current: step, total })}
      </p>
      <div className="flex flex-col gap-3">
        {options.map((option) => (
          <Button
            key={option.label}
            type="button"
            variant="outline"
            className="min-h-12 w-full justify-start text-left"
            onClick={option.onSelect}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </FoundationCard>
  );
}
