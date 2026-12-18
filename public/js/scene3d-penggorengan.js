// Level 1: Dapur Penggorengan. Kunci objek (a1..a8) sama dengan id di utils/levels.js.
// Koordinat dunia: x ke kanan-depan, z ke kiri-depan, y ke atas. Lantai 14 x 10 satuan,
// dinding belakang di z = -5, dinding kiri di x = -7. Satu satuan kira-kira satu meter.
import { THREE, mat, put, box, cyl, cylZ, cylX, ball, puffs, chain } from './scene3d-kit.js';

const STEEL = '#aebdc6', STEEL_D = '#6c808c', DARK = '#26323b', WOOD = '#8a6a3b';

// ---------- objek yang bisa diklik ----------

function fryer() {
  const g = new THREE.Group();
  [[-0.85, -0.6], [0.85, -0.6], [-0.85, 0.6], [0.85, 0.6]].forEach(([x, z]) => box(g, 0.14, 0.3, 0.14, DARK, x, 0, z));
  box(g, 1.9, 0.95, 1.5, STEEL, 0, 0.3, 0, { m: 0.5, r: 0.45 });
  box(g, 1.9, 0.06, 1.5, STEEL_D, 0, 1.25, 0, { m: 0.5, r: 0.4 });
  box(g, 1.9, 0.7, 0.12, STEEL, 0, 1.31, -0.69, { m: 0.5, r: 0.45 }); // pelindung cipratan
  const ticks = [];
  [-0.47, 0.47].forEach((x) => {
    box(g, 0.78, 0.02, 1.1, '#e9a21a', x, 1.31, -0.05, { e: '#7a4a00', ei: 0.7, r: 0.2 }); // minyak panas
    box(g, 0.86, 0.1, 0.06, DARK, x, 1.31, 0.53);
    box(g, 0.86, 0.1, 0.06, DARK, x, 1.31, -0.63);
    box(g, 0.06, 0.1, 1.2, DARK, x - 0.41, 1.31, -0.05);
    box(g, 0.06, 0.1, 1.2, DARK, x + 0.41, 1.31, -0.05);
    box(g, 0.06, 0.06, 0.8, '#1b1b1b', x, 1.42, 0.95); // gagang keranjang, tanpa pelindung tangan
    box(g, 0.1, 0.1, 0.35, '#d7263d', x, 1.4, 1.2);
    ticks.push(puffs(g, { n: 4, x, z: -0.05, y0: 1.5, rise: 1.3, r: 0.13, alpha: 0.4 }));
  });
  box(g, 1.7, 0.32, 0.08, DARK, 0, 0.62, 0.77);
  [-0.5, 0, 0.5].forEach((x) => cylZ(g, 0.07, 0.1, '#ff8a2b', x, 0.78, 0.84, { r: 0.5 }, 12));
  ball(g, 0.05, '#ff4d5e', 0.78, 0.7, 0.82, { e: '#ff4d5e', ei: 1.2 });
  chain(g, ...ticks);
  return g;
}

function exhaust() { // titik asal = pusat kipas di permukaan dinding, +z keluar dari dinding
  const g = new THREE.Group();
  box(g, 2.0, 2.0, 0.35, STEEL_D, 0, -1, 0.175, { m: 0.4, r: 0.5 });
  cylZ(g, 0.82, 0.1, '#10171d', 0, 0, 0.4);
  const ring = put(g, new THREE.TorusGeometry(0.82, 0.05, 6, 28), mat('#8ea2ad', { m: 0.5 }), 0, 0, 0.46);
  ring.castShadow = false;
  box(g, 1.64, 0.04, 0.04, '#8ea2ad', 0, -0.02, 0.5, { m: 0.5 });
  box(g, 0.04, 1.64, 0.04, '#8ea2ad', -0.02, -0.82, 0.5, { m: 0.5 });
  const blades = new THREE.Group();
  blades.position.set(0, 0, 0.45);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const b = box(arm, 0.28, 0.66, 0.03, '#cfd8dd', 0, 0.1, 0, { r: 0.5 });
    b.rotation.y = 0.35;
    blades.add(arm);
  }
  cylZ(blades, 0.13, 0.08, '#ff8a2b', 0, 0, 0.03, { r: 0.5 }, 12);
  g.add(blades);
  g.userData.tick = (t) => { blades.rotation.z = -t * 9; };
  return g;
}

