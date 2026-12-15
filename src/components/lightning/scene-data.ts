// Pure helpers for the lightning scene: no React, no three.js.

export type Vec3 = readonly [number, number, number];

/** Seconds between strikes. */
export const CYCLE = 6.5;
/** Quiet time before the strike inside each cycle. */
export const STRIKE_AT = 1.0;
export const ROD_TIP_Y = 3.35;
export const BOLT_VARIANTS = 4;

/** Scene colours. three.js materials need literal colours, so they live here in one place. */
export const COLORS = {
  skyTop: "#040816",
  horizon: "#0d2247",
  soil: "#3b4356",
  concrete: "#4a5366",
  pit: "#080c16",
  copper: "#cf7a3f",
  copperDark: "#9a5526",
  brass: "#b8924f",
  energy: "#39c2ff",
  boltCore: "#f2fbff",
  flash: "#bfe6ff",
  moon: "#9db8ff",
  warm: "#ffb37a",
  cloud: "#6c9be0",
  star: "#c6dcff",
} as const;

/** Small seeded random generator, so shapes are the same on every render. */
export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A jagged path between two points, by repeated midpoint displacement. */
export function buildBolt(
  rand: () => number,
  from: Vec3,
  to: Vec3,
  iterations: number,
  sway: number,
): Vec3[] {
  let points: Vec3[] = [from, to];
  let amount = sway;
  for (let i = 0; i < iterations; i += 1) {
    const next: Vec3[] = [];
    for (let j = 0; j < points.length - 1; j += 1) {
      const a = points[j];
      const b = points[j + 1];
      if (!a || !b) continue;
      next.push(a, [
        (a[0] + b[0]) / 2 + (rand() - 0.5) * 2 * amount,
        (a[1] + b[1]) / 2 + (rand() - 0.5) * amount * 0.4,
        (a[2] + b[2]) / 2 + (rand() - 0.5) * amount * 0.6,
      ]);
    }
    next.push(to);
    points = next;
    amount *= 0.52;
  }
  return points;
}

export type BoltShape = { main: Vec3[]; branches: Vec3[][] };

export function buildBoltShape(seed: number): BoltShape {
  const rand = mulberry32(seed);
  const from: Vec3 = [(rand() - 0.5) * 7, 17, -1 - rand() * 2];
  const main = buildBolt(rand, from, [0, ROD_TIP_Y, 0], 6, 1.5);
  const branches: Vec3[][] = [];
  const count = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < count; i += 1) {
    const start = main[8 + Math.floor(rand() * 34)];
    if (!start) continue;
    const side = rand() > 0.5 ? 1 : -1;
    const end: Vec3 = [
      start[0] + side * (1.5 + rand() * 2.5),
      start[1] - 2 - rand() * 2.5,
      start[2] + (rand() - 0.5) * 2,
    ];
    branches.push(buildBolt(rand, start, end, 4, 0.55));
  }
  return { main, branches };
}

export type StrikeState = {
  /** Which bolt shape this cycle uses. */
  variant: number;
  /** Bolt brightness, 0 to 1. */
  bolt: number;
  /** Sky and scene flash, 0 to 1. */
  flash: number;
  /** How far the charge has travelled down the rod, 0 (tip) to 1 (ground). */
  sleeve: number;
  sleeveAlpha: number;
  /** How far the pulse has spread through the ground, 0 to 1. */
  pulse: number;
  pulseAlpha: number;
  /** Steady glow of the earthing lines. */
  groundGlow: number;
  /** Afterglow of the lines the pulse has already passed. */
  trail: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The calm scene shown when the animation is paused. */
export const CALM_STATE: StrikeState = {
  variant: 0,
  bolt: 0,
  flash: 0,
  sleeve: 1,
  sleeveAlpha: 0,
  pulse: 1,
  pulseAlpha: 0,
  groundGlow: 0.45,
  trail: 0,
};

/** Everything the scene draws, as a function of running time in seconds. */
export function strikeState(time: number): StrikeState {
  const cycle = Math.floor(time / CYCLE);
  const s = (time % CYCLE) - STRIKE_AT;
  const variant = cycle % BOLT_VARIANTS;
  if (s < 0) {
    // Tail of the previous strike's glow.
    const prev = s + CYCLE;
    return {
      ...CALM_STATE,
      variant,
      groundGlow: 0.14,
      trail: 0.55 * Math.exp(-(prev - 0.25) * 0.8),
    };
  }
  let bolt = 0;
  if (s < 0.09) bolt = 1;
  else if (s < 0.16) bolt = 0.25;
  else if (s < 0.3) bolt = 0.9;
  else if (s < 0.55) bolt = 0.9 * (1 - (s - 0.3) / 0.25);
  const pulse = clamp01((s - 0.25) / 2.6);
  return {
    variant,
    bolt,
    flash: Math.max(bolt, Math.exp(-s * 5)),
    sleeve: clamp01(s / 0.5),
    sleeveAlpha: Math.exp(-Math.max(0, s - 0.3) * 4),
    pulse,
    pulseAlpha: s < 0.25 ? 0 : Math.pow(1 - pulse, 1.2),
    groundGlow: 0.14,
    trail: s < 0.25 ? 0 : 0.55 * Math.exp(-(s - 0.25) * 0.8),
  };
}
