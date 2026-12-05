import { db } from '@bruh/db';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readSession } from '@/shared/partner-auth';

export const dynamic = 'force-dynamic';

const Update = z
  .object({
    status: z.enum(['opened', 'contacted', 'closed']).optional(),
    note: z.string().max(2000).optional(),
  })
  .refine((body) => body.status !== undefined || body.note !== undefined);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await context.params;
  let parsed;
  try {
    parsed = Update.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'invalid-request' }, { status: 400 });
  }
  const referral = await db.referral.findUnique({ where: { id } });
  if (!referral || referral.orgId !== session.orgId) {
    return NextResponse.json({ error: 'not-found' }, { status: 404 });
  }
  const data: { status?: string; notes?: string } = {};
  if (parsed.status !== undefined) data.status = parsed.status;
  if (parsed.note !== undefined) data.notes = parsed.note;
  await db.referral.update({ where: { id }, data });
  const action = parsed.status !== undefined ? `referral.${parsed.status}` : 'referral.note';
  await db.auditLog.create({
    data: { actorId: session.userId, action, targetId: id },
  });
  return NextResponse.json({ ok: true });
}
