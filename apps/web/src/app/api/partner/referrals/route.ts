import { db } from '@bruh/db';
import { NextResponse } from 'next/server';
import { readSession } from '@/shared/partner-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const referrals = await db.referral.findMany({
    where: { orgId: session.orgId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      caseCode: true,
      status: true,
      createdAt: true,
      ephemeralPublicKey: true,
      iv: true,
      ciphertext: true,
      notes: true,
    },
  });
  return NextResponse.json({ referrals });
}
