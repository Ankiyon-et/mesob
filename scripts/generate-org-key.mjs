/* eslint-disable no-undef, no-console -- Node CLI script: console output is its purpose */
// Generates an org ECDH P-256 keypair for the referral flow.
// Usage: node scripts/generate-org-key.mjs <passphrase>
// Prints the public JWK (set DEMO_ORG_PUBLIC_JWK before seeding) and writes
// org-private-key.json — a passphrase-encrypted export for the partner portal.
import { writeFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';

const { subtle } = webcrypto;
const passphrase = process.argv[2] ?? 'demo-passphrase';

const pair = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const publicJwk = await subtle.exportKey('jwk', pair.publicKey);
const privateJwk = await subtle.exportKey('jwk', pair.privateKey);

const salt = webcrypto.getRandomValues(new Uint8Array(16));
const iv = webcrypto.getRandomValues(new Uint8Array(12));
const material = await subtle.importKey(
  'raw',
  new TextEncoder().encode(passphrase),
  'PBKDF2',
  false,
  ['deriveKey'],
);
const key = await subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 },
  material,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const ciphertext = await subtle.encrypt(
  { name: 'AES-GCM', iv },
  key,
  new TextEncoder().encode(JSON.stringify(privateJwk)),
);
const b64 = (buf) => Buffer.from(buf).toString('base64');

writeFileSync(
  'org-private-key.json',
  JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), ciphertext: b64(ciphertext) }, null, 2),
);
console.log('DEMO_ORG_PUBLIC_JWK=' + JSON.stringify(publicJwk));
console.log('wrote org-private-key.json (passphrase-encrypted; keep it safe, never commit it)');
