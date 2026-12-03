import { describe, expect, it } from 'vitest';
import { cryptoPackageName } from './index';

describe('@bruh/crypto', () => {
  it('is wired into the workspace', () => {
    expect(cryptoPackageName).toBe('@bruh/crypto');
  });
});
