"use client";

import dynamic from "next/dynamic";
export const ParticleSimulator = dynamic(
  () => import("./unit-1/ParticleSimulator"),
  {
    ssr: false,
    loading: () => (
      <div className="model-loading" role="status">
        Preparing the particle model…
      </div>
    ),
  },
);
export const SaltModel = dynamic(() => import("./SaltModel"), { ssr: false });
export const widgetRegistry = { "particle-simulator": ParticleSimulator };
