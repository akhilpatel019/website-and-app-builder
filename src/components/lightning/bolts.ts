// Builds the lightning bolt objects (thick lines) for the scene. Browser only.
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

import { BOLT_VARIANTS, COLORS, buildBoltShape, type Vec3 } from "./scene-data";

export type Bolt = {
  group: THREE.Group;
  /** Each material with its opacity at full brightness. */
  layers: { material: LineMaterial; opacity: number }[];
  dispose: () => void;
};

function makeLine(points: Vec3[], color: string, width: number, additive: boolean) {
  const geometry = new LineGeometry();
  geometry.setPositions(points.flatMap((p) => [p[0], p[1], p[2]]));
  const material = new LineMaterial({
    color,
    linewidth: width,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const line = new Line2(geometry, material);
  line.frustumCulled = false;
  return { line, geometry, material };
}

export function makeBolts(): Bolt[] {
  const bolts: Bolt[] = [];
  for (let i = 0; i < BOLT_VARIANTS; i += 1) {
    const shape = buildBoltShape(100 + i * 17);
    const group = new THREE.Group();
    group.visible = false;
    const layers: Bolt["layers"] = [];
    const geometries: LineGeometry[] = [];
    const add = (points: Vec3[], color: string, width: number, opacity: number, glow: boolean) => {
      const made = makeLine(points, color, width, glow);
      group.add(made.line);
      layers.push({ material: made.material, opacity });
      geometries.push(made.geometry);
    };
    add(shape.main, COLORS.energy, 14, 0.28, true);
    add(shape.main, COLORS.flash, 6, 0.55, true);
    add(shape.main, COLORS.boltCore, 2.4, 1, false);
    for (const branch of shape.branches) {
      add(branch, COLORS.energy, 6, 0.22, true);
      add(branch, COLORS.boltCore, 1.2, 0.75, false);
    }
    bolts.push({
      group,
      layers,
      dispose: () => {
        for (const geometry of geometries) geometry.dispose();
        for (const layer of layers) layer.material.dispose();
      },
    });
  }
  return bolts;
}
