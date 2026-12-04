import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["three"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
