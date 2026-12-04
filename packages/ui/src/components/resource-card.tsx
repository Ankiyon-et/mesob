'use client';

import { useState } from 'react';
import { cn } from '../lib/utils';
import { Check, Copy, Phone } from '../icons';
import { buttonVariants } from './button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';

export type ResourceCardProps = Readonly<{
  name: string;
  category: string;
  hours: string;
  phones: string[];
  description?: string;
  callLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}>;

export function ResourceCard({
  name,
  category,
  hours,
  phones,
  description,
  callLabel = 'Call',
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  className,
}: ResourceCardProps) {
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  async function copyPhone(phone: string) {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(phone);
    } catch {
      setCopiedPhone(null);
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{name}</CardTitle>
          <span className="bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5 text-sm font-medium">
            {category}
          </span>
        </div>
        <CardDescription>{hours}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {description ? (
          <p className="text-muted-foreground text-sm leading-6">{description}</p>
        ) : null}
        <div className="flex flex-col gap-3">
          {phones.map((phone) => {
            const copied = copiedPhone === phone;
            return (
              <div
                key={phone}
                className="border-border flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-foreground font-medium">{phone}</span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${phone}`}
                    className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'tap')}
                  >
                    <Phone aria-hidden="true" />
                    {callLabel}
                  </a>
                  <button
                    type="button"
                    onClick={() => void copyPhone(phone)}
                    className={cn(buttonVariants({ variant: 'outline', size: 'md' }), 'tap')}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? copiedLabel : copyLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
