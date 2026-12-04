"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";

class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export default function Scene3D({
  children,
  fallback,
  label,
}: {
  children: ReactNode;
  fallback: ReactNode;
  label: string;
}) {
  const staticMode = useStaticMode();
  const [capability, setCapability] = useState({ webgl: false, mouse: false });
  useEffect(() => {
    if (staticMode) return;
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      setCapability({
        webgl: Boolean(context),
        mouse: window.matchMedia("(pointer: fine)").matches,
      });
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setCapability({ webgl: false, mouse: false });
    }
  }, [staticMode]);
  if (staticMode || !capability.webgl) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      <div className="scene" role="img" aria-label={label}>
        <Canvas
          frameloop="demand"
          camera={{ position: [5, 4, 6], fov: 40 }}
          dpr={[1, 1.5]}
          fallback={fallback}
        >
          <ambientLight intensity={1.7} />
          <directionalLight position={[3, 6, 5]} intensity={2.2} />
          {children}
          {capability.mouse && (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping={false}
            />
          )}
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
