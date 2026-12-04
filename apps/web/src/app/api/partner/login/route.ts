import { db } from '@bruh/db';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSession, verifyPassword } from '@/shared/partner-auth';

export const dynamic = 'force-dynamic';

const Login = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  let parsed;
  try {
    parsed = Login.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'invalid-request' }, { status: 400 });
  }
  const user = await db.partnerUser.findUnique({ where: { email: parsed.email } });
  if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
    return NextResponse.json({ error: 'invalid-credentials' }, { status: 401 });
  }
  await createSession(user.id, user.orgId);
  const org = await db.organization.findUnique({ where: { id: user.orgId } });
  return NextResponse.json({
    orgId: user.orgId,
    orgName: org?.name ?? '',
    publicKeyJwk: org?.publicKeyJwk ?? '',
  });
}
