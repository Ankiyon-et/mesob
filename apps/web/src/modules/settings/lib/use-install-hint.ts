'use client';

import { useSyncExternalStore } from 'react';
import {
  clearInstallPrompt,
  getInstallPrompt,
  subscribeInstallPrompt,
} from '@/shared/pwa/install-state';

export function useInstallHint() {
  const prompt = useSyncExternalStore(subscribeInstallPrompt, getInstallPrompt, () => null);
  const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in navigator &&
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone)));

  return {
    canPrompt: Boolean(prompt),
    isIos,
    isStandalone,
    async promptInstall() {
      if (!prompt) return false;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') clearInstallPrompt();
      return choice.outcome === 'accepted';
    },
  };
}
