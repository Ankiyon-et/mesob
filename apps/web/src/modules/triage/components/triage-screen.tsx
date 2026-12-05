'use client';

import {
  AlertTriangle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChevronRight,
  EmptyState,
  HeartHandshake,
  PageHeader,
  ResourceCard,
  Share2,
  StepDots,
} from '@bruh/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useResources } from '../hooks/use-resources';
import { useAppStore } from '@/shared/app-state/store';
import { triageResources, type TriageAnswers } from '../lib/rules';

type Step = 0 | 1 | 2 | 3;

export function TriageScreen() {
  const t = useTranslations('triage');
  const tCommon = useTranslations('common');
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
      <div className="flex flex-col gap-5">
        <PageHeader
          title={result.urgent ? t('result.urgentTitle') : t('result.title')}
          description={t('result.disclaimer')}
          backLabel={t('result.restart')}
          onBack={restart}
        />

        {result.urgent ? (
          <Card className="border-warning/50 bg-warning/10">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertTriangle
                className="text-warning-foreground mt-0.5 size-5 shrink-0"
                aria-hidden
              />
              <p className="text-foreground text-sm leading-6">{t('result.disclaimer')}</p>
            </CardContent>
          </Card>
        ) : null}

        {result.resources.length === 0 ? (
          <EmptyState
            icon={<HeartHandshake />}
            title={t('result.emptyTitle')}
            description={t('result.empty')}
            action={
              <Button type="button" variant="secondary" onClick={restart}>
                {t('result.restart')}
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.resources.map((resource) => {
              const name = (resource.name as Record<string, string>)[locale] ?? resource.name.en;
              const description =
                (resource.description as Record<string, string>)[locale] ?? resource.description.en;
              const hours = (resource.hours as Record<string, string>)[locale] ?? resource.hours.en;
              return (
                <ResourceCard
                  key={resource.id}
                  name={name}
                  category={resource.category}
                  hours={hours}
                  phones={[...resource.phones]}
                  description={description}
                  callLabel={tCommon('actions.call')}
                  copyLabel={tCommon('actions.copy')}
                  copiedLabel={tCommon('actions.copied')}
                  footer={
                    resource.acceptsReferrals ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => goTo('referral')}
                      >
                        <Share2 aria-hidden className="size-4" />
                        {t('result.refer')}
                      </Button>
                    ) : undefined
                  }
                />
              );
            })}
          </div>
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
        wizardTitle={t('wizard.title')}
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
        wizardTitle={t('wizard.title')}
        title={t('q2.title')}
        step={2}
        total={3}
        backLabel={tCommon('actions.back')}
        onBack={() => setStep(0)}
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
      wizardTitle={t('wizard.title')}
      title={t('q3.title')}
      step={3}
      total={3}
      backLabel={tCommon('actions.back')}
      onBack={() => setStep(1)}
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
  wizardTitle,
  title,
  step,
  total,
  backLabel,
  onBack,
  options,
}: {
  wizardTitle: string;
  title: string;
  step: number;
  total: number;
  backLabel?: string;
  onBack?: () => void;
  options: readonly { label: string; onSelect: () => void }[];
}) {
  const t = useTranslations('triage');
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={wizardTitle} backLabel={backLabel} onBack={onBack} />
      <StepDots total={total} current={step} label={wizardTitle} />
      <Card>
        <CardHeader>
          <CardDescription>{t('wizard.step', { current: step, total })}</CardDescription>
          <CardTitle className="text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5">
          {options.map((option) => (
            <Button
              key={option.label}
              type="button"
              variant="outline"
              className="min-h-13 w-full justify-between px-4 text-left whitespace-normal"
              onClick={option.onSelect}
            >
              <span>{option.label}</span>
              <ChevronRight aria-hidden className="text-muted-foreground size-4 shrink-0" />
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
