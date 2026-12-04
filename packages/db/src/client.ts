import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const connectionString =
  process.env.DATABASE_URL ?? 'postgresql://bruh:change-me@localhost:5432/bruh';
const adapter = new PrismaPg({ connectionString });
const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db = globalForDb.db ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.db = db;
}

export type { PrismaClient } from './generated/prisma/client';
