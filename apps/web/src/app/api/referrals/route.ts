import { db } from '@bruh/db';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const CASE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const CreateReferral = z.object({
  orgId: z.string().min(1),
  ephemeralPublicKey: z.string().min(1),
  iv: z.string().min(1),
  ciphertext: z.string().min(1),
});

function caseCode(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => CASE_ALPHABET[b % CASE_ALPHABET.length]).join('');
}

export async function POST(request: Request) {
  let parsed;
  try {
    parsed = CreateReferral.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'invalid-request' }, { status: 400 });
  }
  const org = await db.organization.findUnique({ where: { id: parsed.orgId } });
  if (!org) return NextResponse.json({ error: 'unknown-org' }, { status: 404 });

  // Routing metadata only: org, case code, timestamp. The payload is ciphertext.
  const referral = await db.referral.create({
    data: {
      orgId: parsed.orgId,
      caseCode: caseCode(),
      ephemeralPublicKey: parsed.ephemeralPublicKey,
      iv: parsed.iv,
      ciphertext: parsed.ciphertext,
    },
  });
  return NextResponse.json({ caseCode: referral.caseCode }, { status: 201 });
}
