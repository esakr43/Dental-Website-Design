import { BufferAttribute, BufferGeometry, MeshBasicMaterial } from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

/*
 * Signed distance helpers and a polygoniser. Shapes are described as distance functions
 * (negative inside) and turned into meshes at runtime with marching cubes: no model files.
 */

export type Vec3 = [number, number, number];
export type Sdf = (p: Vec3) => number;

export const length3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

export function smoothMin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function smoothSubtract(base: number, cut: number, k: number) {
  return -smoothMin(-base, cut, k);
}

export function sphere(p: Vec3, c: Vec3, r: number) {
  return length3(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
}

export function roundBox(p: Vec3, c: Vec3, half: Vec3, r: number) {
  const qx = Math.abs(p[0] - c[0]) - half[0] + r;
  const qy = Math.abs(p[1] - c[1]) - half[1] + r;
  const qz = Math.abs(p[2] - c[2]) - half[2] + r;
  const outside = length3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
  return outside + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
}

export function ellipsoid(p: Vec3, c: Vec3, r: Vec3) {
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  const z = p[2] - c[2];
  const k0 = length3(x / r[0], y / r[1], z / r[2]);
  const k1 = length3(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return (k0 * (k0 - 1)) / k1;
}

/** Capsule whose radius tapers from ra at a to rb at b. */
export function taperedCapsule(p: Vec3, a: Vec3, b: Vec3, ra: number, rb: number) {
  const pax = p[0] - a[0];
  const pay = p[1] - a[1];
  const paz = p[2] - a[2];
  const bax = b[0] - a[0];
  const bay = b[1] - a[1];
  const baz = b[2] - a[2];
  const h = Math.min(Math.max((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0), 1);
  return length3(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h);
}

/**
 * Polygonises `sdf` inside the cube [-extent, extent]^3 into a compact static geometry.
 * The cube is uniform so marching-cubes normals stay correct after scaling.
 */
export function polygonize(sdf: Sdf, resolution: number, extent: number, maxPolys = 60000): BufferGeometry {
  const placeholder = new MeshBasicMaterial();
  const cubes = new MarchingCubes(resolution, placeholder, false, false, maxPolys);
  const { size, size2, field, isolation } = cubes;
  const half = size / 2;
  // Express distances in cube units, then a steep falloff: crisp surface, smooth gradients.
  const sharpness = 420 * extent;

  for (let z = 0; z < size; z++) {
    const fz = ((z - half) / half) * extent;
    for (let y = 0; y < size; y++) {
      const fy = ((y - half) / half) * extent;
      for (let x = 0; x < size; x++) {
        const fx = ((x - half) / half) * extent;
        field[x + y * size + z * size2] = isolation - (sdf([fx, fy, fz]) / extent) * sharpness;
      }
    }
  }
  cubes.update();

  const count = cubes.count;
  const positions = cubes.positionArray.slice(0, count * 3);
  for (let i = 0; i < positions.length; i++) positions[i] *= extent;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(cubes.normalArray.slice(0, count * 3), 3));
  geometry.computeBoundingSphere();
  cubes.geometry.dispose();
  placeholder.dispose();
  return geometry;
}
