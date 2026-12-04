import type { HelpResource } from '@bruh/contracts';
import { describe, expect, it } from 'vitest';
import { triageResources } from './rules';

const resource = (id: string, category: string, region: string, verified = true): HelpResource => ({
  id,
  name: { en: id, am: id, om: id },
  description: { en: id, am: id, om: id },
  category: category as HelpResource['category'],
  phones: ['991'],
  region,
  hours: { en: '24h', am: '24h', om: '24h' },
  servicesOffered: ['help'],
  isFree: true,
  acceptsReferrals: false,
  verifiedBy: 'test',
  ...(verified ? { lastVerifiedDate: '2026-01-01' } : {}),
});

const all = [
  resource('police', 'police', 'national'),
  resource('legal-aid', 'legal', 'addis-ababa'),
  resource('shelter', 'shelter', 'addis-ababa'),
  resource('unverified-ngo', 'legal', 'national', false),
];

describe('triageResources', () => {
  it('never returns unverified entries', () => {
    const result = triageResources({ safeNow: true, need: 'legal', region: 'addis-ababa' }, all);
    expect(result.resources.every((item) => item.id !== 'unverified-ngo')).toBe(true);
  });

  it('routes unsafe survivors to emergency contacts immediately', () => {
    const result = triageResources({ safeNow: false } as never, all);
    expect(result.urgent).toBe(true);
    expect(result.resources.some((item) => item.category === 'police')).toBe(true);
  });

  it('matches the requested need and region', () => {
    const result = triageResources({ safeNow: true, need: 'legal', region: 'addis-ababa' }, all);
    expect(result.resources.some((item) => item.id === 'legal-aid')).toBe(true);
  });

  it('always includes national services regardless of region', () => {
    const result = triageResources({ safeNow: true, need: 'emergency', region: 'oromia' }, all);
    expect(result.resources.some((item) => item.id === 'police')).toBe(true);
  });
});
