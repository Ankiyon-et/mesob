'use client';

import type { HelpResource } from '@bruh/contracts';
import { useEffect, useState } from 'react';
import { db } from '@/shared/storage/db';

const CACHE_KEY = 'cfg_resources';

async function loadBundled(): Promise<HelpResource[]> {
  const response = await fetch('/data/resources.json');
  if (!response.ok) return [];
  return (await response.json()) as HelpResource[];
}

export function useResources(): readonly HelpResource[] {
  const [resources, setResources] = useState<readonly HelpResource[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const cached = await db.settings.get(CACHE_KEY);
      const cachedResources = (cached?.value as { resources?: HelpResource[] } | undefined)
        ?.resources;
      if (cachedResources && cachedResources.length > 0 && !cancelled) {
        setResources(cachedResources);
      }
      const bundled = await loadBundled();
      if (!cancelled && (!cachedResources || bundled.length >= cachedResources.length)) {
        setResources(bundled);
      }
      if (!navigator.onLine) return;
      try {
        const response = await fetch('/api/resources', { cache: 'no-store' });
        if (!response.ok) return;
        const fresh = (await response.json()) as HelpResource[];
        if (fresh.length > 0) {
          await db.settings.put({ key: CACHE_KEY, value: { resources: fresh } });
          if (!cancelled) setResources(fresh);
        }
      } catch {
        // offline fallback: bundled/cached data already shown
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return resources;
}
