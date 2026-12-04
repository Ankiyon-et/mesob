'use client';

import { useCallback } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { clearDek } from '../../access';

export function useQuickExit() {
  const lock = useAppStore((state) => state.lock);

  return useCallback(() => {
    clearDek();
    lock();
    window.location.replace(process.env.NEXT_PUBLIC_QUICK_EXIT_URL || 'https://www.google.com');
  }, [lock]);
}
