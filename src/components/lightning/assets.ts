// Everything the scene creates by hand (textures, materials, bolts), with one update and one
// dispose. Browser only.
import * as THREE from "three";

import { makeBolts } from "./bolts";
import { CALM_STATE, COLORS, mulberry32, type StrikeState } from "./scene-data";
import { makeGlowTexture, makeSkyTexture, makeSoilTexture, makeVeinTexture } from "./textures";

const VEIN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VEIN_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform float uProgress;
  uniform float uPulse;
  uniform float uBase;
  uniform float uTrail;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float lines = texture2D(uMap, vUv).r;
    float band = smoothstep(uProgress - 0.3, uProgress, r) * (1.0 - smoothstep(uProgress, uProgress + 0.05, r));
    float fade = 1.0 - smoothstep(0.5, 1.0, r);
    float passed = 1.0 - smoothstep(uProgress - 0.04, uProgress, r);
    float glow = lines * (uBase + uTrail * passed + uPulse * band * 2.4) + band * uPulse * 0.16;
    gl_FragColor = vec4(uColor * glow * fade, 1.0);
    #include <colorspace_fragment>
  }
`;

function makeStarPositions() {
  const rand = mulberry32(7);
  const count = 420;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (rand() - 0.5) * 130;
    positions[i * 3 + 1] = 4 + rand() * 46;
    positions[i * 3 + 2] = -45 - rand() * 15;
  }
  return positions;
}

export function makeSceneAssets() {
  const sky = makeSkyTexture();
  const soil = makeSoilTexture();
  const glow = makeGlowTexture();
  const veins = makeVeinTexture();
  const bolts = makeBolts();
  const progress = { value: 1 };
  const pulse = { value: 0 };
  const base = { value: CALM_STATE.groundGlow };
  const trail = { value: 0 };
  const veinMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: veins },
      uColor: { value: new THREE.Color(COLORS.energy) },
      uProgress: progress,
      uPulse: pulse,
      uBase: base,
      uTrail: trail,
    },
    vertexShader: VEIN_VERTEX,
    fragmentShader: VEIN_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cloudMaterial = new THREE.MeshBasicMaterial({
    map: glow,
    color: COLORS.cloud,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    fog: false,
  });

  return {
    sky,
    soil,
    glow,
    veinMaterial,
    cloudMaterial,
    boltGroups: bolts.map((bolt) => bolt.group),
    stars: makeStarPositions(),
    /** Draws one moment of the strike on the hand-made materials. */
    update(strike: StrikeState) {
      bolts.forEach((bolt, index) => {
        const visible = index === strike.variant && strike.bolt > 0.01;
        bolt.group.visible = visible;
        if (visible) {
          for (const layer of bolt.layers) layer.material.opacity = layer.opacity * strike.bolt;
        }
      });
      cloudMaterial.opacity = 0.1 + strike.flash * 0.55;
      progress.value = strike.pulse;
      pulse.value = strike.pulseAlpha;
      base.value = strike.groundGlow;
      trail.value = strike.trail;
    },
    dispose() {
      sky.dispose();
      soil.dispose();
      glow.dispose();
      veins.dispose();
      veinMaterial.dispose();
      cloudMaterial.dispose();
      for (const bolt of bolts) bolt.dispose();
    },
  };
}
