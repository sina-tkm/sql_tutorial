import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The custom Express server (server/index.ts) serves these pages, so asset
  // prefixes and the output directory are left at their Next.js defaults.
  devIndicators: false,
};

export default nextConfig;