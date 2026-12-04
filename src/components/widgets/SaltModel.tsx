"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { type Group, type InstancedMesh, Object3D } from "three";
import Scene3D from "./Scene3D";

function Ions({
  aqueous,
  sodium,
  step,
}: {
  aqueous: boolean;
  sodium: boolean;
  step: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const positions = useMemo(() => {
    const list: [number, number, number][] = [];
    if (aqueous) {
      for (let i = 0; i < 14; i++) {
        if (Boolean(i % 2) === sodium)
          list.push([
            Math.sin(i * 2.399 + step * 0.61) * (1.2 + (i % 3) * 0.4),
            Math.cos(i * 1.97 + step * 0.42) * 1.6,
            Math.sin(i * 3.07 + step * 0.55) * 1.6,
          ]);
      }
    } else {
      for (let x = 0; x < 4; x++)
        for (let y = 0; y < 4; y++)
          for (let z = 0; z < 4; z++) {
            if (Boolean((x + y + z) % 2) === sodium)
              list.push([x - 1.5, y - 1.5, z - 1.5]);
          }
    }
    return list;
  }, [aqueous, sodium, step]);
  const cloud = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const transform = new Object3D();
    for (const instance of [mesh.current, cloud.current]) {
      if (!instance) continue;
      for (const [i, position] of positions.entries()) {
        transform.position.set(...position);
        transform.updateMatrix();
        instance.setMatrixAt(i, transform.matrix);
      }
      instance.instanceMatrix.needsUpdate = true;
      instance.computeBoundingSphere();
    }
    invalidate();
  }, [invalidate, positions]);

  return (
    <>
      <instancedMesh
        key={aqueous ? "solution" : "solid"}
        ref={mesh}
        args={[undefined, undefined, positions.length]}
      >
        <sphereGeometry args={[sodium ? 0.25 : 0.34, 18, 12]} />
        <meshStandardMaterial
          color={sodium ? "#d9984c" : "#3c9789"}
          roughness={0.6}
        />
      </instancedMesh>
      {aqueous && (
        <instancedMesh
          ref={cloud}
          args={[undefined, undefined, positions.length]}
        >
          <sphereGeometry args={[0.43, 12, 8]} />
          <meshStandardMaterial
            color="#8baebf"
            transparent
            opacity={0.19}
            depthWrite={false}
          />
        </instancedMesh>
      )}
    </>
  );
}
function Rotation({
  angle,
  children,
}: {
  angle: readonly [number, number];
  children: React.ReactNode;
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
    const object = group.current;
    if (!object) return;
    const factor = 1 - Math.exp(-12 * dt);
    const dx = angle[0] - object.rotation.x,
      dy = angle[1] - object.rotation.y;
    object.rotation.x += dx * factor;
    object.rotation.y += dy * factor;
    if (Math.abs(dx) + Math.abs(dy) > 0.001) wake();
  });
  return <group ref={group}>{children}</group>;
}
export default function SaltModel({
  aqueous,
  angle,
  step = 0,
  scale = 1,
  fallback,
  onReady,
  onFailure,
}: {
  aqueous: boolean;
  angle: readonly [number, number];
  step?: number;
  scale?: number;
  fallback: React.ReactNode;
  onReady: () => void;
  onFailure: () => void;
}) {
  return (
    <Scene3D
      fallback={fallback}
      label={
        aqueous
          ? "Three-dimensional model of dissolved and hydrated ions"
          : "Rotatable cubic lattice of alternating sodium and chloride ions"
      }
      onReady={onReady}
      onFailure={onFailure}
    >
      <group scale={scale}>
        <Rotation angle={angle}>
          <Ions aqueous={aqueous} step={aqueous ? step : 0} sodium />
          <Ions aqueous={aqueous} step={aqueous ? step : 0} sodium={false} />
        </Rotation>
      </group>
    </Scene3D>
  );
}
