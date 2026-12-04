import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOCALES = ['en', 'am', 'om'] as const;
const NAMESPACES = [
  'common',
  'disguise',
  'access',
  'exit',
  'vault',
  'export',
  'triage',
  'allies',
  'safetyPlan',
  'assistant',
  'settings',
  'partner',
] as const;

type Locale = (typeof LOCALES)[number];
type FlatCatalog = Map<string, string>;

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const messagesDir = path.resolve(scriptDir, '../messages');
const strict = process.argv.includes('--strict');
const errors: string[] = [];
const warnings: string[] = [];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readJson(filePath: string): unknown {
  return JSON.parse(readFileSync(filePath, 'utf8')) as unknown;
}

function flattenCatalog(value: unknown, prefix = '', output: FlatCatalog = new Map()): FlatCatalog {
  if (!isRecord(value)) {
    throw new Error('catalog root must be an object');
  }

  for (const [key, child] of Object.entries(value)) {
    const childKey = prefix ? `${prefix}.${key}` : key;

    if (typeof child === 'string') {
      output.set(childKey, child);
    } else if (isRecord(child)) {
      flattenCatalog(child, childKey, output);
    } else {
      throw new Error(`${childKey} must be a string or nested object`);
    }
  }

  return output;
}

function sortedKeys(catalog: FlatCatalog) {
  return [...catalog.keys()].sort();
}

function placeholders(message: string) {
  const found = new Set<string>();
  const pattern = /\{\s*([A-Za-z][\w]*)\s*(?:,|\})/g;

  for (const match of message.matchAll(pattern)) {
    if (match[1]) found.add(match[1]);
  }

  return [...found].sort();
}

const catalogs = new Map<string, FlatCatalog>();
const flatCatalogsByLocale = new Map<Locale, FlatCatalog>();

for (const locale of LOCALES) {
  flatCatalogsByLocale.set(locale, new Map());
}

for (const namespace of NAMESPACES) {
  for (const locale of LOCALES) {
    const filePath = path.join(messagesDir, locale, `${namespace}.json`);

    if (!existsSync(filePath)) {
      errors.push(`missing catalog: ${locale}/${namespace}.json`);
      continue;
    }

    try {
      const flat = flattenCatalog(readJson(filePath));
      catalogs.set(`${locale}.${namespace}`, flat);

      const localeCatalog = flatCatalogsByLocale.get(locale);
      for (const [key, value] of flat) {
        localeCatalog?.set(`${namespace}.${key}`, value);
      }
    } catch (error) {
      errors.push(
        `invalid catalog ${locale}/${namespace}.json: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

for (const namespace of NAMESPACES) {
  const reference = catalogs.get(`en.${namespace}`);

  if (!reference) continue;

  const referenceKeys = sortedKeys(reference);

  for (const locale of LOCALES.filter((locale) => locale !== 'en')) {
    const catalog = catalogs.get(`${locale}.${namespace}`);
    if (!catalog) continue;

    const actualKeys = sortedKeys(catalog);
    const missing = referenceKeys.filter((key) => !catalog.has(key));
    const extra = actualKeys.filter((key) => !reference.has(key));

    if (missing.length) {
      errors.push(`${locale}/${namespace}.json missing keys: ${missing.join(', ')}`);
    }

    if (extra.length) {
      errors.push(`${locale}/${namespace}.json extra keys: ${extra.join(', ')}`);
    }
  }
}

for (const [catalogName, catalog] of catalogs) {
  for (const [key, value] of catalog) {
    if (!value.trim()) {
      errors.push(`${catalogName}:${key} is empty`);
    }
  }
}

for (const namespace of NAMESPACES) {
  const reference = catalogs.get(`en.${namespace}`);
  if (!reference) continue;

  for (const [key, referenceMessage] of reference) {
    const referencePlaceholders = placeholders(referenceMessage).join('|');

    for (const locale of LOCALES.filter((locale) => locale !== 'en')) {
      const catalog = catalogs.get(`${locale}.${namespace}`);
      const translated = catalog?.get(key);
      if (!catalog || translated === undefined) continue;

      const translatedPlaceholders = placeholders(translated).join('|');
      if (translatedPlaceholders !== referencePlaceholders) {
        errors.push(
          `${locale}/${namespace}.json:${key} placeholders differ: en has [${referencePlaceholders}], ${locale} has [${translatedPlaceholders}]`,
        );
      }
    }
  }
}

const reviewPath = path.join(messagesDir, '_review.json');
if (existsSync(reviewPath)) {
  try {
    const review = readJson(reviewPath);
    const drafts = isRecord(review) && Array.isArray(review.drafts) ? review.drafts : [];

    for (const draft of drafts) {
      if (!isRecord(draft) || typeof draft.key !== 'string' || typeof draft.locale !== 'string') {
        warnings.push('invalid draft entry in messages/_review.json');
        continue;
      }

      const locale = draft.locale as Locale;
      const localeCatalog = flatCatalogsByLocale.get(locale);
      const keyExists = localeCatalog?.has(draft.key) ?? false;
      const status = keyExists ? 'pending native review' : 'listed but key is missing';
      warnings.push(`${locale}:${draft.key} — ${status}`);
    }
  } catch (error) {
    errors.push(
      `invalid messages/_review.json: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

if (strict && warnings.length) {
  errors.push(`${warnings.length} translation draft(s) are still pending native review`);
}

for (const warning of warnings) {
  console.warn(`warning: ${warning}`);
}

if (errors.length) {
  for (const error of errors) {
    console.error(`error: ${error}`);
  }
  process.exitCode = 1;
} else {
  const keyCount = [...flatCatalogsByLocale.values()].reduce(
    (total, catalog) => total + catalog.size,
    0,
  );
  process.stdout.write(
    `i18n check passed: ${LOCALES.length} locales, ${NAMESPACES.length} namespaces, ${keyCount} localized values${warnings.length ? `, ${warnings.length} draft review warning(s)` : ''}\n`,
  );
}
