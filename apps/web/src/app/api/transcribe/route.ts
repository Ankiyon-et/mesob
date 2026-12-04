import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const aiServiceUrl = process.env.AI_SERVICE_URL;
  if (!aiServiceUrl) return NextResponse.json({ error: 'ai-unavailable' }, { status: 503 });
  try {
    const form = await request.formData();
    const response = await fetch(`${aiServiceUrl}/transcribe`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(Number(process.env.AI_TIMEOUT_MS ?? 30000)),
    });
    if (!response.ok) return NextResponse.json({ error: 'ai-error' }, { status: 502 });
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ error: 'ai-unavailable' }, { status: 503 });
  }
}
