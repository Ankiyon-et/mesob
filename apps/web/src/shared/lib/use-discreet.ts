'use client';

import { useEffect, useState } from 'react';
import { db } from '@/shared/storage/db';

export const DISCREET_KEY = 'cfg_discreet';

export function useDiscreet(): [boolean, (value: boolean) => Promise<void>] {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    db.settings
      .get(DISCREET_KEY)
      .then((row) => setEnabled(Boolean((row?.value as { on?: boolean } | undefined)?.on)))
      .catch(() => undefined);
  }, []);
  const save = async (value: boolean) => {
    setEnabled(value);
    await db.settings.put({ key: DISCREET_KEY, value: { on: value } });
  };
  return [enabled, save];
}
