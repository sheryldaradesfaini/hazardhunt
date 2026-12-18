// Kit pembantu untuk merakit model low-poly dari bentuk dasar.
// Semua helper menaruh bentuk di dalam sebuah THREE.Group.
// Untuk box dan cyl, parameter y adalah posisi DASAR bentuk (bukan tengahnya).
import * as THREE from '../vendor/three.module.js';
export { THREE };

const cache = new Map();

// o: r = roughness, m = metalness, a = opacity, e = warna emissive, ei = intensitas emissive, ds = dua sisi
export function mat(color, o = {}) {
  const key = [color, o.r, o.m, o.a, o.e, o.ei, o.ds].join('|');
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.r ?? 0.8,
      metalness: o.m ?? 0,
      flatShading: true,
      emissive: o.e ?? '#000000',
      emissiveIntensity: o.ei ?? 1,
      side: o.ds ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (o.a !== undefined) { m.transparent = true; m.opacity = o.a; }
    cache.set(key, m);
  }
  return m;
}

export function put(g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const me = new THREE.Mesh(geo, m);
  me.position.set(x, y, z);
  me.rotation.set(rx, ry, rz);
  me.castShadow = true;
  me.receiveShadow = true;
  g.add(me);
  return me;
}

export const box = (g, w, h, d, c, x = 0, y = 0, z = 0, o) =>
  put(g, new THREE.BoxGeometry(w, h, d), mat(c, o), x, y + h / 2, z);

export const cyl = (g, rt, rb, h, c, x = 0, y = 0, z = 0, o, seg = 18) =>
  put(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c, o), x, y + h / 2, z);

// silinder dengan sumbu searah z / x, (x, y, z) adalah titik TENGAH
export const cylZ = (g, r, len, c, x = 0, y = 0, z = 0, o, seg = 24) =>
  put(g, new THREE.CylinderGeometry(r, r, len, seg), mat(c, o), x, y, z, Math.PI / 2, 0, 0);
export const cylX = (g, r, len, c, x = 0, y = 0, z = 0, o, seg = 24) =>
  put(g, new THREE.CylinderGeometry(r, r, len, seg), mat(c, o), x, y, z, 0, 0, Math.PI / 2);

// bola, (x, y, z) adalah titik tengah
export const ball = (g, r, c, x = 0, y = 0, z = 0, o) =>
  put(g, new THREE.SphereGeometry(r, 12, 8), mat(c, o), x, y, z);

// Gumpalan uap/asap yang naik dan memudar. Mengembalikan fungsi tick(t).
export function puffs(g, { n = 4, x = 0, z = 0, y0 = 1, rise = 1, r = 0.12, color = '#ffffff', alpha = 0.4, spread = 0.08 }) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(r, 10, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false })
    );
    m.position.set(x, y0, z);
    g.add(m);
    list.push(m);
  }
  return (t) => list.forEach((m, i) => {
    const k = (t * 0.45 + i / n) % 1;
    m.position.set(x + Math.sin(t * 2 + i * 2) * spread, y0 + k * rise, z + Math.cos(t * 1.6 + i) * spread);
    m.scale.setScalar(0.6 + k * 1.4);
    m.material.opacity = (1 - k) * alpha;
  });
}

// Gabungkan beberapa fungsi tick menjadi satu
export function chain(g, ...ticks) {
  g.userData.tick = (t) => ticks.forEach((f) => f(t));
}
