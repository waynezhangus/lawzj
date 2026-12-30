import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Caddy already compresses responses (zstd/gzip, see caddy/Caddyfile).
  // Skipping it here frees Node's single main thread on the 2-CPU server.
  compress: false,
  poweredByHeader: false,
  // Pages merged in December 2026. Keeps old links and search results working.
  redirects: async () => [
    {
      source: '/:lang(zh|en|ja|ko)/about/dalian',
      destination: '/:lang/about',
      permanent: true,
    },
    {
      source: '/:lang(zh|en|ja|ko)/about/:page(headquarters|locations)',
      destination: '/:lang/about/network',
      permanent: true,
    },
  ],
  experimental: {
    // Profile photos are uploaded through a Server Action. Phone photos are
    // often 3-6 MB; they are shrunk to ~100 KB before being stored.
    serverActions: { bodySizeLimit: '8mb' },
  },
};

export default nextConfig;
