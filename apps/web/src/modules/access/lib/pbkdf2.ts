import { fromBase64, PBKDF2_ITERATIONS, toBase64 } from '@bruh/crypto';

const subtle = globalThis.crypto.subtle;
const encoder = new TextEncoder();

/** Raw PBKDF2-SHA256 bits, base64-encoded. Used for verifier hashes, never as a key. */
export async function pbkdf2Hash(
  pin: string,
  salt: Uint8Array,
  iterations = PBKDF2_ITERATIONS,
): Promise<string> {
  const material = await subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as Uint8Array<ArrayBuffer>, iterations },
    material,
    256,
  );
  return toBase64(new Uint8Array(bits));
}

/** Constant-time string comparison for equal-length base64 values. */
export function verifierEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return diff === 0;
}

export { fromBase64 };
