// Level 4: Gudang Bahan. Kunci objek (d1..d8) sama dengan id di utils/levels.js.
import { THREE, mat, put, box, cyl, cylZ, ball, puffs, chain } from './scene3d-kit.js';
import { carton, pallet } from './scene3d-shared.js';

const STEEL_D = '#6c808c', DARK = '#26323b', M = '#59707f';

// ---------- objek yang bisa diklik ----------

function sacks() { // tumpukan karung tepung 25 kg di atas palet
  const g = new THREE.Group();
  const top = pallet(g, 1.2, 1.0, 0, 0, 0);
  for (let layer = 0; layer < 3; layer++) {
    for (let k = 0; k < 2; k++) {
      const x = k ? 0.3 : -0.3, y = top + layer * 0.2, z = layer % 2 ? 0.03 : -0.03;
      box(g, 0.56, 0.2, 0.86, '#efe6cf', x, y, z, { r: 0.95 });
      box(g, 0.32, 0.11, 0.012, '#2f6fb5', x, y + 0.05, z + 0.436);
      if (layer === 2) box(g, 0.18, 0.04, 0.12, '#efe6cf', x, y + 0.2, z, { r: 0.95 });
    }
  }
  return g;
}

function forklift() { // garpu mengarah ke +x
  const g = new THREE.Group(), Y = '#ffb81c', T = '#15191c';
  [[0.8, 0.62], [0.8, -0.62]].forEach(([x, z]) => {
    cylZ(g, 0.32, 0.24, T, x, 0.32, z, { r: 0.9 }, 16);
    cylZ(g, 0.14, 0.26, '#8ea2ad', x, 0.32, z, undefined, 10);
  });
  [[-0.75, 0.6], [-0.75, -0.6]].forEach(([x, z]) => {
    cylZ(g, 0.26, 0.22, T, x, 0.26, z, { r: 0.9 }, 16);
    cylZ(g, 0.11, 0.24, '#8ea2ad', x, 0.26, z, undefined, 10);
  });
  box(g, 1.7, 0.5, 1.0, Y, 0, 0.25, 0, { r: 0.5 });
  box(g, 0.7, 0.95, 1.1, Y, -0.85, 0.25, 0, { r: 0.5 });
  box(g, 0.5, 0.12, 0.5, DARK, -0.05, 0.75, 0);
  box(g, 0.08, 0.5, 0.5, DARK, -0.32, 0.75, 0);
  cyl(g, 0.03, 0.03, 0.5, DARK, 0.3, 0.75, 0, undefined, 8).rotation.z = -0.5;
  put(g, new THREE.TorusGeometry(0.17, 0.025, 6, 16), mat(DARK), 0.42, 1.12, 0, Math.PI / 2.3, 0, 0);
  [[-0.4, 0.46], [0.55, 0.46], [-0.4, -0.46], [0.55, -0.46]].forEach(([x, z]) => box(g, 0.06, 1.3, 0.06, DARK, x, 0.75, z));
  box(g, 1.2, 0.05, 1.1, DARK, 0.08, 2.05, 0);
  [-0.35, 0.35].forEach((z) => box(g, 0.1, 2.2, 0.1, M, 1.1, 0.2, z));
  box(g, 0.1, 0.1, 0.8, M, 1.1, 1.2, 0);
  box(g, 0.1, 0.1, 0.8, M, 1.1, 2.3, 0);
  box(g, 0.08, 0.6, 0.9, M, 1.2, 0.3, 0);
  [-0.3, 0.3].forEach((z) => {
    box(g, 1.1, 0.06, 0.12, M, 1.8, 0.02, z);
    box(g, 0.06, 0.7, 0.12, M, 1.22, 0.02, z);
  });
  cyl(g, 0.06, 0.06, 0.12, '#ff8a2b', 0.1, 2.1, 0, { e: '#ff8a2b', ei: 1.5 }, 10);
  cyl(g, 0.04, 0.04, 0.7, M, -1.1, 0.9, 0.4, undefined, 8);
  chain(g, puffs(g, { n: 3, x: -1.1, z: 0.4, y0: 1.65, rise: 1.0, r: 0.1, color: '#9aa3a9', alpha: 0.35 }));
  return g;
}

function ladder() { // tangga bersandar ke rak, tanpa pengunci
  const g = new THREE.Group(), lean = new THREE.Group(), AL = '#c4d0d8';
  lean.rotation.x = -0.36;
  g.add(lean);
  [-0.28, 0.28].forEach((x) => box(lean, 0.06, 3.0, 0.05, AL, x, 0, 0, { m: 0.6, r: 0.3 }));
  for (let i = 0; i < 8; i++) box(lean, 0.56, 0.03, 0.09, AL, 0, 0.35 + i * 0.33, 0, { m: 0.6, r: 0.3 });
  return g;
}

