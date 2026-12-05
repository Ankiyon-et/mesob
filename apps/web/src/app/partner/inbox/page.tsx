'use client';

import { decryptFromSurvivor, type OrgEncryptedPayload } from '@bruh/crypto';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckCircle2,
  EmptyState,
  FileText,
  Input,
  Label,
  PageHeader,
} from '@bruh/ui';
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
  notes: string;
}>;

type ReferralPayload = Readonly<{
  sharedAt: string;
  entries: readonly {
    createdAt: string;
    title: string;
    description?: string;
    tags?: readonly string[];
    media?: readonly { kind: 'image' | 'audio'; dataUrl: string }[];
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
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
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

  const setStatus = async (id: string, status: 'contacted' | 'closed') => {
    await fetch(`/api/partner/referrals/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setReferrals((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const saveNote = async (id: string, note: string) => {
    await fetch(`/api/partner/referrals/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note }),
    });
    setReferrals((prev) => prev.map((r) => (r.id === id ? { ...r, notes: note } : r)));
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Referral inbox"
        description="Decrypt incoming referrals locally using your organization's private key."
      />

      {!privateKey ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Load private key</CardTitle>
            <CardDescription>
              Load your organization&apos;s private key file to decrypt referrals. The key never
              leaves this browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="keyfile">Private key file</Label>
              <input
                ref={fileRef}
                id="keyfile"
                type="file"
                accept=".json,.key"
                className="border-input bg-background file:bg-secondary file:text-secondary-foreground flex min-h-12 w-full rounded-lg border px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1 file:text-sm file:font-medium"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="keypass">Passphrase (if the file is encrypted)</Label>
              <Input
                id="keypass"
                type="password"
                value={passphrase}
                onChange={(event) => setPassphrase(event.target.value)}
              />
            </div>
            <Button type="button" className="min-h-12" onClick={() => void loadKey()}>
              Load key
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-success/40">
          <CardContent className="flex items-center gap-2.5 p-4">
            <CheckCircle2 className="text-success size-5 shrink-0" aria-hidden />
            <p className="text-success text-sm font-medium">
              Private key loaded — decryption happens locally.
            </p>
          </CardContent>
        </Card>
      )}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}

      {referrals.length === 0 ? (
        <EmptyState icon={<FileText />} title="No referrals yet." />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {referrals.map((referral) => (
            <Card key={referral.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="font-mono text-lg tracking-widest">
                    {referral.caseCode}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        referral.status === 'new'
                          ? 'default'
                          : referral.status === 'closed'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {referral.status}
                    </Badge>
                    <span className="text-muted-foreground text-xs">
                      {new Date(referral.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {decrypted[referral.id] ? (
                  <div className="flex flex-col gap-3">
                    {(decrypted[referral.id]?.entries ?? []).map((entry, index) => (
                      <div key={index} className="bg-muted/60 rounded-lg p-3">
                        <p className="text-foreground text-sm font-medium">{entry.title}</p>
                        <p className="text-muted-foreground text-xs">{entry.createdAt}</p>
                        {entry.description ? (
                          <p className="text-foreground mt-1.5 text-sm leading-6 whitespace-pre-wrap">
                            {entry.description}
                          </p>
                        ) : null}
                        {(entry.media ?? []).map((item, mediaIndex) =>
                          item.kind === 'image' ? (
                            // eslint-disable-next-line @next/next/no-img-element -- data URLs from decrypted payloads, not remote images
                            <img
                              key={mediaIndex}
                              src={item.dataUrl}
                              alt=""
                              className="mt-2 max-h-48 rounded-md"
                            />
                          ) : (
                            <audio
                              key={mediaIndex}
                              controls
                              src={item.dataUrl}
                              className="mt-2 w-full"
                            />
                          ),
                        )}
                      </div>
                    ))}
                    <div className="border-border rounded-md border p-3">
                      <p className="mb-2 text-sm font-medium">Next steps</p>
                      <ol className="text-muted-foreground list-decimal space-y-1 pl-5 text-sm">
                        <li>Wait for the survivor to contact you and quote the case code.</li>
                        <li>Verify the case code matches before discussing any details.</li>
                        <li>Assess immediate safety and connect them to the right service.</li>
                        <li>Record your own case notes below, then update the status.</li>
                        <li>Mark closed once the survivor is connected to ongoing support.</li>
                      </ol>
                    </div>
                    <div>
                      <Label htmlFor={`note-${referral.id}`}>Case note (staff only)</Label>
                      <textarea
                        id={`note-${referral.id}`}
                        className="border-border bg-background mt-1 min-h-20 w-full rounded-md border p-2 text-sm"
                        value={noteDrafts[referral.id] ?? referral.notes}
                        onChange={(event) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [referral.id]: event.target.value,
                          }))
                        }
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="mt-1 min-h-10"
                        onClick={() => void saveNote(referral.id, noteDrafts[referral.id] ?? '')}
                      >
                        Save note
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      {referral.status === 'opened' ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-12 flex-1"
                          onClick={() => void setStatus(referral.id, 'contacted')}
                        >
                          Mark contacted
                        </Button>
                      ) : null}
                      {referral.status === 'opened' || referral.status === 'contacted' ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-12 flex-1"
                          onClick={() => void setStatus(referral.id, 'closed')}
                        >
                          Mark closed
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    className="min-h-12 w-full"
                    disabled={!privateKey}
                    onClick={() => void open(referral)}
                  >
                    Decrypt and open
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
