import { create } from 'zustand';

export type Mode = 'disguise' | 'setup' | 'vault' | 'decoy';

export type Screen =
  | 'home'
  | 'entries'
  | 'editor'
  | 'triage'
  | 'assistant'
  | 'safetyPlan'
  | 'allies'
  | 'export'
  | 'referral'
  | 'settings';

export type ScreenParams = Readonly<Record<string, string | number | boolean | undefined>>;

export type AppState = Readonly<{
  mode: Mode;
  screen: Screen;
  screenParams?: ScreenParams;
  beginSetup: () => void;
  unlock: (mode?: Extract<Mode, 'vault' | 'decoy'>) => void;
  lock: () => void;
  goTo: (screen: Screen, params?: ScreenParams) => void;
  wipe: () => void;
}>;

const initialState = {
  mode: 'disguise' as Mode,
  screen: 'home' as Screen,
  screenParams: undefined,
};

export const useAppStore = create<AppState>()((set) => ({
  ...initialState,
  beginSetup() {
    set({ mode: 'setup', screen: 'home', screenParams: undefined });
  },
  unlock(mode = 'vault') {
    set({ mode, screen: 'home', screenParams: undefined });
  },
  lock() {
    set({ ...initialState });
  },
  goTo(screen, params) {
    set({ screen, screenParams: params });
  },
  wipe() {
    set({ ...initialState });
  },
}));

export function resetAppStore() {
  useAppStore.setState({ ...initialState });
}
