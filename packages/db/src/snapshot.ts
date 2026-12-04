import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { HelpResource } from '@bruh/contracts';
import { readYamlFiles } from './yaml-data';

const repoRoot = path.resolve(process.cwd(), '../..');
const resources = readYamlFiles(path.join(repoRoot, 'data/resources'), (value) =>
  HelpResource.parse(value),
);
const outputPath = path.join(repoRoot, 'apps/web/public/data/resources.json');
mkdirSync(path.dirname(outputPath), { recursive: true });
const verified = resources.filter((resource) => Boolean(resource.lastVerifiedDate));
writeFileSync(outputPath, `${JSON.stringify(verified, null, 2)}\n`);
process.stdout.write(`wrote ${verified.length} verified resource(s) to ${outputPath}\n`);

// Bundled offline knowledge snippets for the assistant fallback.
const knowledgeDir = path.join(repoRoot, 'data/knowledge');
const knowledge = readYamlFiles(
  knowledgeDir,
  (value) =>
    value as {
      id: string;
      locale: string;
      question: string;
      answer: string;
      resourceIds?: string[];
    },
);
for (const locale of ['en', 'am', 'om'] as const) {
  const localized = knowledge.filter((snippet) => snippet.locale === locale);
  const knowledgePath = path.join(repoRoot, 'apps/web/public/data', `knowledge.${locale}.json`);
  writeFileSync(knowledgePath, `${JSON.stringify(localized)}\n`);
}
process.stdout.write(`wrote ${knowledge.length} knowledge snippet(s)\n`);
