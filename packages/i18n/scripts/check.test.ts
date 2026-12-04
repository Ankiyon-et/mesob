import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tsxPackageJson = require.resolve('tsx/package.json');
const tsxCli = path.join(path.dirname(tsxPackageJson), 'dist/cli.mjs');
const fixtures: string[] = [];

function createCatalogFixture() {
  const fixtureRoot = mkdtempSync(path.join(tmpdir(), 'bruh-i18n-check-'));
  fixtures.push(fixtureRoot);
  mkdirSync(path.join(fixtureRoot, 'scripts'), { recursive: true });
  copyFileSync(
    path.join(packageRoot, 'scripts/check.ts'),
    path.join(fixtureRoot, 'scripts/check.ts'),
  );
  cpSync(path.join(packageRoot, 'messages'), path.join(fixtureRoot, 'messages'), {
    recursive: true,
  });
  return fixtureRoot;
}

function runCheck(cwd: string, args: string[] = []) {
  return spawnSync(process.execPath, [tsxCli, 'scripts/check.ts', ...args], {
    cwd,
    encoding: 'utf8',
  });
}

afterEach(() => {
  for (const fixture of fixtures.splice(0)) {
    rmSync(fixture, { recursive: true, force: true });
  }
});

describe('i18n catalog checker', () => {
  it('passes the current catalogs while reporting draft review warnings', () => {
    const result = runCheck(packageRoot);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('i18n check passed');
    expect(result.stderr).toContain('pending native review');
  });

  it('fails when a localized key is missing', () => {
    const fixtureRoot = createCatalogFixture();
    const catalogPath = path.join(fixtureRoot, 'messages/am/common.json');
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as {
      actions: Record<string, string>;
    };
    delete catalog.actions.save;
    writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);

    const result = runCheck(fixtureRoot);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('am/common.json missing keys: actions.save');
  });

  it('fails when ICU placeholders do not match English', () => {
    const fixtureRoot = createCatalogFixture();
    const catalogPath = path.join(fixtureRoot, 'messages/om/vault.json');
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as {
      entries: { count: string };
    };
    catalog.entries.count = '# galmeewwan';
    writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);

    const result = runCheck(fixtureRoot);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('om/vault.json:entries.count placeholders differ');
  });

  it('turns review warnings into errors in strict mode', () => {
    const result = runCheck(packageRoot, ['--strict']);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('translation draft(s) are still pending native review');
  });
});
