import { AssistRequest } from '@bruh/contracts';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 8000);

export async function POST(request: Request) {
  let parsed;
  try {
    parsed = AssistRequest.parse(await request.json());
  } catch {
    return NextResponse.json({ error: 'invalid-request' }, { status: 400 });
  }

  const aiServiceUrl = process.env.AI_SERVICE_URL;
  if (!aiServiceUrl) {
    return NextResponse.json({ error: 'ai-unavailable' }, { status: 503 });
  }

  try {
    const response = await fetch(`${aiServiceUrl}/assist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (!response.ok) {
      return NextResponse.json({ error: 'ai-error' }, { status: 502 });
    }
    const body = await response.json();
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: 'ai-unavailable' }, { status: 503 });
  }
}
