'use client';

import { useEffect, useRef } from 'react';

const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'touchstart'] as const;

export function useIdleTimer(ms: number, onIdle: () => void) {
  const callbackRef = useRef(onIdle);

  useEffect(() => {
    callbackRef.current = onIdle;
  }, [onIdle]);

  useEffect(() => {
    let timeout = 0;
    const reset = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => callbackRef.current(), ms);
    };

    reset();
    for (const event of activityEvents) window.addEventListener(event, reset, { passive: true });

    return () => {
      window.clearTimeout(timeout);
      for (const event of activityEvents) window.removeEventListener(event, reset);
    };
  }, [ms]);
}
