import { validateEnv } from './shared/config/env';

export function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    validateEnv();
  }
}
