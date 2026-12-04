import { db } from '@bruh/db';
import { validateEnv } from '@/shared/config/env';

export const dynamic = 'force-dynamic';

async function checkDatabase(): Promise<'ok' | 'down'> {
  try {
    await db.$queryRaw`SELECT 1`;
    return 'ok';
  } catch {
    return 'down';
  }
}

async function checkAi(
  serviceUrl: string | undefined,
  timeoutMs: number,
): Promise<'ok' | 'down' | 'disabled'> {
  if (!serviceUrl) return 'disabled';

  try {
    const response = await fetch(`${serviceUrl.replace(/\/$/, '')}/health`, {
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    return response.ok ? 'ok' : 'down';
  } catch {
    return 'down';
  }
}

export async function GET() {
  const env = validateEnv();
  const [database, ai] = await Promise.all([
    checkDatabase(),
    checkAi(env.server.AI_SERVICE_URL, env.server.AI_TIMEOUT_MS),
  ]);
  const dependenciesHealthy = database === 'ok' && ai !== 'down';

  return Response.json(
    {
      status: dependenciesHealthy ? 'ok' : 'degraded',
      db: database,
      ai,
    },
    { status: dependenciesHealthy ? 200 : 503 },
  );
}
