import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@bruh/ui', '@bruh/contracts', '@bruh/crypto', '@bruh/i18n', '@bruh/db'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
};

export default nextConfig;
