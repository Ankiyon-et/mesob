import { db } from '@bruh/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const orgs = await db.organization.findMany({
    where: { isVerified: true },
    select: { id: true, name: true, publicKeyJwk: true },
  });
  return NextResponse.json({ orgs });
}
