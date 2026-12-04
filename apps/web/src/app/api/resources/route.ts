import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

async function loadResources(): Promise<unknown[]> {
  const snapshotPath = path.join(process.cwd(), 'public', 'data', 'resources.json');
  const raw = await readFile(snapshotPath, 'utf8');
  return JSON.parse(raw) as unknown[];
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get('category');
  const region = url.searchParams.get('region');
  let resources = (await loadResources()) as {
    category?: string;
    region?: string;
    lastVerifiedDate?: string;
  }[];
  resources = resources.filter((resource) => Boolean(resource.lastVerifiedDate));
  if (category) resources = resources.filter((resource) => resource.category === category);
  if (region) {
    resources = resources.filter(
      (resource) => resource.region === region || resource.region === 'national',
    );
  }
  const body = JSON.stringify(resources);
  const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 32)}"`;
  if (request.headers.get('if-none-match') === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      ETag: etag,
      'Cache-Control': 'private, max-age=60',
    },
  });
}
