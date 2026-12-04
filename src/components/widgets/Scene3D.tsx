"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useState } from "react";

class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function ContextEvents({
  onReady,
  onFailure,
}: {
  onReady: () => void;
  onFailure: () => void;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    onReady();
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [canvas, onReady, onFailure]);
  return null;
}
export default function Scene3D({
  children,
  fallback,
  label,
  onReady,
  onFailure,
}: {
  children: ReactNode;
  fallback: ReactNode;
  label: string;
  onReady: () => void;
  onFailure: () => void;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas"),
        context = canvas.getContext("webgl2");
      if (!context) {
        onFailure();
        return;
      }
      context.getExtension("WEBGL_lose_context")?.loseContext();
      setReady(true);
    } catch {
      onFailure();
    }
  }, [onFailure]);
  if (!ready) return fallback;
  return (
    <SceneBoundary fallback={fallback} onFailure={onFailure}>
      <div className="scene" role="img" aria-label={label}>
        <Canvas
          frameloop="demand"
          camera={{ position: [0, 0, 8], fov: 36 }}
          dpr={[1, 1.5]}
          fallback={fallback}
        >
          <ContextEvents onReady={onReady} onFailure={onFailure} />
          <ambientLight intensity={1.7} />
          <directionalLight position={[3, 6, 5]} intensity={2.2} />
          {children}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.12}
          />
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
