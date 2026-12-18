"use client";

import { useMemo } from "react";
import { Box3, CatmullRomCurve3, Group, Object3D, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const paths = [
  [[1.245,-12.672,1.613],[2.169,-13.155,2.059],[2.861,-11.339,1.553],[2.217,-10.353,2.68],[0.636,-9.105,3.374],[-0.567,-9.267,3.852],[-1.36,-9.914,4.27],[-1.82,-11.496,4.634],[-1.216,-12.524,5.269],[-0.436,-12.752,5.533],[0.245,-12.986,5.753],[0.954,-12.461,5.755],[1.348,-11.965,5.716],[1.87,-11.087,5.654],[1.559,-10.194,4.015],[0.977,-9.736,4.315],[0.03,-9.526,4.615],[-1.25,-10.284,5.08],[-1.567,-10.668,5.42],[-1.471,-11.638,5.527],[-1.195,-11.405,6.89],[-0.454,-12.24,7.218],[0.368,-12.21,7.134],[1.089,-11.7,7.004],[0.98,-10.775,6.918],[0.153,-10.288,7.025],[-0.669,-10.483,7.324],[-0.907,-11.041,7.525],[-0.759,-11.773,7.726],[0.184,-12.266,8.177],[0.738,-11.492,8.17],[0.472,-10.971,8.398],[0.025,-11.396,7.934],[0.031,-11.452,7.864]],
  [[-0.832,-12.945,1.613],[-1.6,-13.649,2.059],[-1.832,-12.359,3.099],[-2.524,-11.122,3.1],[-1.163,-9.34,3.374],[0.071,-9.095,3.6],[0.997,-9.487,4.016],[2.104,-10.886,4.301],[1.522,-12.273,4.586],[0.813,-12.588,5.016],[0.027,-12.75,5.446],[-0.644,-12.572,5.128],[-1.292,-12.23,4.81],[-1.845,-11.574,4.413],[-1.775,-10.631,4.015],[-1.33,-10.039,4.315],[-0.469,-9.592,4.615],[0.963,-9.994,5.08],[1.368,-10.283,5.42],[1.779,-11.249,5.527],[1.259,-12.1,5.83],[0.989,-12.276,6.53],[0.16,-12.453,7.055],[-0.948,-12.088,7.004],[-0.954,-11.062,6.918],[-0.535,-10.242,7.025],[0.432,-10.415,7.324],[0.826,-10.814,7.525],[0.873,-11.56,7.726],[-0.018,-12.198,8.369],[-0.647,-11.674,8.17],[-0.524,-11.101,8.398],[-0.04,-11.374,7.238],[-0.04,-11.374,7.238]],
] as number[][][];

const colors = [0xffd58a, 0xff4b55, 0x62e69a, 0x78bfff, 0xfff4d1];

function Garland({ enabled, protectedRoot }: { enabled: boolean; protectedRoot: Object3D }) {
  const group = useMemo(() => {
    const result = new Group();
    protectedRoot.updateMatrixWorld(true);
    const protectedBoxes: Box3[] = [];
    protectedRoot.traverse((object) => {
      if (!/^\d{2}_/.test(object.name)) return;
      const box = new Box3().setFromObject(object);
      if (!box.isEmpty()) protectedBoxes.push(box.expandByScalar(0.105));
    });
    const clear = (point: Vector3) => protectedBoxes.every((box) => box.distanceToPoint(point) >= 0.018);
    // O Blender usa Z-up; o GLB já foi convertido para Y-up pelo glTF.
    // A conversão equivalente é (x, y, z) -> (x, z, -y).
    const curves = paths.map((points) => new CatmullRomCurve3(points.map(([x,y,z]) => new Vector3(x, z, -y)), false, "centripetal", 0.12));
    const visibleRuns = curves.map((curve) => {
      const samples = curve.getPoints(900);
      const runs: Vector3[][] = [];
      let current: Vector3[] = [];
      const finish = () => { if (current.length >= 3) runs.push(current); current = []; };
      samples.forEach((point, index) => {
        if (!clear(point)) { finish(); return; }
        if (index > 0 && current.length && !clear(current[current.length - 1].clone().lerp(point, 0.5))) finish();
        current.push(point);
      });
      finish();
      return runs;
    });
    const curveRuns = visibleRuns.flatMap((runs) => runs.map((run) => new CatmullRomCurve3(run, false, "centripetal", 0.12)));
    const lengths = curveRuns.map((curve) => curve.getLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const leds: Array<{ bulb: THREE.Mesh; halo: THREE.Mesh; pointLight?: THREE.PointLight }> = [];
    curveRuns.forEach((curve, pathIndex) => {
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.006, 7, false), new THREE.MeshStandardMaterial({ color: 0x9f824d, metalness: 0.62, roughness: 0.42 }));
      result.add(wire);
      const count = Math.max(1, Math.round((lengths[pathIndex] / total) * 116));
      for (let i = 0; i < count; i += 1) {
        const color = colors[(leds.length + pathIndex * 2) % colors.length];
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, roughness: 0.16, metalness: 0.02, toneMapped: false }));
        const point = curve.getPointAt((i + 0.5) / count);
        if (!clear(point)) continue;
        bulb.position.copy(point);
        result.add(bulb);
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        halo.position.copy(point);
        result.add(halo);
        const pointLight = leds.length % 8 === 0 ? new THREE.PointLight(color, 2.2, 1.45, 2) : undefined;
        if (pointLight) {
          pointLight.position.copy(point);
          result.add(pointLight);
        }
        leds.push({ bulb, halo, pointLight });
      }
    });
    result.userData.leds = leds;
    return result;
  }, []);

  useFrame(({ clock }) => {
    const leds = group.userData.leds as Array<{ bulb: THREE.Mesh; halo: THREE.Mesh; pointLight?: THREE.PointLight }>;
    leds.forEach(({ bulb, halo, pointLight }, index) => {
      const material = bulb.material as THREE.MeshStandardMaterial;
      const pulse = (Math.sin(clock.elapsedTime * 4.4 + index * 0.61) + 1) / 2;
      const glow = Math.pow(pulse, 2.2);
      material.emissiveIntensity = enabled ? 1.45 + glow * 4.6 : 0;
      bulb.visible = enabled;
      halo.visible = enabled;
      (halo.material as THREE.MeshBasicMaterial).opacity = enabled ? 0.08 + glow * 0.36 : 0;
      if (pointLight) {
        pointLight.visible = enabled;
        pointLight.intensity = enabled ? 1.3 + glow * 3.2 : 0;
      }
    });
  });
  return <primitive object={group} />;
}

export function LEDGarland({ enabled, protectedRoot }: { enabled: boolean; protectedRoot: Object3D }) {
  return <Garland enabled={enabled} protectedRoot={protectedRoot} />;
}
