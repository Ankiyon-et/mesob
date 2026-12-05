'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@bruh/ui';
import { useTranslations } from 'next-intl';

export function ExitScreen() {
  const t = useTranslations('exit');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('placeholder.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{t('placeholder.description')}</p>
      </CardContent>
    </Card>
  );
}
