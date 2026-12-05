"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { type Group, Vector3 } from "three";
import Scene3D from "../Scene3D";
export type Formula = "H₂O" | "CH₄";
const points = {
  "H₂O": [
    [-0.79, -0.61, 0],
    [0.79, -0.61, 0],
  ],
  "CH₄": [
    [1, 1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, -1, -1],
  ],
} as const;
function Geometry({
  formula,
  links,
  angle,
}: {
  formula: Formula;
  links: number;
  angle: readonly [number, number];
}) {
  const group = useRef<Group>(null);
  const wake = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    if (
      group.current?.rotation.x !== angle[0] ||
      group.current?.rotation.y !== angle[1]
    )
      wake();
  }, [angle, wake]);
  useFrame((_state, dt) => {
    if (!group.current) return;
    const dx = angle[0] - group.current.rotation.x,
      dy = angle[1] - group.current.rotation.y;
    const step = 1 - Math.exp(-12 * dt);
    group.current.rotation.x += dx * step;
    group.current.rotation.y += dy * step;
    if (Math.abs(dx) + Math.abs(dy) > 0.002) wake();
  });
  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.44, 26, 20]} />
        <meshStandardMaterial
          color={formula === "H₂O" ? "#b9513e" : "#203e44"}
        />
      </mesh>
      {points[formula].slice(0, links).map((point, index) => {
        const end = new Vector3(...point).normalize().multiplyScalar(1.24);
        const orient = new Vector3(0, 1, 0);
        const unit = end.clone().normalize();
        const axis = orient.cross(unit).normalize();
        return (
          <group key={point.join(",")}>
            <mesh
              position={end.clone().multiplyScalar(0.5)}
              onUpdate={(object) =>
                object.quaternion.setFromAxisAngle(axis, Math.acos(unit.y))
              }
            >
              <cylinderGeometry args={[0.057, 0.057, 1.24, 13]} />
              <meshStandardMaterial color="#647871" />
            </mesh>
            <mesh position={end}>
              <sphereGeometry args={[0.28, 22, 16]} />
              <meshStandardMaterial color={index % 2 ? "#e8d5b1" : "#ede8d9"} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export default function MoleculeScene({
  formula,
  links,
  angle,
  fallback,
  onReady,
  onFailure,
}: {
  formula: Formula;
  links: number;
  angle: readonly [number, number];
  fallback: React.ReactNode;
  onReady: () => void;
  onFailure: () => void;
}) {
  return (
    <Scene3D
      fallback={fallback}
      label={
        formula === "H₂O"
          ? "Bent water molecule with two O–H bonds"
          : "Tetrahedral methane with four equivalent C–H bonds"
      }
      onReady={onReady}
      onFailure={onFailure}
    >
      <Geometry formula={formula} links={links} angle={angle} />
    </Scene3D>
  );
}
