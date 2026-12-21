"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, Stars, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useExperienceStore } from "@/store/useExperienceStore";
import { LEDGarland } from "./LEDGarland";

const PERSON_LABELS = new Map([
  ["Aline", "Aline Campos"],
  ["Cacau", "Vanessa Cacau"],
  ["GabrielGoes", "Gabriel Goes"],
  ["Helena", "Helena"],
  ["Henderson", "Henderson Vicente"],
  ["Lucas", "Lucas Cardoso"],
  ["Luiz", "Luiz Cl\u00e1udio"],
  ["Matheus", "Abreu"],
  ["Odirene", "Odirene Braga"],
  ["Odorico", "Odorico Monteiro"],
  ["Odorico_Verso.001", "Odorico Monteiro"],
  ["Rebecca", "Rebecca Theophilo"],
]);

function Snowfall({ enabled, count, size, speedScale }: { enabled: boolean; count: number; size: number; speedScale: number }) {
  const points = useRef<THREE.Points>(null);
  const { positions, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 14;
      positions[index * 3 + 1] = Math.random() * 12;
      positions[index * 3 + 2] = (Math.random() - 0.5) * 10;
      speeds[index] = (0.55 + Math.random() * 1.15) * speedScale;
      phases[index] = Math.random() * Math.PI * 2;
    }
    return { positions, speeds, phases };
  }, [count, speedScale]);

  useFrame(({ clock }, delta) => {
    if (!points.current) return;
    points.current.visible = enabled;
    if (!enabled) return;
    const position = points.current.geometry.attributes.position.array as Float32Array;
    const elapsed = clock.elapsedTime;
    for (let index = 0; index < count; index += 1) {
      const offset = index * 3;
      position[offset + 1] -= speeds[index] * delta;
      position[offset] += Math.sin(elapsed * 0.8 + phases[index]) * delta * 0.22;
      position[offset + 2] += Math.cos(elapsed * 0.65 + phases[index]) * delta * 0.1;
      if (position[offset + 1] < -0.7) {
        position[offset + 1] = 11.5 + Math.random() * 1.5;
        position[offset] = (Math.random() - 0.5) * 14;
        position[offset + 2] = (Math.random() - 0.5) * 10;
      }
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return <points ref={points}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial color="#f5fbff" size={size} transparent opacity={0.82} depthWrite={false} sizeAttenuation /></points>;
}

function SceneContent() {
  const { scene } = useGLTF("/assets/Cenario.glb");
  const tree = useRef<THREE.Group>(null);
  const controls = useRef<any>(null);
  const rotateEnabled = useExperienceStore((state) => state.rotateEnabled);
  const lightsEnabled = useExperienceStore((state) => state.lightsEnabled);
  const snowEnabled = useExperienceStore((state) => state.snowEnabled);
  const setHoveredPerson = useExperienceStore((state) => state.setHoveredPerson);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ploftAudio = useRef<AudioContext | null>(null);
  const clickCount = useRef(0);
  const frenzyStartedAt = useRef<number | null>(null);
  const interactiveTargets = useMemo(() => {
    const chair = scene.getObjectByName("CADEIRA");
    if (chair) {
      const hoverArea = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.78, 0.62),
        new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
      );
      hoverArea.name = "OdoricoHoverArea";
      hoverArea.position.y = 0.16;
      chair.add(hoverArea);
    }

    const targets: THREE.Object3D[] = [];
    const targetByObjectId = new Map<number, THREE.Object3D>();
    scene.traverse((object) => {
      if (/^(PRESENTE[1-7]|CADEIRA)$/.test(object.name)) {
        object.userData.ploftBasePosition = object.position.clone();
        object.userData.ploftBaseScale = object.scale.clone();
        object.userData.ploftJumpHeight = object.name.startsWith("PRESENTE") ? 0.42 : 0.2;
        const sparklePositions = new Float32Array(16 * 3);
        for (let index = 0; index < 16; index += 1) {
          const angle = (index / 16) * Math.PI * 2;
          const radius = 0.72 + (index % 3) * 0.08;
          sparklePositions[index * 3] = Math.cos(angle) * radius;
          sparklePositions[index * 3 + 1] = 0.45 + (index % 4) * 0.2;
          sparklePositions[index * 3 + 2] = Math.sin(angle) * radius;
        }
        const sparkleGeometry = new THREE.BufferGeometry();
        sparkleGeometry.setAttribute("position", new THREE.BufferAttribute(sparklePositions, 3));
        const sparkles = new THREE.Points(
          sparkleGeometry,
          new THREE.PointsMaterial({ color: 0xffd76a, size: 0.12, transparent: true, opacity: 0.95, depthWrite: false }),
        );
        sparkles.visible = false;
        object.add(sparkles);
        object.userData.ploftSparkles = sparkles;
        targets.push(object);
        object.traverse((child) => {
          child.userData.ploftTarget = object;
          targetByObjectId.set(child.id, object);
        });
      }
    });
    return { targets, targetByObjectId };
  }, [scene]);

  useEffect(() => {
    if (controls.current) controls.current.autoRotate = rotateEnabled;
  }, [rotateEnabled]);

  useFrame(() => {
    if (controls.current) controls.current.autoRotate = rotateEnabled;
  });

  useFrame(() => {
    const now = performance.now();
    const frenzyAt = frenzyStartedAt.current;
    if (frenzyAt !== null && now - frenzyAt >= 3500) {
      frenzyStartedAt.current = null;
      interactiveTargets.targets.forEach((target) => {
        target.position.copy(target.userData.ploftBasePosition as THREE.Vector3);
        target.scale.copy(target.userData.ploftBaseScale as THREE.Vector3);
      });
    }

    interactiveTargets.targets.forEach((target, index) => {
      const activeFrenzyAt = frenzyStartedAt.current;
      if (activeFrenzyAt !== null) {
        const elapsed = (now - activeFrenzyAt) / 1000;
        const basePosition = target.userData.ploftBasePosition as THREE.Vector3;
        const baseScale = target.userData.ploftBaseScale as THREE.Vector3;
        const beat = elapsed * Math.PI * 7 + index * 0.9;
        const beatValue = Math.sin(beat);
        const bounce = Math.max(0, beatValue);
        const wasInAir = target.userData.ploftWasInAir as boolean | undefined;
        if (bounce > 0 && !wasInAir) playPloft(175 + index * 18);
        target.userData.ploftWasInAir = bounce > 0;
        const squash = beatValue * 0.16;
        const sparkles = target.userData.ploftSparkles as THREE.Points;
        sparkles.visible = true;
        sparkles.rotation.y = elapsed * 3;
        sparkles.scale.setScalar(0.85 + (Math.sin(elapsed * 8 + index) + 1) * 0.18);
        target.position.copy(basePosition);
        target.position.y += bounce * 0.7;
        target.scale.set(baseScale.x * (1 + squash), baseScale.y * (1 - squash * 0.65), baseScale.z * (1 + squash));
        return;
      }

      (target.userData.ploftSparkles as THREE.Points).visible = false;
      const startedAt = target.userData.ploftStartedAt as number | undefined;
      if (startedAt === undefined) return;
      const elapsed = (now - startedAt) / 1000;
      const basePosition = target.userData.ploftBasePosition as THREE.Vector3;
      const baseScale = target.userData.ploftBaseScale as THREE.Vector3;
      if (elapsed >= 0.72) {
        target.position.copy(basePosition);
        target.scale.copy(baseScale);
        target.userData.ploftStartedAt = undefined;
        return;
      }
      const bounce = Math.sin((elapsed / 0.72) * Math.PI);
      const squash = Math.sin((elapsed / 0.72) * Math.PI * 3) * (1 - elapsed / 0.72) * 0.12;
      target.position.copy(basePosition);
      target.position.y += bounce * (target.userData.ploftJumpHeight as number);
      target.scale.set(baseScale.x * (1 + squash), baseScale.y * (1 - squash * 0.7), baseScale.z * (1 + squash));
    });
  });

  const pauseRotation = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    if (controls.current) controls.current.autoRotate = false;
  };
  const resumeRotation = () => {
    if (!rotateEnabled) return;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      if (controls.current) controls.current.autoRotate = true;
    }, 8000);
  };

  const playPloft = (startFrequency = 210) => {
    const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = ploftAudio.current ?? new AudioContextClass();
    ploftAudio.current = context;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(startFrequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(72, context.currentTime + 0.16);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, context.currentTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.2);
  };

  const handleModelClick = (event: { object: THREE.Object3D; intersections?: Array<{ object: THREE.Object3D; point: THREE.Vector3 }>; stopPropagation: () => void }) => {
    event.stopPropagation();
    const targetHits = event.intersections?.flatMap((intersection) => {
      const { object } = intersection;
      let candidate: THREE.Object3D | null = object;
      while (candidate) {
        const target = interactiveTargets.targetByObjectId.get(candidate.id) ?? candidate.userData.ploftTarget ?? null;
        if (target) {
          if (target.name === "CADEIRA") {
            const bounds = new THREE.Box3().setFromObject(target);
            const center = bounds.getCenter(new THREE.Vector3());
            const halfSize = bounds.getSize(new THREE.Vector3()).multiplyScalar(0.4);
            bounds.min.copy(center).sub(halfSize);
            bounds.max.copy(center).add(halfSize);
            if (!bounds.containsPoint(intersection.point)) return [];
          }
          return [{ intersection, target }];
        }
        candidate = candidate.parent;
      }
      return [];
    });
    const selectedHit = targetHits?.find(({ target }) => target.name.startsWith("PRESENTE")) ?? targetHits?.[0];
    const targetIntersection = selectedHit?.intersection;
    const target = selectedHit?.target ?? null;
    if (!target) return;
    clickCount.current += 1;
    if (clickCount.current % 20 === 0) {
      frenzyStartedAt.current = performance.now();
      interactiveTargets.targets.forEach((interactiveTarget) => {
        interactiveTarget.userData.ploftStartedAt = undefined;
      });
    } else if (frenzyStartedAt.current === null) {
      target.userData.ploftStartedAt = performance.now();
    }
    playPloft();
  };

  const handlePersonPointerMove = (event: { object: THREE.Object3D; intersections?: Array<{ object: THREE.Object3D }>; clientX: number; clientY: number }) => {
    if (hoverClearTimer.current) clearTimeout(hoverClearTimer.current);
    let personName: string | null = null;
    for (const intersection of event.intersections ?? [{ object: event.object }]) {
      let object: THREE.Object3D | null = intersection.object;
      while (object && !PERSON_LABELS.has(object.name)) object = object.parent;
      if (object) {
        personName = PERSON_LABELS.get(object.name) ?? object.name;
        break;
      }
      let candidate: THREE.Object3D | null = intersection.object;
      while (candidate && candidate.name !== "OdoricoHoverArea") candidate = candidate.parent;
      if (candidate) {
        personName = "Odorico Monteiro";
        break;
      }
    }
    setHoveredPerson(personName ? { name: personName, x: event.clientX, y: event.clientY } : null);
  };

  const handlePersonPointerOut = () => {
    if (hoverClearTimer.current) clearTimeout(hoverClearTimer.current);
    hoverClearTimer.current = setTimeout(() => setHoveredPerson(null), 80);
  };

  return (
    <>
      <Environment files="/assets/NightSkyHDRI004_4K_HDR.exr" background resolution={512} />
      <ambientLight intensity={0.65} color="#b9d6d0" />
      <directionalLight castShadow position={[-4, 8, 5]} intensity={2.2} color="#c5e3ef" />
      <pointLight position={[3, 4, 4]} intensity={75} distance={13} color="#ffc879" />
      <pointLight position={[-3, 3, -4]} intensity={85} distance={13} color="#4eaaa0" />
      <group ref={tree} position={[0, 0, -11.34]}>
        <primitive object={scene} onClick={handleModelClick} onPointerMove={handlePersonPointerMove} onPointerOut={handlePersonPointerOut} />
        <LEDGarland enabled={lightsEnabled} protectedRoot={scene} />
      </group>
      <Stars radius={25} depth={12} count={180} factor={1.5} saturation={0} fade speed={0.2} />
      <Snowfall enabled={snowEnabled} count={900} size={0.065} speedScale={1} />
      <Snowfall enabled={snowEnabled} count={320} size={0.12} speedScale={0.55} />
      <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.055} enablePan screenSpacePanning panSpeed={0.9} autoRotateSpeed={0.18} minDistance={10} maxDistance={23} minPolarAngle={Math.PI * 0.22} maxPolarAngle={Math.PI / 2 + THREE.MathUtils.degToRad(5)} target={[0, 4.1, 0]} mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }} onStart={pauseRotation} onEnd={resumeRotation} />
    </>
  );
}

export function Scene() {
  const setHoveredPerson = useExperienceStore((state) => state.setHoveredPerson);
  return <Canvas className="canvas" camera={{ position: [0.45, 4.6, 16], fov: 38, near: 0.1, far: 100 }} dpr={[1, 1.5]} shadows gl={{ antialias: true }} onPointerLeave={() => setHoveredPerson(null)} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; }}><SceneContent /></Canvas>;
}

useGLTF.preload("/assets/Cenario.glb");
