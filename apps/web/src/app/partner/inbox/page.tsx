'use client';

import { decryptFromSurvivor, type OrgEncryptedPayload } from '@bruh/crypto';
import { Button, Input, Label } from '@bruh/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

type ReferralRow = Readonly<{
  id: string;
  caseCode: string;
  status: string;
  createdAt: string;
  ephemeralPublicKey: string;
  iv: string;
  ciphertext: string;
}>;

type ReferralPayload = Readonly<{
  sharedAt: string;
  entries: readonly {
    createdAt: string;
    title: string;
    description?: string;
    tags?: readonly string[];
  }[];
}>;

async function importPrivateKey(file: File, passphrase: string): Promise<CryptoKey> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Record<string, unknown>;
  let jwk: JsonWebKey;
  if (parsed.kty) {
    jwk = parsed as unknown as JsonWebKey;
  } else {
    // passphrase-encrypted export: {v:1, salt, iv, ciphertext} holding the JWK json
    const salt = Uint8Array.from(atob(parsed.salt as string), (c) => c.charCodeAt(0));
    const material = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(passphrase),
      'PBKDF2',
      false,
      ['deriveKey'],
    );
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );
    const iv = Uint8Array.from(atob(parsed.iv as string), (c) => c.charCodeAt(0));
    const ciphertext = Uint8Array.from(atob(parsed.ciphertext as string), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    jwk = JSON.parse(new TextDecoder().decode(plain)) as JsonWebKey;
  }
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, false, [
    'deriveBits',
  ]);
}

export default function PartnerInboxPage() {
  const router = useRouter();
  const [referrals, setReferrals] = useState<readonly ReferralRow[]>([]);
  const [privateKey, setPrivateKey] = useState<CryptoKey | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [decrypted, setDecrypted] = useState<Record<string, ReferralPayload>>({});
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/partner/referrals')
      .then((res) => {
        if (res.status === 401) {
          router.push('/partner/login');
          return { referrals: [] };
        }
        return res.json();
      })
      .then((body: { referrals: ReferralRow[] }) => setReferrals(body.referrals ?? []))
      .catch(() => setReferrals([]));
  }, [router]);

  const loadKey = async () => {
    setError('');
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    try {
      setPrivateKey(await importPrivateKey(file, passphrase));
    } catch {
      setError('Could not load the private key. Check the file and passphrase.');
    }
  };

  const open = async (referral: ReferralRow) => {
    if (!privateKey) return;
    try {
      const plain = await decryptFromSurvivor(privateKey, {
        ephemeralPublicKey: referral.ephemeralPublicKey,
        iv: referral.iv,
        ciphertext: referral.ciphertext,
      } as OrgEncryptedPayload);
      const payload = JSON.parse(new TextDecoder().decode(plain)) as ReferralPayload;
      setDecrypted((prev) => ({ ...prev, [referral.id]: payload }));
      if (referral.status === 'new') {
        await fetch(`/api/partner/referrals/${referral.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'opened' }),
        });
      }
    } catch {
      setError('This referral could not be decrypted with the loaded key.');
    }
  };

  const close = async (id: string) => {
    await fetch(`/api/partner/referrals/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'closed' }),
    });
    setReferrals((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'closed' } : r)));
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Referral inbox</h1>

      {!privateKey ? (
        <div className="border-border flex flex-col gap-3 rounded-md border p-4">
          <p className="text-muted-foreground text-sm">
            Load your organization&apos;s private key file to decrypt referrals. The key never
            leaves this browser.
          </p>
          <div>
            <Label htmlFor="keyfile">Private key file</Label>
            <input ref={fileRef} id="keyfile" type="file" accept=".json,.key" className="block" />
          </div>
          <div>
            <Label htmlFor="keypass">Passphrase (if the file is encrypted)</Label>
            <Input
              id="keypass"
              type="password"
              className="min-h-12"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
            />
          </div>
          <Button type="button" className="min-h-12" onClick={() => void loadKey()}>
            Load key
          </Button>
        </div>
      ) : (
        <p className="text-sm text-green-700">Private key loaded — decryption happens locally.</p>
      )}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}

      {referrals.length === 0 ? (
        <p className="text-muted-foreground text-sm">No referrals yet.</p>
      ) : (
        referrals.map((referral) => (
          <div key={referral.id} className="border-border rounded-md border p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-lg tracking-widest">{referral.caseCode}</p>
              <p className="text-muted-foreground text-xs">
                {referral.status} · {new Date(referral.createdAt).toLocaleString()}
              </p>
            </div>
            {decrypted[referral.id] ? (
              <div className="mt-3 flex flex-col gap-2">
                {(decrypted[referral.id]?.entries ?? []).map((entry, index) => (
                  <div key={index} className="bg-muted rounded-md p-3">
                    <p className="text-sm font-medium">{entry.title}</p>
                    <p className="text-muted-foreground text-xs">{entry.createdAt}</p>
                    {entry.description ? (
                      <p className="mt-1 text-sm whitespace-pre-wrap">{entry.description}</p>
                    ) : null}
                  </div>
                ))}
                {referral.status !== 'closed' ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-12"
                    onClick={() => void close(referral.id)}
                  >
                    Mark closed
                  </Button>
                ) : null}
              </div>
            ) : (
              <Button
                type="button"
                className="mt-3 min-h-12"
                disabled={!privateKey}
                onClick={() => void open(referral)}
              >
                Decrypt and open
              </Button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
