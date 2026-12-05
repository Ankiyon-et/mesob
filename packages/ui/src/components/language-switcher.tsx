'use client';

import { useState } from 'react';
import { cn } from '../lib/utils';
import { Globe } from '../icons';
import { Button } from './button';

export type LanguageSwitcherLocale = 'en' | 'am' | 'om';

export type LanguageSwitcherProps = Readonly<{
  currentLocale?: LanguageSwitcherLocale;
  defaultLocale?: LanguageSwitcherLocale;
  locales?: readonly LanguageSwitcherLocale[];
  labels?: Partial<Record<LanguageSwitcherLocale, string>>;
  onLocaleChange?: (locale: LanguageSwitcherLocale) => void;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}>;

const defaultLabels: Record<LanguageSwitcherLocale, string> = {
  en: 'English',
  am: 'አማርኛ',
  om: 'Afaan Oromoo',
};

export function LanguageSwitcher({
  currentLocale,
  defaultLocale = 'en',
  locales = ['en', 'am', 'om'],
  labels,
  onLocaleChange,
  ariaLabel = 'Language',
  compact = false,
  className,
}: LanguageSwitcherProps) {
  const [internalLocale, setInternalLocale] = useState(defaultLocale);
  const selectedLocale = currentLocale ?? internalLocale;
  const localeOptions = locales.map((value) => ({
    value,
    label: labels?.[value] ?? defaultLabels[value],
  }));

  function selectLocale(locale: LanguageSwitcherLocale) {
    setInternalLocale(locale);
    onLocaleChange?.(locale);
  }

  return (
    <div
      className={cn(
        'border-border bg-card inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border p-1',
        className,
      )}
      role="group"
      aria-label={ariaLabel}
    >
      <Globe className="text-muted-foreground ml-1.5 size-4 shrink-0" aria-hidden="true" />
      {localeOptions.map((option) => (
        <Button
          key={option.value}
          variant={selectedLocale === option.value ? 'secondary' : 'ghost'}
          size={compact ? 'sm' : 'md'}
          className={cn(compact && 'px-2.5 text-xs sm:px-3 sm:text-sm')}
          aria-pressed={selectedLocale === option.value}
          lang={option.value}
          onClick={() => selectLocale(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
