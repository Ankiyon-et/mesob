import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';

describe('validateEnv', () => {
  it('applies safe local defaults', () => {
    const env = validateEnv({});
    expect(env.public.NEXT_PUBLIC_QUICK_EXIT_URL).toBe('https://www.google.com');
    expect(env.server.AI_TIMEOUT_MS).toBe(3_000);
  });

  it('accepts valid server and public values', () => {
    const env = validateEnv({
      DATABASE_URL: 'postgresql://bruh:change-me@localhost:5432/bruh',
      AI_SERVICE_URL: 'http://localhost:8000',
      AI_TIMEOUT_MS: '1500',
      NEXT_PUBLIC_QUICK_EXIT_URL: 'https://example.com',
    });
    expect(env.server.AI_TIMEOUT_MS).toBe(1_500);
    expect(env.public.NEXT_PUBLIC_QUICK_EXIT_URL).toBe('https://example.com');
  });

  it('fails clearly for invalid values', () => {
    expect(() =>
      validateEnv({ AI_SERVICE_URL: 'not-a-url', NEXT_PUBLIC_QUICK_EXIT_URL: 'also-bad' }),
    ).toThrow(/Invalid environment configuration/);
  });

  it('requires the partner secret in production', () => {
    expect(() => validateEnv({ NODE_ENV: 'production' })).toThrow(/PARTNER_AUTH_SECRET/);
    expect(() =>
      validateEnv({ NODE_ENV: 'production', PARTNER_AUTH_SECRET: 'x'.repeat(32) }),
    ).not.toThrow();
  });
});
