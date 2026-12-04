'use client';

import { useEffect, useRef } from 'react';

export function useVisibilityChange(onHidden: () => void) {
  const callbackRef = useRef(onHidden);

  useEffect(() => {
    callbackRef.current = onHidden;
  }, [onHidden]);

  useEffect(() => {
    const listener = () => {
      if (document.visibilityState === 'hidden') callbackRef.current();
    };

    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  }, []);
}
