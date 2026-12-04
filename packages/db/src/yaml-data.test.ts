import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readYamlFiles } from './yaml-data';

const fixtures: string[] = [];

afterEach(() => {
  for (const fixture of fixtures.splice(0)) rmSync(fixture, { recursive: true, force: true });
});

describe('readYamlFiles', () => {
  it('loads YAML files in sorted order and validates them', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'bruh-yaml-'));
    fixtures.push(dir);
    writeFileSync(path.join(dir, 'b.yaml'), 'value: 2\n');
    writeFileSync(path.join(dir, 'a.yml'), 'value: 1\n');

    const values = readYamlFiles(dir, (input) => (input as { value: number }).value);
    expect(values).toEqual([1, 2]);
  });
});