function puddle() {
  const g = new THREE.Group();
  const o = { a: 0.9, r: 0.1, m: 0.25, e: '#5a3a00', ei: 0.5 };
  [[0, 0, 1.15, 0.8, 0.25], [0.9, 0.55, 0.6, 0.45, -0.4], [-0.85, 0.5, 0.45, 0.35, 0.3], [0.2, -0.7, 0.5, 0.4, 0.1]].forEach(([x, z, sx, sz, ry]) => {
    const m = put(g, new THREE.CylinderGeometry(1, 1, 0.03, 24), mat('#d19a12', o), x, 0.02, z);
    m.scale.set(sx, 1, sz); m.rotation.y = ry; m.castShadow = false;
  });
  const sh = put(g, new THREE.CylinderGeometry(1, 1, 0.03, 16), mat('#fff3c4', { a: 0.55, r: 0.1, e: '#ffffff', ei: 0.3 }), -0.35, 0.045, -0.15);
  sh.scale.set(0.35, 1, 0.16); sh.rotation.y = 0.4; sh.castShadow = false;
  return g;
}

function drum() {
  const g = new THREE.Group();
  cyl(g, 0.55, 0.55, 1.35, '#2f3a44', 0, 0, 0, { m: 0.35, r: 0.5 });
  [0.12, 0.62, 1.15].forEach((y) => cyl(g, 0.575, 0.575, 0.07, '#1c242b', 0, y, 0, { m: 0.3 }));
  cyl(g, 0.56, 0.56, 0.26, '#ffc83d', 0, 0.78, 0, { r: 0.6 });
  cyl(g, 0.5, 0.5, 0.05, '#59707f', 0, 1.35, 0, { m: 0.5 });
  cyl(g, 0.09, 0.09, 0.06, '#10171d', 0.22, 1.4, 0.1, undefined, 10);
  const spill = put(g, new THREE.CylinderGeometry(1, 1, 0.02, 18), mat('#3b2a10', { a: 0.85 }), 0.5, 0.012, 0.55);
  spill.scale.set(0.45, 1, 0.3); spill.castShadow = false;
  chain(g, puffs(g, { n: 4, x: 0.05, z: 0, y0: 1.5, rise: 1.2, r: 0.12, color: '#d9e68a', alpha: 0.35 }));
  return g;
}

function potatoBasket() { // titik asal = permukaan meja
  const g = new THREE.Group();
  box(g, 0.9, 0.08, 0.7, WOOD);
  box(g, 0.9, 0.4, 0.06, WOOD, 0, 0, 0.32);
  box(g, 0.9, 0.4, 0.06, WOOD, 0, 0, -0.32);
  box(g, 0.06, 0.4, 0.7, WOOD, 0.42, 0);
  box(g, 0.06, 0.4, 0.7, WOOD, -0.42, 0);
  const cols = ['#c9a063', '#b88d4f', '#d4ad70'];
  for (let i = 0; i < 9; i++) {
    const p = ball(g, 0.14, cols[i % 3], -0.28 + (i % 3) * 0.28, 0.38 + (i > 5 ? 0.1 : 0), -0.2 + Math.floor(i / 3) * 0.2);
    p.scale.set(1.15, 0.85, 1);
  }
  return g;
}

