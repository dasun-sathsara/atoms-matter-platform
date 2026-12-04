import type { NextConfig } from "next";

import { generateWidgetRegistry } from "./scripts/widgets.mjs";

generateWidgetRegistry();

const config: NextConfig = {
  transpilePackages: ["three"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
