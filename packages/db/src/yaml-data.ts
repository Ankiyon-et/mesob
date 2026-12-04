import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export function readYamlFiles<T>(directory: string, validate: (value: unknown) => T): T[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith('.yaml') || file.endsWith('.yml'))
    .sort()
    .map((file) => validate(parse(readFileSync(path.join(directory, file), 'utf8'))));
}
