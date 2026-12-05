'use client';

import { useEffect, useState } from 'react';
import { db } from '@/shared/storage/db';

export const DISCREET_KEY = 'cfg_discreet';

let currentDiscreet = false;
const listeners = new Set<(value: boolean) => void>();

function notify(value: boolean) {
  currentDiscreet = value;
  for (const listener of listeners) {
    listener(value);
  }
}

export function useDiscreet(): [boolean, (value: boolean) => Promise<void>] {
  const [enabled, setEnabled] = useState(currentDiscreet);

  useEffect(() => {
    listeners.add(setEnabled);
    void db.settings
      .get(DISCREET_KEY)
      .then((row) => {
        const next = Boolean((row?.value as { on?: boolean } | undefined)?.on);
        notify(next);
      })
      .catch(() => undefined);
    return () => {
      listeners.delete(setEnabled);
    };
  }, []);

  const save = async (value: boolean) => {
    notify(value);
    await db.settings.put({ key: DISCREET_KEY, value: { on: value } });
  };

  return [enabled, save];
}
