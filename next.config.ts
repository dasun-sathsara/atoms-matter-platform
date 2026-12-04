import type { NextConfig } from "next";

import { generateWidgetRegistry } from "./scripts/widgets.mjs";

generateWidgetRegistry();

const pagesBasePath = process.env.PAGES_BASE_PATH;
const config: NextConfig = {
  ...(pagesBasePath !== undefined && {
    basePath: pagesBasePath,
    output: "export",
    trailingSlash: true,
    env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath },
  }),
  transpilePackages: ["three"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
