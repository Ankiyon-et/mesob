'use client';

import { useCallback } from 'react';
import { useAppStore } from '@/shared/app-state/store';
import { clearDek } from '../../access';

/**
 * Quick Exit: wipes all in-memory state first, then leaves the page with
 * `window.location.replace` so pressing Back cannot return into the vault.
 * Unsaved drafts are deliberately discarded — do no harm beats convenience.
 */
export function useQuickExit() {
  const wipe = useAppStore((state) => state.wipe);

  return useCallback(() => {
    clearDek();
    wipe();
    window.location.replace(process.env.NEXT_PUBLIC_QUICK_EXIT_URL || 'https://www.google.com');
  }, [wipe]);
}
