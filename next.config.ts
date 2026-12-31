import type { NextConfig } from 'next';

// Minimal configuration optimized for Turbopack
const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Stop `next dev` from writing AGENTS.md into the repository
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
