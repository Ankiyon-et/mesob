'use client';

import { useCallback, useRef } from 'react';
import { tryUnlock } from '../../access';
import { useAppStore } from '@/shared/app-state/store';

const LONG_PRESS_MS = 1_000;

/**
 * Wires the Save long-press unlock gesture: a press held for at least one second
 * passes the typed digits to `tryUnlock`. Wrong digits fall through to a normal
 * expense save, so the gesture leaves no visible trace.
 */
export function useSecretTrigger(getDigits: () => string, onNormalSave: () => void) {
  const unlock = useAppStore((state) => state.unlock);
  const timerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const busyRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const onPressStart = useCallback(() => {
    longPressFiredRef.current = false;
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      longPressFiredRef.current = true;
      if (busyRef.current) return;
      busyRef.current = true;
      void (async () => {
        try {
          const digits = getDigits();
          if (!/^\d{4,}$/.test(digits)) {
            onNormalSave();
            return;
          }
          const result = await tryUnlock(digits);
          if (result === 'real') unlock('vault');
          else if (result === 'duress') unlock('decoy');
          else onNormalSave();
        } finally {
          busyRef.current = false;
        }
      })();
    }, LONG_PRESS_MS);
  }, [clearTimer, getDigits, onNormalSave, unlock]);

  const onPressEnd = useCallback(() => {
    clearTimer();
  }, [clearTimer]);

  const onClick = useCallback(() => {
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      return;
    }
    onNormalSave();
  }, [onNormalSave]);

  return {
    onPointerDown: onPressStart,
    onPointerUp: onPressEnd,
    onPointerLeave: onPressEnd,
    onPointerCancel: onPressEnd,
    onClick,
  };
}
