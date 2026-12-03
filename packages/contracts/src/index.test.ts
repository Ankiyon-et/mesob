import { describe, expect, it } from 'vitest';
import { contractsPackageName } from './index';

describe('@bruh/contracts', () => {
  it('is wired into the workspace', () => {
    expect(contractsPackageName).toBe('@bruh/contracts');
  });
});
