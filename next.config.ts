import type { NextConfig } from 'next';

// Minimal configuration optimized for Turbopack
const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Stop `next dev` from writing AGENTS.md into the repository
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },

  // Image optimization configuration
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },

  // Environment variable configuration
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
};

export default nextConfig;
