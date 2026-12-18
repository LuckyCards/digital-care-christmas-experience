"use client";

import { MeshStandardMaterial } from "three";
import { Box, Circle, Cylinder, Sphere, Torus } from "@react-three/drei";

export function ProceduralSet() {
  const red = new MeshStandardMaterial({ color: 0x8c2636, roughness: 0.42 });
  const green = new MeshStandardMaterial({ color: 0x174b39, roughness: 0.42 });
  const gold = new MeshStandardMaterial({ color: 0xe6c77a, metalness: 0.66, roughness: 0.28 });
  const gift = (position: [number, number, number], size: [number, number, number], material: MeshStandardMaterial, rotation = 0) => (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box args={size} material={material} castShadow receiveShadow />
      <Torus args={[Math.min(size[0], size[2]) * 0.42, 0.018, 8, 24]} rotation={[Math.PI / 2, 0, 0]} material={gold} />
    </group>
  );
  return (
    <>
      <Circle args={[4.4, 96]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={new MeshStandardMaterial({ color: 0x163d38, roughness: 0.82 })} receiveShadow />
      <Torus args={[4.28, 0.025, 8, 144]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} material={gold} />
      {gift([-2.15, 0.34, 1.7], [0.78, 0.58, 0.68], red, 0.18)}
      {gift([2.05, 0.42, 1.65], [0.66, 0.76, 0.61], green, -0.28)}
      {gift([-2.75, 0.28, -0.15], [0.62, 0.48, 0.58], gold, 0.42)}
      {gift([2.65, 0.34, -0.35], [0.72, 0.56, 0.62], red, -0.12)}
      {gift([-0.8, 0.24, 2.7], [0.48, 0.42, 0.46], new MeshStandardMaterial({ color: 0xe9dfc9, roughness: 0.8 }), 0.3)}
      <group position={[3.05, 0, -1.35]} rotation={[0, -0.18, 0]}>
        <Cylinder args={[0.62, 0.72, 1.15, 32]} position={[0, 0.58, 0]} material={new MeshStandardMaterial({ color: 0x48201e, roughness: 0.62 })} castShadow />
        <Sphere args={[0.8, 28, 20]} position={[0, 1.18, -0.18]} scale={[0.9, 0.92, 0.38]} material={new MeshStandardMaterial({ color: 0x7c2636, roughness: 0.9 })} castShadow />
        <Sphere args={[0.8, 28, 20]} position={[0, 0.72, 0.18]} scale={[0.95, 0.32, 0.78]} material={new MeshStandardMaterial({ color: 0x8e3543, roughness: 0.9 })} castShadow />
        <Sphere args={[0.62, 24, 16]} position={[0, 0.82, 0.44]} scale={[1, 0.16, 0.78]} material={new MeshStandardMaterial({ color: 0xe8ddc4, roughness: 0.96 })} castShadow />
      </group>
    </>
  );
}
