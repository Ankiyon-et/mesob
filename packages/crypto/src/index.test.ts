import { describe, expect, it } from 'vitest';
import {
  decryptBlob,
  decryptFromSurvivor,
  decryptJson,
  deriveKek,
  encryptBlob,
  encryptForOrg,
  encryptJson,
  fromBase64,
  generateDek,
  generateOrgKeyPair,
  nextChainHash,
  PBKDF2_ITERATIONS,
  randomBytes,
  sha256,
  toBase64,
  toHex,
  unwrapDek,
  verifyChain,
  wrapDek,
  type ChainEnvelope,
} from './index';

async function makeChain(length: number): Promise<ChainEnvelope[]> {
  const envelopes: ChainEnvelope[] = [];
  let previousHash = '0'.repeat(64);

  for (let index = 0; index < length; index += 1) {
    const iv = `iv-${index}`;
    const ciphertext = `ciphertext-${index}`;
    const createdAt = `2026-12-04T10:00:0${index}.000Z`;
    const chainHash = await nextChainHash(previousHash, iv, ciphertext, createdAt);
    envelopes.push({ iv, ciphertext, createdAt, chainHash });
    previousHash = chainHash;
  }

  return envelopes;
}

describe('@bruh/crypto', () => {
  it('generates random bytes and converts encodings', async () => {
    const bytes = await randomBytes(16);
    expect(bytes).toHaveLength(16);
    expect(await fromBase64(await toBase64(bytes))).toEqual(bytes);
    expect(await toHex(new Uint8Array([0, 15, 255]))).toBe('000fff');
    expect(PBKDF2_ITERATIONS).toBe(600_000);
  });

  it('computes SHA-256 hex', async () => {
    expect(await sha256(new TextEncoder().encode('abc'))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('derives deterministic KEKs and different keys for different salts', async () => {
    const salt = new Uint8Array(16).fill(1);
    const otherSalt = new Uint8Array(16).fill(2);
    const first = await deriveKek('123456', salt, 1_000);
    const second = await deriveKek('123456', salt, 1_000);
    const different = await deriveKek('123456', otherSalt, 1_000);
    const data = new TextEncoder().encode('key check');
    const kekEncrypted = await encryptBlob(first, data);
    expect(new Uint8Array(await decryptBlob(second, kekEncrypted))).toEqual(data);
    await expect(decryptBlob(different, kekEncrypted)).rejects.toThrow();
  });

  it('wraps and unwraps a DEK; a wrong KEK throws', async () => {
    const kek = await deriveKek('123456', new Uint8Array(16), 1_000);
    const wrongKek = await deriveKek('654321', new Uint8Array(16), 1_000);
    const dek = await generateDek();
    const unwrapped = await unwrapDek(await wrapDek(dek, kek), kek);
    const envelope = await encryptJson(dek, { ok: true });

    expect(await decryptJson(unwrapped, envelope)).toEqual({ ok: true });
    await expect(unwrapDek(await wrapDek(dek, kek), wrongKek)).rejects.toThrow();
  });

  it('encrypts and decrypts JSON, generates unique IVs, and rejects tampering', async () => {
    const dek = await generateDek();
    expect(await decryptJson(dek, await encryptJson(dek, { nested: [1, 2] }))).toEqual({
      nested: [1, 2],
    });

    const ivs = new Set<string>();
    for (let index = 0; index < 1_000; index += 1) {
      ivs.add((await encryptJson(dek, { index })).iv);
    }
    expect(ivs.size).toBe(1_000);

    const encrypted = await encryptJson(dek, { authenticated: true });
    const ciphertext = await fromBase64(encrypted.ciphertext);
    ciphertext[0]! ^= 1;
    await expect(
      decryptJson(dek, { ...encrypted, ciphertext: await toBase64(ciphertext) }),
    ).rejects.toThrow();
  });

  it('encrypts and decrypts a 2 MB binary blob', async () => {
    const dek = await generateDek();
    const bytes = new Uint8Array(2 * 1024 * 1024);
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = index % 251;

    expect(new Uint8Array(await decryptBlob(dek, await encryptBlob(dek, bytes)))).toEqual(bytes);
  });

  it('verifies valid chains and rejects edited, deleted, or reordered records', async () => {
    const chain = await makeChain(3);
    const [first, second, third] = chain as [ChainEnvelope, ChainEnvelope, ChainEnvelope];

    expect(await verifyChain(chain, third.chainHash)).toBe(true);
    expect(await verifyChain([first, { ...second, ciphertext: 'edited' }, third])).toBe(false);
    expect(await verifyChain([first, third])).toBe(false);
    expect(await verifyChain([second, first, third])).toBe(false);
    expect(await verifyChain(chain.slice(0, 2))).toBe(true);
    expect(await verifyChain(chain.slice(0, 2), third.chainHash)).toBe(false);
  });

  it('round-trips an organization encrypted payload; another org key fails', async () => {
    const org = await generateOrgKeyPair();
    const otherOrg = await generateOrgKeyPair();
    const publicJwk = JSON.stringify(
      await globalThis.crypto.subtle.exportKey('jwk', org.publicKey),
    );
    const plaintext = new TextEncoder().encode('encrypted referral');
    const payload = await encryptForOrg(publicJwk, plaintext);

    expect(new Uint8Array(await decryptFromSurvivor(org.privateKey, payload))).toEqual(plaintext);
    await expect(decryptFromSurvivor(otherOrg.privateKey, payload)).rejects.toThrow();
  });

  it.todo(
    'tryUnlock: real PIN returns real; duress returns duress and then real returns none; wrong returns none',
  );
  it.todo('backup export imported into an empty database restores identical decrypted entries');
});
