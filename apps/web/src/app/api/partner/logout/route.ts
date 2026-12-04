import { NextResponse } from 'next/server';
import { destroySession } from '@/shared/partner-auth';

export async function POST() {
  await destroySession();
  return NextResponse.json({ ok: true });
}
