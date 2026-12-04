export const PBKDF2_ITERATIONS = 600_000;
export const SALT_BYTES = 16;
export const IV_BYTES = 12;

const subtle = globalThis.crypto.subtle;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type EncryptedData = Readonly<{ iv: string; ciphertext: string }>;
export type ChainEnvelope = Readonly<{
  iv: string;
  ciphertext: string;
  createdAt: string;
  chainHash: string;
}>;
export type OrgEncryptedPayload = Readonly<{ ephemeralPublicKey: string } & EncryptedData>;

function asBytes(input: ArrayBuffer | Uint8Array): Uint8Array<ArrayBuffer> {
  return new Uint8Array(input instanceof Uint8Array ? input : new Uint8Array(input));
}

export async function randomBytes(n: number) {
  const bytes = new Uint8Array(n);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

export async function toBase64(input: ArrayBuffer | Uint8Array) {
  const bytes = asBytes(input);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

export async function fromBase64(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export async function toHex(input: ArrayBuffer | Uint8Array) {
  return [...asBytes(input)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function sha256(input: ArrayBuffer | Uint8Array) {
  return toHex(await subtle.digest('SHA-256', asBytes(input)));
}

export async function deriveKek(pin: string, salt: Uint8Array, iterations = PBKDF2_ITERATIONS) {
  const material = await subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: asBytes(salt), iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function generateDek() {
  return subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

async function encryptWithKey(
  key: CryptoKey,
  bytes: ArrayBuffer | Uint8Array,
): Promise<EncryptedData> {
  const iv = await randomBytes(IV_BYTES);
  const ciphertext = await subtle.encrypt({ name: 'AES-GCM', iv }, key, asBytes(bytes));
  return { iv: await toBase64(iv), ciphertext: await toBase64(ciphertext) };
}

async function decryptWithKey(key: CryptoKey, data: EncryptedData) {
  const iv = await fromBase64(data.iv);
  const ciphertext = await fromBase64(data.ciphertext);
  return subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
}

export async function wrapDek(dek: CryptoKey, kek: CryptoKey) {
  return encryptWithKey(kek, await subtle.exportKey('raw', dek));
}

export async function unwrapDek(wrapped: EncryptedData, kek: CryptoKey) {
  return subtle.importKey('raw', await decryptWithKey(kek, wrapped), { name: 'AES-GCM' }, true, [
    'encrypt',
    'decrypt',
  ]);
}

export async function encryptJson(dek: CryptoKey, value: unknown) {
  return encryptWithKey(dek, encoder.encode(JSON.stringify(value)));
}

export async function decryptJson<T = unknown>(
  dek: CryptoKey,
  envelope: EncryptedData,
): Promise<T> {
  return JSON.parse(decoder.decode(await decryptWithKey(dek, envelope))) as T;
}

export async function encryptBlob(dek: CryptoKey, input: ArrayBuffer | Uint8Array) {
  return encryptWithKey(dek, input);
}

export async function decryptBlob(dek: CryptoKey, envelope: EncryptedData) {
  return decryptWithKey(dek, envelope);
}

export async function nextChainHash(
  prev: string,
  iv: string,
  ciphertext: string,
  createdAt: string,
) {
  return sha256(encoder.encode(prev + iv + ciphertext + createdAt));
}

export const CHAIN_GENESIS = '0'.repeat(64);

/**
 * Verifies a full hash chain starting from the genesis value. Every envelope's
 * chainHash is recomputed, including the first — passing a subset that does not
 * start at the real first envelope correctly fails verification.
 */
export async function verifyChain(envelopes: readonly ChainEnvelope[], expectedChainHead?: string) {
  if (expectedChainHead !== undefined) {
    const latest = envelopes.at(-1);
    if (!latest || latest.chainHash !== expectedChainHead) return false;
  }

  let previousChainHash = CHAIN_GENESIS;
  for (const envelope of envelopes) {
    const expected = await nextChainHash(
      previousChainHash,
      envelope.iv,
      envelope.ciphertext,
      envelope.createdAt,
    );
    if (expected !== envelope.chainHash) return false;
    previousChainHash = envelope.chainHash;
  }
  return true;
}

export async function generateOrgKeyPair() {
  return subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
}

async function deriveOrgEncryptionKey(privateKey: CryptoKey, publicKey: CryptoKey) {
  const shared = await subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256);
  const hkdf = await subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new Uint8Array(32),
      info: encoder.encode('bruh-enat-org-referral-v1'),
    },
    hkdf,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptForOrg(
  orgPublicJwk: string,
  bytes: ArrayBuffer | Uint8Array,
): Promise<OrgEncryptedPayload> {
  const orgPublicKey = await subtle.importKey(
    'jwk',
    JSON.parse(orgPublicJwk) as JsonWebKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const ephemeral = await generateOrgKeyPair();
  const key = await deriveOrgEncryptionKey(ephemeral.privateKey, orgPublicKey);
  const encrypted = await encryptWithKey(key, bytes);
  const ephemeralPublicKey = JSON.stringify(await subtle.exportKey('jwk', ephemeral.publicKey));
  return { ephemeralPublicKey, ...encrypted };
}

export async function decryptFromSurvivor(orgPrivateKey: CryptoKey, payload: OrgEncryptedPayload) {
  const ephemeralPublicKey = await subtle.importKey(
    'jwk',
    JSON.parse(payload.ephemeralPublicKey) as JsonWebKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const key = await deriveOrgEncryptionKey(orgPrivateKey, ephemeralPublicKey);
  return decryptWithKey(key, payload);
}
