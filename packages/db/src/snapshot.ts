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
writeFileSync(outputPath, `${JSON.stringify(resources, null, 2)}\n`);
process.stdout.write(`wrote ${resources.length} resource(s) to ${outputPath}\n`);
