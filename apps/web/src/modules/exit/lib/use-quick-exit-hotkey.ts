'use client';

import { useEffect, useRef } from 'react';

const DOUBLE_ESCAPE_MS = 1_000;

/** Triggers the callback when Escape is pressed twice within one second (desktop). */
export function useQuickExitHotkey(onTrigger: () => void) {
  const lastEscapeRef = useRef(0);
  const callbackRef = useRef(onTrigger);
  useEffect(() => {
    callbackRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const now = Date.now();
      if (now - lastEscapeRef.current < DOUBLE_ESCAPE_MS) {
        lastEscapeRef.current = 0;
        callbackRef.current();
        return;
      }
      lastEscapeRef.current = now;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