function jerrycans() { // tiga jeriken sanitizer, bocor sedikit
  const g = new THREE.Group();
  ['#2f6fb5', '#f3efe0', '#ffc83d'].forEach((c, i) => {
    const x = -0.4 + i * 0.42, z = (i % 2) * 0.08;
    box(g, 0.36, 0.5, 0.24, c, x, 0, z, { r: 0.45 });
    box(g, 0.14, 0.06, 0.1, c, x + 0.06, 0.5, z, { r: 0.45 });
    cyl(g, 0.05, 0.05, 0.07, '#d7263d', x - 0.1, 0.5, z, undefined, 10);
  });
  const spill = put(g, new THREE.CylinderGeometry(1, 1, 0.02, 18), mat('#7fd3e8', { a: 0.55, r: 0.1 }), 0.3, 0.012, 0.45);
  spill.scale.set(0.55, 1, 0.3); spill.castShadow = false;
  chain(g, puffs(g, { n: 4, x: 0, z: 0.1, y0: 0.8, rise: 1.3, r: 0.13, color: '#b9e08a', alpha: 0.35 }));
  return g;
}

function flats() { // dus kosong: tumpukan lipatan dan dua dus berdiri
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) box(g, 0.95 - (i % 2) * 0.05, 0.04, 0.7, '#b98a52', (i % 3 - 1) * 0.03, i * 0.045, (i % 2) * 0.04 - 0.02, { r: 0.9 });
  carton(g, 0.6, 0.5, 0.5, 0.85, 0, 0.1, '#c79a62', 0.2);
  carton(g, 0.5, 0.4, 0.45, 0.8, 0.5, 0.1, '#a97d48', -0.1);
  box(g, 0.7, 0.9, 0.03, '#a97d48', -0.75, 0, -0.1, { r: 0.9 }).rotation.z = 0.22;
  return g;
}

function canShelf() { // rak kaleng empat tingkat
  const g = new THREE.Group();
  [[-0.95, -0.3], [0.95, -0.3], [-0.95, 0.3], [0.95, 0.3]].forEach(([x, z]) => box(g, 0.06, 2.2, 0.06, STEEL_D, x, 0, z, { m: 0.4 }));
  const cols = ['#d7263d', '#e9a21a', '#3ddc97', '#cfd8dd', '#2f6fb5'];
  [0.25, 0.8, 1.35, 1.9].forEach((y, t) => {
    box(g, 2.0, 0.04, 0.7, '#8ea2ad', 0, y, 0, { m: 0.4 });
    for (let i = 0; i < 7; i++) [-0.14, 0.14].forEach((z, r) => cyl(g, 0.1, 0.1, 0.2, cols[(i + t + r) % 5], -0.78 + i * 0.26, y + 0.04, z, { r: 0.4 }, 12));
  });
  return g;
}

function broom() { // sapu bersandar ke dinding kiri
  const g = new THREE.Group(), b = new THREE.Group();
  b.rotation.z = 0.22;
  g.add(b);
  cyl(b, 0.03, 0.03, 1.8, '#a07a4a', 0, 0.25, 0, undefined, 8);
  box(b, 0.55, 0.08, 0.12, '#d7263d', 0, 0.2, 0);
  box(b, 0.55, 0.22, 0.1, '#e9c46a', 0, 0, 0, { r: 0.95 });
  return g;
}

function trolley() { // troli platform kosong
  const g = new THREE.Group();
  box(g, 1.1, 0.06, 0.7, M, 0, 0.2, 0, { m: 0.4 });
  [[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]].forEach(([x, z]) => {
    cyl(g, 0.09, 0.09, 0.08, '#15191c', x, 0.1, z, undefined, 10);
    box(g, 0.06, 0.12, 0.06, DARK, x, 0.14, z);
  });
  [-0.3, 0.3].forEach((z) => box(g, 0.04, 0.9, 0.04, M, -0.5, 0.26, z, { m: 0.4 }));
  box(g, 0.04, 0.04, 0.64, M, -0.5, 1.16, 0, { m: 0.4 });
  return g;
}

// ---------- perabot tetap ----------

