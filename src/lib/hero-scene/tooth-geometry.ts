import { BufferAttribute, BufferGeometry, MeshBasicMaterial } from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

/*
 * A stylised molar built from signed distance functions (rounded crown, four cusps, a central
 * groove, a neck and two tapering roots), blended with smooth unions and turned into a mesh with
 * marching cubes. Generated at runtime: no model file to download or license.
 * Coordinates live in the marching-cubes cube [-1, 1]^3, y pointing up.
 */

type Vec3 = [number, number, number];

const length3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

function smoothMin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function smoothSubtract(base: number, cut: number, k: number) {
  return -smoothMin(-base, cut, k);
}

function sphere(p: Vec3, c: Vec3, r: number) {
  return length3(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
}

function roundBox(p: Vec3, c: Vec3, half: Vec3, r: number) {
  const qx = Math.abs(p[0] - c[0]) - half[0] + r;
  const qy = Math.abs(p[1] - c[1]) - half[1] + r;
  const qz = Math.abs(p[2] - c[2]) - half[2] + r;
  const outside = length3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
  return outside + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
}

function ellipsoid(p: Vec3, c: Vec3, r: Vec3) {
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  const z = p[2] - c[2];
  const k0 = length3(x / r[0], y / r[1], z / r[2]);
  const k1 = length3(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return (k0 * (k0 - 1)) / k1;
}

/** Capsule whose radius tapers from ra at a to rb at b. */
function taperedCapsule(p: Vec3, a: Vec3, b: Vec3, ra: number, rb: number) {
  const pax = p[0] - a[0];
  const pay = p[1] - a[1];
  const paz = p[2] - a[2];
  const bax = b[0] - a[0];
  const bay = b[1] - a[1];
  const baz = b[2] - a[2];
  const h = Math.min(Math.max((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0), 1);
  return length3(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h);
}

/** Signed distance to the tooth: negative inside. */
export function toothDistance(p: Vec3): number {
  // Crown and its four cusps.
  let d = roundBox(p, [0, 0.3, 0], [0.4, 0.2, 0.34], 0.17);
  for (const [sx, sz] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ] as const) {
    d = smoothMin(d, sphere(p, [0.2 * sx, 0.46, 0.15 * sz], 0.17), 0.14);
  }
  // Central groove between the cusps.
  d = smoothSubtract(d, sphere(p, [0, 0.66, 0], 0.17), 0.1);
  // Neck, slightly narrower than the crown.
  d = smoothMin(d, ellipsoid(p, [0, 0.05, 0], [0.31, 0.15, 0.25]), 0.16);
  // Two roots that taper and splay outwards, each with a gentle bend.
  for (const s of [1, -1]) {
    const upper = taperedCapsule(p, [0.16 * s, 0.0, 0], [0.2 * s, -0.42, 0.02], 0.15, 0.1);
    const lower = taperedCapsule(p, [0.2 * s, -0.42, 0.02], [0.17 * s, -0.8, 0.05], 0.1, 0.045);
    d = smoothMin(d, smoothMin(upper, lower, 0.06), 0.1);
  }
  return d;
}

/**
 * Polygonises the tooth into a compact, static BufferGeometry.
 * `resolution` trades detail for start-up time (64 on phones, 88 on desktops).
 */
export function createToothGeometry(resolution = 88): BufferGeometry {
  const placeholder = new MeshBasicMaterial();
  const cubes = new MarchingCubes(resolution, placeholder, false, false, 90000);
  const { size, size2, field, isolation } = cubes;
  const half = size / 2;
  // Steep falloff keeps the surface crisp while giving smooth field gradients for normals.
  const sharpness = 420;

  for (let z = 0; z < size; z++) {
    const fz = (z - half) / half;
    for (let y = 0; y < size; y++) {
      const fy = (y - half) / half;
      for (let x = 0; x < size; x++) {
        const fx = (x - half) / half;
        field[x + y * size + z * size2] = isolation - toothDistance([fx, fy, fz]) * sharpness;
      }
    }
  }
  cubes.update();

  const count = cubes.count;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(cubes.positionArray.slice(0, count * 3), 3));
  geometry.setAttribute("normal", new BufferAttribute(cubes.normalArray.slice(0, count * 3), 3));
  geometry.computeBoundingSphere();
  cubes.geometry.dispose();
  placeholder.dispose();
  return geometry;
}
