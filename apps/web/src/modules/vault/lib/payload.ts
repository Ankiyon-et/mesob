import { encryptJson, sha256 } from '@bruh/crypto';

const encoder = new TextEncoder();

/** Canonical JSON with sorted keys so hashes are stable across writes. */
export function canonicalize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalize(v)}`).join(',')}}`;
  }
  return JSON.stringify(value) as string;
}

/** Computes the plaintext hash of a payload excluding the hash field itself. */
export async function payloadHash(payload: Record<string, unknown>): Promise<string> {
  const { plaintextSha256: _ignored, ...rest } = payload;
  return sha256(encoder.encode(canonicalize(rest)));
}

/** Recomputes and compares the plaintext hash of a decrypted payload. */
export async function verifyPayloadHash(payload: Record<string, unknown>): Promise<boolean> {
  const expected = payload.plaintextSha256;
  if (typeof expected !== 'string') return false;
  return (await payloadHash(payload)) === expected;
}

export async function encryptPayload(dek: CryptoKey, payload: Record<string, unknown>) {
  return encryptJson(dek, payload);
}
