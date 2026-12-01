import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Caddy already compresses responses (zstd/gzip, see caddy/Caddyfile).
  // Skipping it here frees Node's single main thread on the 2-CPU server.
  compress: false,
  poweredByHeader: false,
};

export default nextConfig;
