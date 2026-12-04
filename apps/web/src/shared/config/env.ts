import { z } from 'zod';

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  AI_SERVICE_URL: z.string().url().optional(),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().max(10_000).default(3_000),
  PARTNER_AUTH_SECRET: z.string().min(32).optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_QUICK_EXIT_URL: z.string().url().default('https://www.google.com'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type AppEnv = Readonly<{ server: ServerEnv; public: PublicEnv }>;

export function validateEnv(env: Record<string, string | undefined> = process.env): AppEnv {
  const serverResult = serverEnvSchema.safeParse({
    DATABASE_URL: env.DATABASE_URL,
    AI_SERVICE_URL: env.AI_SERVICE_URL,
    AI_TIMEOUT_MS: env.AI_TIMEOUT_MS,
    PARTNER_AUTH_SECRET: env.PARTNER_AUTH_SECRET,
    NODE_ENV: env.NODE_ENV,
  });
  const publicResult = publicEnvSchema.safeParse({
    NEXT_PUBLIC_QUICK_EXIT_URL: env.NEXT_PUBLIC_QUICK_EXIT_URL,
  });

  const issues = [...(serverResult.error?.issues ?? []), ...(publicResult.error?.issues ?? [])];
  if (
    serverResult.success &&
    serverResult.data.NODE_ENV === 'production' &&
    !serverResult.data.PARTNER_AUTH_SECRET
  ) {
    issues.push({
      code: 'custom',
      path: ['PARTNER_AUTH_SECRET'],
      message: 'PARTNER_AUTH_SECRET is required in production',
    });
  }

  if (issues.length > 0 || !serverResult.success || !publicResult.success) {
    const details = issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return { server: serverResult.data, public: publicResult.data };
}
