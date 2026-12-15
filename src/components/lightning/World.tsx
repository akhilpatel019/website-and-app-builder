import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { makeSceneAssets } from "./assets";
import { CALM_STATE, COLORS, CYCLE, ROD_TIP_Y, strikeState } from "./scene-data";

const FOV = 40;
const CAMERA_HEIGHT = 3;
const LOOK_HEIGHT = 2.6;
const PARALLAX_X = 0.8;
const PARALLAX_Y = 0.3;
const CAMERA_EASE = 2.5;
const SLEEVE_LENGTH = 0.9;
const VEIN_SIZE = 18;

const CLOUDS: { position: [number, number, number]; scale: [number, number, number] }[] = [
  { position: [-9, 10.5, -12], scale: [22, 7, 1] },
  { position: [3, 12, -14], scale: [26, 8, 1] },
  { position: [12, 9.5, -10], scale: [18, 6, 1] },
  { position: [-2, 8.5, -16], scale: [30, 6, 1] },
];

export function World({ playing, onStrike }: { playing: boolean; onStrike?: () => void }) {
  const rig = useRef<THREE.Group>(null);
  const flashLight = useRef<THREE.PointLight>(null);
  const sleeve = useRef<THREE.Mesh>(null);
  const sleeveLight = useRef<THREE.PointLight>(null);
  const sleeveMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const spark = useRef<THREE.Sprite>(null);
  const sparkMaterial = useRef<THREE.SpriteMaterial>(null);
  const time = useRef(0);
  const lastStrikeCycle = useRef(-1);
  const pointer = useRef({ x: 0, y: 0 });

  const assets = useMemo(() => makeSceneAssets(), []);

  useEffect(() => () => assets.dispose(), [assets]);

  // Dev only: ?freeze=1.1 holds the scene at that second of the strike, for checking a frame.
  const frozenAt = useRef<number | null>(null);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const value = Number(new URLSearchParams(window.location.search).get("freeze") ?? "");
    if (value > 0) frozenAt.current = value;
  }, []);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (frozenAt.current !== null) time.current = frozenAt.current;
    else if (playing) time.current += dt;
    const strike = playing ? strikeState(time.current) : CALM_STATE;

    // Tell the page once per strike, so the company name can flash with the bolt.
    const cycle = Math.floor(time.current / CYCLE);
    if (playing && strike.bolt > 0 && cycle !== lastStrikeCycle.current) {
      lastStrikeCycle.current = cycle;
      onStrike?.();
    }

    // Framing: the rod stands to the right on wide screens and in the middle on narrow ones.
    const aspect = state.size.width / state.size.height;
    const cameraZ = aspect < 1 ? 12.5 : 10;
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * cameraZ * aspect;
    if (rig.current) rig.current.position.x = aspect > 1.3 ? Math.min(halfWidth * 0.45, 4.5) : 0;

    const ease = 1 - Math.exp(-CAMERA_EASE * dt);
    const camera = state.camera;
    camera.position.x += (pointer.current.x * PARALLAX_X - camera.position.x) * ease;
    camera.position.y +=
      (CAMERA_HEIGHT - pointer.current.y * PARALLAX_Y - camera.position.y) * ease;
    camera.position.z = cameraZ;
    camera.lookAt(0, LOOK_HEIGHT, 0);

    assets.update(strike);

    if (flashLight.current) flashLight.current.intensity = strike.flash * 160;

    const sleeveY = THREE.MathUtils.lerp(ROD_TIP_Y - 0.3, SLEEVE_LENGTH / 2, strike.sleeve);
    if (sleeve.current) sleeve.current.position.y = sleeveY;
    if (sleeveMaterial.current) sleeveMaterial.current.opacity = strike.sleeveAlpha * 0.5;
    if (sleeveLight.current) {
      sleeveLight.current.position.y = sleeveY;
      sleeveLight.current.intensity = strike.sleeveAlpha * 14;
    }
    if (spark.current) spark.current.scale.setScalar(0.6 + strike.flash * 2.4);
    if (sparkMaterial.current) sparkMaterial.current.opacity = 0.12 + strike.flash * 0.88;
  });

  return (
    <>
      <primitive attach="background" object={assets.sky} />
      <fog attach="fog" args={[COLORS.horizon, 12, 46]} />

      <hemisphereLight args={[COLORS.moon, COLORS.pit, 0.7]} />
      <directionalLight color={COLORS.moon} intensity={1.6} position={[-6, 9, 4]} />
      <Environment resolution={64}>
        <Lightformer intensity={1.6} color={COLORS.moon} position={[-6, 4, 2]} scale={[6, 10, 1]} />
        <Lightformer intensity={2.4} color={COLORS.warm} position={[6, 3, 4]} scale={[3, 8, 1]} />
        <Lightformer
          intensity={0.8}
          color={COLORS.flash}
          position={[0, 8, 0]}
          scale={[10, 10, 1]}
        />
      </Environment>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[assets.stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={COLORS.star}
          size={0.22}
          sizeAttenuation
          transparent
          opacity={0.75}
          fog={false}
          depthWrite={false}
        />
      </points>

      {CLOUDS.map((cloud) => (
        <mesh
          key={cloud.position.join(",")}
          position={cloud.position}
          scale={cloud.scale}
          material={assets.cloudMaterial}
        >
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}

      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[70, 64]} />
        <meshStandardMaterial
          map={assets.soil}
          color={COLORS.soil}
          roughness={1}
          metalness={0}
          envMapIntensity={0.25}
        />
      </mesh>

      <group ref={rig}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.02} material={assets.veinMaterial}>
          <planeGeometry args={[VEIN_SIZE, VEIN_SIZE]} />
        </mesh>

        {/* Inspection pit */}
        <mesh position-y={0.07}>
          <cylinderGeometry args={[0.56, 0.62, 0.14, 48]} />
          <meshStandardMaterial color={COLORS.concrete} roughness={0.9} envMapIntensity={0.3} />
        </mesh>
        <mesh position-y={0.08}>
          <cylinderGeometry args={[0.42, 0.42, 0.14, 48]} />
          <meshStandardMaterial color={COLORS.pit} roughness={1} envMapIntensity={0.1} />
        </mesh>

        {/* Copper rod with a pointed tip */}
        <mesh position-y={1.5}>
          <cylinderGeometry args={[0.055, 0.055, 3, 32]} />
          <meshStandardMaterial color={COLORS.copper} metalness={1} roughness={0.26} />
        </mesh>
        <mesh position-y={ROD_TIP_Y - 0.175}>
          <coneGeometry args={[0.055, 0.35, 32]} />
          <meshStandardMaterial color={COLORS.copper} metalness={1} roughness={0.2} />
        </mesh>
        {[1.15, 2.25].map((y) => (
          <mesh key={y} position-y={y}>
            <cylinderGeometry args={[0.078, 0.078, 0.16, 32]} />
            <meshStandardMaterial color={COLORS.copperDark} metalness={1} roughness={0.38} />
          </mesh>
        ))}

        {/* Clamp and copper tape running off across the ground */}
        <mesh position={[0.05, 0.42, 0]}>
          <boxGeometry args={[0.26, 0.13, 0.17]} />
          <meshStandardMaterial color={COLORS.brass} metalness={1} roughness={0.35} />
        </mesh>
        <mesh position={[0.2, 0.42, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.028, 0.028, 0.1, 12]} />
          <meshStandardMaterial color={COLORS.copperDark} metalness={1} roughness={0.4} />
        </mesh>
        <mesh position={[0.16, 0.29, 0]}>
          <boxGeometry args={[0.02, 0.26, 0.09]} />
          <meshStandardMaterial color={COLORS.copper} metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-1.55, 0.165, 0.95]} rotation-y={0.55}>
          <boxGeometry args={[4, 0.02, 0.09]} />
          <meshStandardMaterial color={COLORS.copper} metalness={1} roughness={0.32} />
        </mesh>

        {/* The charge travelling down the rod */}
        <mesh ref={sleeve} position-y={ROD_TIP_Y}>
          <cylinderGeometry args={[0.085, 0.085, SLEEVE_LENGTH, 20, 1, true]} />
          <meshBasicMaterial
            ref={sleeveMaterial}
            color={COLORS.energy}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <pointLight ref={sleeveLight} color={COLORS.energy} intensity={0} distance={6} decay={2} />

        <sprite ref={spark} position-y={ROD_TIP_Y}>
          <spriteMaterial
            ref={sparkMaterial}
            map={assets.glow}
            color={COLORS.flash}
            transparent
            opacity={0.12}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </sprite>

        <pointLight
          color={COLORS.warm}
          intensity={10}
          distance={9}
          decay={2}
          position={[2, 2.4, 3]}
        />
        <pointLight
          ref={flashLight}
          color={COLORS.flash}
          intensity={0}
          distance={60}
          decay={1.6}
          position={[0, 6, 2]}
        />

        {assets.boltGroups.map((group) => (
          <primitive key={group.uuid} object={group} />
        ))}
      </group>
    </>
  );
}
