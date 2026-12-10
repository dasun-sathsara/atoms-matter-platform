import type { NextConfig } from "next";

import { generateWidgetRegistry } from "./scripts/widgets.mjs";

generateWidgetRegistry();

const config: NextConfig = {
  transpilePackages: ["three"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // No content security policy or frame rule here. A policy tight enough to
  // help would have to account for inline app scripts, WebGL workers and
  // blob media, and a frame rule can break course previews. These four
  // headers carry no such risk: they stop MIME sniffing, trim cross-site
  // referrers, and switch off device features the course never uses.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};
export default config;
