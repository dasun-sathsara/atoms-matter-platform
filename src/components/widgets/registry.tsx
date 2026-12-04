"use client";
import dynamic from "next/dynamic";
export const ParticleSimulator = dynamic(
  () => import("./unit-1/ParticleSimulator"),
  {
    ssr: false,
    loading: () => (
      <p className="model-loading" role="status">
        Loading particle experiments…
      </p>
    ),
  },
);
export const SaltModel = dynamic(() => import("./SaltModel"), {
  ssr: false,
  loading: () => <p role="status">Loading 3D model…</p>,
});