function props(root) {
  const g = new THREE.Group();
  root.add(g);
  // rak palet di dinding belakang (3 bay, 3 tingkat)
  const xs = [-6.0, -3.2, -0.4, 2.4], zf = -3.9, zb = -4.9;
  xs.forEach((x) => [zf, zb].forEach((z) => box(g, 0.1, 4.6, 0.1, '#2f6fb5', x, 0, z)));
  const cols = ['#b98a52', '#c79a62', '#a97d48'];
  for (let b = 0; b < 3; b++) {
    const xm = (xs[b] + xs[b + 1]) / 2;
    [1.5, 3.0, 4.5].forEach((y, lv) => {
      [zf, zb].forEach((z) => box(g, 2.8, 0.14, 0.08, '#e8791a', xm, y - 0.07, z));
    });
    [0, 1.5, 3.0].forEach((y, lv) => {
      [-0.7, 0.7].forEach((dx, i) => {
        if ((b + lv + i) % 4 === 3) return;
        const top = pallet(g, 1.2, 0.9, xm + dx, y, -4.4);
        if ((b + lv) % 2 === 0) {
          for (let k = 0; k < 2; k++) box(g, 0.56, 0.2, 0.8, '#efe6cf', xm + dx + (k ? 0.3 : -0.3), top + (lv % 2) * 0.2, -4.4, { r: 0.95 });
        } else {
          carton(g, 0.55, 0.45, 0.6, xm + dx - 0.3, top, -4.4, cols[(b + i) % 3], 0.05);
          carton(g, 0.55, 0.45, 0.6, xm + dx + 0.3, top, -4.4, cols[(b + lv) % 3], -0.05);
          if (lv < 2) carton(g, 0.5, 0.4, 0.55, xm + dx, top + 0.45, -4.4, cols[(i + lv) % 3], 0.02);
        }
      });
    });
  }
  // pintu rolling di dinding kiri
  for (let i = 0; i < 17; i++) box(g, 0.05, 0.2, 3.0, i % 2 ? '#8ea2ad' : '#98aab5', -6.97, i * 0.2, 3.1);
  box(g, 0.35, 0.4, 3.4, M, -6.82, 3.4, 3.1);
  [1.4, 4.8].forEach((z) => box(g, 0.12, 3.8, 0.15, '#ffc83d', -6.94, 0, z));
  // bollard pelindung
  [[-5.8, 1.2], [-5.8, 4.6]].forEach(([x, z]) => {
    cyl(g, 0.12, 0.12, 0.9, '#ffc83d', x, 0, z, undefined, 12);
    cyl(g, 0.125, 0.125, 0.12, DARK, x, 0.45, z, undefined, 12);
  });
  // palet berisi kardus di sisi kanan
  const t1 = pallet(g, 1.2, 1.0, 6.0, 0, 1.2);
  carton(g, 0.55, 0.45, 0.5, 5.75, t1, 1.2, '#b98a52', 0.1);
  carton(g, 0.55, 0.45, 0.5, 6.25, t1, 1.2, '#c79a62', -0.1);
  // garis jalur kuning
  box(g, 14, 0.01, 0.14, '#ffc83d', 0, 0.004, -2.9);
  box(g, 0.14, 0.01, 3.6, '#ffc83d', -5.0, 0.004, 3.0);
  // lampu gantung industri
  [[-3, -1], [3, -1]].forEach(([x, z]) => {
    cyl(g, 0.03, 0.03, 0.8, DARK, x, 4.5, z, undefined, 6);
    cyl(g, 0.5, 0.18, 0.3, '#8ea2ad', x, 4.3, z, { m: 0.4 }, 14);
    cyl(g, 0.3, 0.3, 0.04, '#fff6d6', x, 4.28, z, { e: '#fff6d6', ei: 1.5 }, 14);
  });
}

export default {
  ids: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'],
  room: { floor: 'concrete', wall: 'corrugated', wallH: 5.4 },
  light: [0, 3.4, -1.0, '#ffd9a0', 10],
  props,
  objects: {
    d1: { build: sacks, pos: [-4.2, 0, 1.8] },
    d2: { build: forklift, pos: [3.4, 0, 2.6], rotY: -0.5 },
    d3: { build: ladder, pos: [-1.0, 0, -2.6] },
    d4: { build: jerrycans, pos: [5.4, 0, -0.4] },
    d5: { build: flats, pos: [-5.6, 0, -1.9] },
    d6: { build: canShelf, pos: [5.7, 0, -4.5] },
    d7: { build: broom, pos: [-6.45, 0, 0.2] },
    d8: { build: trolley, pos: [-0.8, 0, 3.0], rotY: 0.3 },
  },
};
