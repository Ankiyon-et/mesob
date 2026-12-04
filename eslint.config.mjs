import path from 'node:path';
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import tseslint from 'typescript-eslint';

const webFiles = ['apps/web/**/*.{js,jsx,mjs,ts,tsx,mts,cts}'];

function scopeToWeb(configs) {
  return configs
    .filter((config) => config.rules || config.plugins || config.settings || config.languageOptions)
    .map((config) => ({
      ...config,
      files: config.files ? config.files.map((pattern) => `apps/web/${pattern}`) : webFiles,
    }));
}

export default defineConfig([
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...scopeToWeb(nextVitals),
  ...scopeToWeb(nextTs),
  {
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['apps/web/src/modules/**/*.{ts,tsx}'],
    plugins: {
      react,
    },
    rules: {
      'react/jsx-no-literals': 'error',
    },
  },
  {
    files: [
      'packages/crypto/**/*.ts',
      'apps/web/src/modules/access/**/*.ts',
      'apps/web/src/modules/vault/**/*.ts',
      'apps/web/src/modules/export/**/*.ts',
      'apps/web/src/modules/referral/**/*.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']",
          message: 'Use crypto.getRandomValues for security-sensitive randomness.',
        },
      ],
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/app/api/**/*.{ts,tsx}', 'apps/web/src/app/partner/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@bruh/db',
              message: 'Database access is restricted to API routes and partner/server code.',
            },
            {
              name: '@prisma/client',
              message: 'Database access is restricted to API routes and partner/server code.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['apps/web/src/**/*.{ts,tsx}', 'packages/**/*.{ts,tsx}'],
    plugins: {
      boundaries,
    },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [
        { type: 'app', pattern: 'apps/web/src/app' },
        { type: 'module', pattern: 'apps/web/src/modules/*', capture: ['moduleName'] },
        { type: 'shared', pattern: 'apps/web/src/shared' },
        { type: 'package', pattern: 'packages/*', capture: ['packageName'] },
      ],
      'boundaries/files': [{ pattern: 'apps/web/src/modules/*/index.ts', category: 'public-api' }],
      'import/resolver': {
        typescript: {
          project: [
            path.join(import.meta.dirname, 'apps/web/tsconfig.json'),
            path.join(import.meta.dirname, 'packages/*/tsconfig.json'),
          ],
        },
        node: { extensions: ['.js', '.jsx', '.ts', '.tsx', '.mts', '.cts'] },
      },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            {
              from: { element: { type: 'shared' } },
              disallow: { to: { element: { type: 'module' } } },
            },
            {
              from: { element: { type: 'package' } },
              disallow: { to: { element: { type: 'app' } } },
            },
            {
              from: { element: { type: 'module' } },
              disallow: {
                to: { element: { type: 'module' } },
              },
              message: 'Modules may import other modules only through their public index.ts API.',
            },
            {
              from: { element: { type: 'module' } },
              allow: {
                to: {
                  element: { type: 'module' },
                  file: { categories: 'public-api' },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'apps/web/src/modules/{access,vault,export,triage,assistant,allies,safety-plan,referral}/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'next/link',
              message: 'Survivor modules must navigate through app state, never URLs.',
            },
            {
              name: 'next/navigation',
              message: 'Survivor modules must navigate through app state, never URLs.',
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    '**/node_modules/**',
    '**/.next/**',
    '**/dist/**',
    '**/coverage/**',
    '**/playwright-report/**',
    '**/test-results/**',
    '**/next-env.d.ts',
  ]),
]);
