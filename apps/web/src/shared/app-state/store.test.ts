import { beforeEach, describe, expect, it } from 'vitest';
import { resetAppStore, useAppStore } from './store';

describe('app state store', () => {
  beforeEach(() => resetAppStore());

  it('starts in the neutral disguise mode', () => {
    expect(useAppStore.getState().mode).toBe('disguise');
    expect(useAppStore.getState().screen).toBe('home');
  });

  it('changes screens without routing state', () => {
    useAppStore.getState().unlock();
    useAppStore.getState().goTo('editor', { id: 'draft-1' });

    expect(useAppStore.getState().mode).toBe('vault');
    expect(useAppStore.getState().screen).toBe('editor');
    expect(useAppStore.getState().screenParams).toEqual({ id: 'draft-1' });
  });

  it('lock returns to the disguise home state', () => {
    useAppStore.getState().unlock('decoy');
    useAppStore.getState().goTo('settings');
    useAppStore.getState().lock();

    expect(useAppStore.getState().mode).toBe('disguise');
    expect(useAppStore.getState().screen).toBe('home');
  });
});
