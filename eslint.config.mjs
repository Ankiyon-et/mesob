import js from '@eslint/js';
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
