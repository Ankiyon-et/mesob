import { describe, expect, it } from 'vitest';
import {
  AssistRequest,
  AssistResponse,
  EncryptedEnvelope,
  EncryptedReferral,
  HelpResource,
  IncidentPayload,
  LOCALES,
  LocalizedString,
  TranscribeResponse,
} from './index';

const hex64 = 'a'.repeat(64);
const uuid = '123e4567-e89b-42d3-a456-426614174000';
const localized = { en: 'English', am: 'አማርኛ', om: 'Afaan Oromoo' };

describe('@bruh/contracts', () => {
  it('validates localized strings and locales', () => {
    expect(LOCALES).toEqual(['en', 'am', 'om']);
    expect(LocalizedString.parse(localized)).toEqual(localized);
    expect(LocalizedString.safeParse({ en: 'English', am: '', om: 'Afaan' }).success).toBe(false);
  });

  it('validates encrypted envelopes', () => {
    const envelope = {
      id: uuid,
      version: 1,
      kind: 'incident',
      createdAt: '2026-12-04T10:00:00.000Z',
      iv: 'aXY=',
      ciphertext: 'Y2lwaGVy',
      chainHash: hex64,
      prevId: null,
    };
    expect(EncryptedEnvelope.parse(envelope)).toEqual(envelope);
    expect(EncryptedEnvelope.safeParse({ ...envelope, chainHash: 'bad' }).success).toBe(false);
  });

  it('validates incident payloads and defaults arrays', () => {
    const parsed = IncidentPayload.parse({
      title: 'Incident',
      description: 'Description',
      plaintextSha256: hex64,
    });
    expect(parsed.mediaIds).toEqual([]);
    expect(parsed.tags).toEqual([]);
    expect(
      IncidentPayload.safeParse({ title: 'x'.repeat(121), description: '', plaintextSha256: hex64 })
        .success,
    ).toBe(false);
  });

  it('validates help resources', () => {
    const resource = {
      id: 'resource-1',
      name: localized,
      description: localized,
      category: 'legal',
      phones: ['0110000000'],
      region: 'addis-ababa',
      hours: localized,
      servicesOffered: ['legal aid'],
      isFree: true,
      verifiedBy: 'R4',
      lastVerifiedDate: '2026-12-04',
    };
    expect(HelpResource.parse(resource).acceptsReferrals).toBe(false);
    expect(HelpResource.safeParse({ ...resource, phones: [] }).success).toBe(false);
    expect(HelpResource.safeParse({ ...resource, category: 'unknown' }).success).toBe(false);
  });

  it('validates assistant contracts', () => {
    expect(AssistRequest.parse({ query: 'help', language: 'am' })).toBeTruthy();
    expect(AssistRequest.safeParse({ query: '', language: 'am' }).success).toBe(false);
    expect(
      AssistResponse.parse({
        answer: 'answer',
        recommendedResourceIds: [],
        isEmergency: false,
        disclaimer: 'd',
        source: 'server',
      }),
    ).toBeTruthy();
    expect(
      TranscribeResponse.parse({ transcript: 'text', structuredDraft: { summary: 'summary' } }),
    ).toBeTruthy();
  });

  it('validates encrypted referrals', () => {
    const referral = {
      orgId: 'org-1',
      caseCode: 'CASE-CODE-1',
      ephemeralPublicKey: '{}',
      iv: 'aXY=',
      ciphertext: 'Y2lwaGVy',
      createdAt: '2026-12-04T10:00:00.000Z',
    };
    expect(EncryptedReferral.parse(referral).status).toBe('new');
    expect(EncryptedReferral.safeParse({ ...referral, caseCode: 'x' }).success).toBe(false);
  });
});