function wok() { // titik asal = permukaan meja
  const g = new THREE.Group();
  cyl(g, 0.34, 0.4, 0.07, DARK, 0, 0, 0);
  const bowl = put(g, new THREE.SphereGeometry(0.46, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#c4d0d8', { m: 0.6, r: 0.3, ds: true }), 0, 0.5, 0);
  bowl.scale.y = 0.65;
  cyl(g, 0.3, 0.3, 0.02, '#e7b64a', 0, 0.3, 0, { r: 0.7 });
  box(g, 0.7, 0.05, 0.09, DARK, 0.78, 0.48, 0);
  box(g, 0.09, 0.05, 0.22, DARK, -0.46, 0.48, 0);
  return g;
}

function spiceRack() { // titik asal = tengah rak, +x menjauhi dinding kiri
  const g = new THREE.Group();
  box(g, 0.06, 1.15, 1.9, '#7a5a35', -0.17, 0, 0);
  const jars = ['#d64545', '#e9a21a', '#3ddc97', '#f3efe0', '#c46a2d', '#8f6bd6'];
  [0, 0.58].forEach((y, row) => {
    box(g, 0.4, 0.06, 1.9, '#a07a4a', 0, y, 0);
    box(g, 0.4, 0.5, 0.05, '#a07a4a', 0, y + 0.06, 0.93);
    box(g, 0.4, 0.5, 0.05, '#a07a4a', 0, y + 0.06, -0.93);
    for (let i = 0; i < 6; i++) {
      const z = -0.75 + i * 0.3, c = jars[(i + row * 2) % 6];
      cyl(g, 0.1, 0.1, 0.26, c, 0.02, y + 0.06, z, { r: 0.4 }, 12);
      cyl(g, 0.105, 0.105, 0.05, '#222b32', 0.02, y + 0.32, z, undefined, 12);
    }
  });
  box(g, 0.4, 0.06, 1.9, '#a07a4a', 0, 1.16, 0);
  return g;
}

function mop() {
  const g = new THREE.Group();
  cyl(g, 0.38, 0.3, 0.55, '#ffc83d', 0, 0, 0, { r: 0.55 });
  cyl(g, 0.34, 0.34, 0.02, '#6bb8d8', 0, 0.5, 0, { a: 0.85, r: 0.1 });
  const st = new THREE.Group();
  st.position.set(0, 0.42, 0);
  st.rotation.z = 0.3;
  cyl(st, 0.04, 0.04, 2.1, '#a07a4a', 0, 0, 0, undefined, 8);
  cyl(st, 0.22, 0.06, 0.36, '#e8e8e0', 0, -0.1, 0, { r: 0.9 }, 10);
  cyl(st, 0.055, 0.055, 0.25, '#d7263d', 0, 1.7, 0, undefined, 8);
  g.add(st);
  return g;
}

// ---------- perabot tetap (tidak bisa diklik) ----------

function props(root) {
  const g = new THREE.Group();
  root.add(g);
  // meja stainless di dinding belakang
  box(g, 3.8, 0.9, 1.4, STEEL_D, 0, 0, -4.1, { m: 0.4, r: 0.5 });
  box(g, 3.9, 0.1, 1.5, '#cfd8dd', 0, 0.9, -4.1, { m: 0.5, r: 0.35 });
  [-1.2, 0, 1.2].forEach((x) => box(g, 1.1, 0.6, 0.04, '#52646f', x, 0.15, -3.38));
  // keset anti lelah di depan fryer
  box(g, 2.4, 0.03, 1.0, '#1a1f24', -4.2, 0, -2.9);
  // kap dan cerobong di atas fryer
  box(g, 2.6, 0.45, 1.9, STEEL, -4.2, 2.9, -4.05, { m: 0.4 });
  box(g, 0.8, 1.35, 0.8, STEEL_D, -4.2, 3.35, -4.45, { m: 0.4 });
  // kulkas di sudut kanan belakang
  box(g, 1.4, 3.0, 1.2, '#d6dee3', 5.9, 0, -4.35, { m: 0.2, r: 0.45 });
  box(g, 1.38, 0.03, 0.02, '#8ea2ad', 5.9, 1.9, -3.74);
  box(g, 0.06, 0.7, 0.06, STEEL_D, 5.35, 2.0, -3.72);
  box(g, 0.06, 0.7, 0.06, STEEL_D, 5.35, 1.0, -3.72);
  // jendela di dinding kiri
  box(g, 0.12, 1.7, 2.5, '#cfd8dd', -6.96, 1.3, -2.2);
  box(g, 0.04, 1.5, 2.3, '#9fd3ff', -6.93, 1.4, -2.2, { e: '#5aa9e6', ei: 0.9, r: 0.2 });
  box(g, 0.06, 1.5, 0.06, '#cfd8dd', -6.9, 1.4, -2.2);
  box(g, 0.06, 0.06, 2.3, '#cfd8dd', -6.9, 2.15, -2.2);
  // jam di dinding belakang
  cylZ(g, 0.5, 0.1, DARK, 0.6, 3.5, -4.95);
  cylZ(g, 0.42, 0.06, '#f3efe0', 0.6, 3.5, -4.9, { r: 0.5 });
  box(g, 0.04, 0.3, 0.02, DARK, 0.6, 3.5, -4.86);
  box(g, 0.22, 0.04, 0.02, DARK, 0.7, 3.5, -4.86);
}

export default {
  ids: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'],
  props,
  objects: {
    a1: { build: fryer, pos: [-4.2, 0, -4.2] },
    a2: { build: exhaust, pos: [3.0, 2.9, -4.97] },
    a3: { build: puddle, pos: [-1.2, 0, 1.8] },
    a4: { build: drum, pos: [4.8, 0, -2.0] },
    a5: { build: potatoBasket, pos: [-0.9, 1.0, -4.1] },
    a6: { build: wok, pos: [0.6, 1.0, -4.1] },
    a7: { build: spiceRack, pos: [-6.8, 1.9, 0.8] },
    a8: { build: mop, pos: [-5.6, 0, 3.4] },
  },
};
