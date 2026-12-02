import type { BufferGeometry } from "three";
import {
  ellipsoid,
  length3,
  polygonize,
  roundBox,
  smoothMin,
  smoothSubtract,
  sphere,
  taperedCapsule,
  type Sdf,
  type Vec3,
} from "./sdf";

/*
 * Procedural tooth types and gums for the orthodontic scene.
 * Tooth frame: crown points +y (biting edge near y = 0.5), the neck sits at y ~ -0.1 and a short
 * root stub (hidden in the gum) reaches y ~ -0.6. x runs along the arch, +z faces the lips.
 */

export type ToothType = "central" | "lateral" | "canine" | "premolar" | "molar";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** Crown whose width and thickness change from neck (bottom) to biting edge (top). */
function taperedCrown(
  p: Vec3,
  bottom: number,
  top: number,
  width: [number, number],
  depth: [number, number],
  round: number,
  labialCurve = 0.22,
) {
  const [x, y, rawZ] = p;
  const t = clamp01((y - bottom) / (top - bottom));
  const hw = mix(width[0], width[1], t);
  const hd = mix(depth[0], depth[1], t);
  // The lip side curves back towards the edges, like a real labial surface.
  const z = rawZ + labialCurve * x * x;
  const r = Math.min(round, hw * 0.9, hd * 0.9);
  const qx = Math.abs(x) - hw + r;
  const qz = Math.abs(z) - hd + r;
  const horizontal = length3(Math.max(qx, 0), 0, Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
  const vertical = Math.max(bottom - y, y - top);
  return length3(Math.max(horizontal, 0), Math.max(vertical, 0), 0) + Math.min(Math.max(horizontal, vertical), 0);
}

function rootStub(p: Vec3, radius: number) {
  return taperedCapsule(p, [0, -0.05, -0.02], [0, -0.62, -0.06], radius, radius * 0.45);
}

const central: Sdf = (p) => {
  let d = taperedCrown(p, -0.12, 0.5, [0.27, 0.41], [0.3, 0.09], 0.13, 0.32);
  d = smoothSubtract(d, sphere(p, [0, 0.78, 0], 0.26), 0.06); // soften the incisal corners
  return smoothMin(d, rootStub(p, 0.24), 0.12);
};

const lateral: Sdf = (p) => {
  let d = taperedCrown(p, -0.1, 0.44, [0.2, 0.3], [0.26, 0.09], 0.12, 0.3);
  d = smoothSubtract(d, sphere(p, [0, 0.7, 0], 0.24), 0.07);
  return smoothMin(d, rootStub(p, 0.19), 0.12);
};

const canine: Sdf = (p) => {
  let d = taperedCrown(p, -0.12, 0.3, [0.25, 0.32], [0.34, 0.2], 0.14, 0.3);
  // Pointed cusp.
  d = smoothMin(d, taperedCapsule(p, [0, 0.18, 0.02], [0, 0.56, 0.05], 0.27, 0.04), 0.14);
  return smoothMin(d, rootStub(p, 0.24), 0.12);
};

const premolar: Sdf = (p) => {
  let d = roundBox(p, [0, 0.12, 0], [0.24, 0.24, 0.3], 0.16);
  d = smoothMin(d, sphere(p, [0, 0.34, 0.13], 0.2), 0.12); // cheek-side cusp
  d = smoothMin(d, sphere(p, [0, 0.29, -0.13], 0.17), 0.12); // tongue-side cusp
  d = smoothSubtract(d, ellipsoid(p, [0, 0.52, 0], [0.32, 0.1, 0.06]), 0.06); // central groove
  return smoothMin(d, rootStub(p, 0.22), 0.12);
};

const molar: Sdf = (p) => {
  let d = roundBox(p, [0, 0.12, 0], [0.4, 0.24, 0.36], 0.18);
  for (const [sx, sz] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ] as const) {
    d = smoothMin(d, sphere(p, [0.19 * sx, 0.3, 0.15 * sz], 0.18), 0.13);
  }
  d = smoothSubtract(d, sphere(p, [0, 0.55, 0], 0.18), 0.08);
  return smoothMin(d, roundBox(p, [0, -0.3, 0], [0.32, 0.3, 0.28], 0.16), 0.12);
};

const shapes: Record<ToothType, Sdf> = { central, lateral, canine, premolar, molar };

export function createToothGeometry(type: ToothType, resolution: number): BufferGeometry {
  return polygonize(shapes[type], resolution, 0.75, 20000);
}

/** Distance from the tooth's centre line to its lip-side surface at height y (for placing brackets). */
export function labialSurfaceZ(type: ToothType, y: number): number {
  const sdf = shapes[type];
  let z = 0;
  for (let i = 0; i < 64 && sdf([0, y, z]) < 0; i++) z += 0.01;
  return z;
}

/** Points along a dental arch, front (z max) at the middle. */
export type ArchPoint = { x: number; z: number; nx: number; nz: number };

/** Gum ridge following the arch at the teeth's neck line, thicker towards the back. */
export function createGumGeometry(arch: ArchPoint[], resolution: number): BufferGeometry {
  const points = arch.map((a) => [a.x, a.z] as const);
  const sdf: Sdf = ([x, y, z]) => {
    // Far above or below the gum band: skip the polyline search (most of the cube).
    if (Math.abs(y) > 0.85) return 1;
    let best = Infinity;
    let along = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, az] = points[i]!;
      const [bx, bz] = points[i + 1]!;
      const dx = bx - ax;
      const dz = bz - az;
      const h = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
      const ex = x - ax - dx * h;
      const ez = z - az - dz * h;
      const dist = ex * ex + ez * ez;
      if (dist < best) {
        best = dist;
        along = (i + h) / (points.length - 1);
      }
    }
    const sideways = Math.sqrt(best);
    const edge = Math.abs(along - 0.5) * 2; // 0 at the front, 1 at the back
    const radius = 0.36 + edge * 0.06;
    // Upright, rounded band (stadium cross-section) that covers the roots and hugs the teeth.
    return length3(sideways, Math.max(Math.abs(y) - 0.26, 0), 0) - radius;
  };
  let extent = 0;
  for (const a of arch) extent = Math.max(extent, Math.abs(a.x), Math.abs(a.z));
  return polygonize(sdf, resolution, extent + 0.6, 90000);
}
