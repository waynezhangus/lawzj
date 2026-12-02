import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Caddy already compresses responses (zstd/gzip, see caddy/Caddyfile).
  // Skipping it here frees Node's single main thread on the 2-CPU server.
  compress: false,
  poweredByHeader: false,
  experimental: {
    // Profile photos are uploaded through a Server Action. Phone photos are
    // often 3-6 MB; they are shrunk to ~100 KB before being stored.
    serverActions: { bodySizeLimit: '8mb' },
  },
};

export default nextConfig;
