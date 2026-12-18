// Level 3: Area Pengemasan. Kunci objek (c1..c8) sama dengan id di utils/levels.js.
import { THREE, mat, put, box, cyl, cylZ, cylX, ball, puffs, chain } from './scene3d-kit.js';
import { carton, pallet } from './scene3d-shared.js';

const STEEL = '#aebdc6', STEEL_D = '#6c808c', DARK = '#26323b', AKSEN = '#35d6c0';

// ---------- objek yang bisa diklik ----------

function crate() { // crate plastik berisi kemasan makanan, di lantai
  const g = new THREE.Group(), C = '#2f6fb5', CD = '#1c3f6b';
  box(g, 0.9, 0.05, 0.6, C, 0, 0, 0, { r: 0.6 });
  [-0.28, 0.28].forEach((z) => {
    box(g, 0.9, 0.45, 0.04, C, 0, 0, z, { r: 0.6 });
    box(g, 0.3, 0.08, 0.05, CD, 0, 0.32, z + (z > 0 ? 0.01 : -0.01));
  });
  [-0.43, 0.43].forEach((x) => box(g, 0.04, 0.45, 0.6, C, x, 0, 0, { r: 0.6 }));
  for (let i = 0; i < 6; i++) {
    const x = -0.26 + (i % 3) * 0.26, z = i < 3 ? -0.13 : 0.13;
    box(g, 0.22, 0.2, 0.2, '#f3efe0', x, 0.05, z, { r: 0.8 });
    box(g, 0.22, 0.2, 0.2, '#e9c46a', x, 0.25, z, { r: 0.8 });
  }
  return g;
}

function sealer() { // sealer pneumatik, kepala bergerak naik turun
  const g = new THREE.Group();
  [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]].forEach(([x, z]) => box(g, 0.1, 0.25, 0.1, DARK, x, 0, z));
  box(g, 1.5, 0.8, 1.1, '#cfd8dd', 0, 0.25, 0, { m: 0.3, r: 0.5 });
  box(g, 1.5, 0.05, 1.1, '#8ea2ad', 0, 1.05, 0, { m: 0.5 });
  box(g, 1.1, 0.12, 0.6, '#1b1b1b', -1.3, 0.8, 0);
  [-0.33, 0.33].forEach((z) => box(g, 1.1, 0.06, 0.04, STEEL, -1.3, 0.92, z));
  [-0.7, 0.7].forEach((x) => cyl(g, 0.06, 0.06, 1.0, '#9fb1ba', x, 1.1, -0.45, { m: 0.6 }, 10));
  box(g, 1.6, 0.1, 0.2, '#9fb1ba', 0, 2.05, -0.45, { m: 0.5 });
  const head = new THREE.Group();
  g.add(head);
  box(head, 1.2, 0.3, 0.9, AKSEN, 0, 0, 0, { r: 0.5 });
  [-0.45, 0.45].forEach((x) => cyl(head, 0.05, 0.05, 0.5, '#c4d0d8', x, 0.3, 0, { m: 0.6 }, 10));
  box(head, 1.1, 0.04, 0.1, '#ff4d5e', 0, -0.04, 0.3);
  cylX(g, 0.2, 0.6, '#d7263d', 1.1, 0.6, 0, { m: 0.3 }, 16);
  cylZ(g, 0.07, 0.04, '#f3efe0', 1.1, 0.85, 0.24, undefined, 12);
  box(g, 0.7, 0.3, 0.06, DARK, 0.2, 0.5, 0.58);
  const led1 = ball(g, 0.03, '#3ddc97', 0.0, 0.62, 0.62, { e: '#3ddc97', ei: 2 });
  const led2 = ball(g, 0.03, '#ff4d5e', 0.1, 0.62, 0.62, { e: '#ff4d5e', ei: 2 });
  g.userData.tick = (t) => {
    head.position.y = 1.45 - 0.22 * Math.max(0, Math.sin(t * 3));
    led2.visible = Math.sin(t * 6) > 0;
    led1.visible = true;
  };
  return g;
}

function chemicals() { // titik asal = permukaan rak
  const g = new THREE.Group();
  box(g, 0.45, 0.55, 0.3, '#f3efe0', -0.5, 0, 0, { r: 0.5 });
  box(g, 0.14, 0.1, 0.1, '#f3efe0', -0.4, 0.55, 0);
  cyl(g, 0.06, 0.06, 0.08, '#d7263d', -0.63, 0.55, 0, undefined, 10);
  [[0.1, '#2f6fb5'], [0.45, '#ff8a2b']].forEach(([x, c]) => {
    cyl(g, 0.11, 0.11, 0.5, c, x, 0, 0, { r: 0.35 }, 14);
    cyl(g, 0.05, 0.05, 0.12, DARK, x, 0.5, 0, undefined, 10);
    box(g, 0.14, 0.07, 0.07, DARK, x + 0.05, 0.56, 0);
    box(g, 0.03, 0.1, 0.04, DARK, x + 0.1, 0.46, 0);
  });
  chain(g, puffs(g, { n: 4, x: 0.15, z: 0, y0: 0.8, rise: 1.0, r: 0.12, color: '#b9e08a', alpha: 0.35 }));
  return g;
}

function rack() { // rak 2,5 m tidak dibaut, sedikit miring
  const g = new THREE.Group();
  [[-1.05, -0.35], [1.05, -0.35], [-1.05, 0.35], [1.05, 0.35]].forEach(([x, z]) => box(g, 0.07, 2.5, 0.07, '#2f6fb5', x, 0, z));
  const cols = ['#b98a52', '#c79a62', '#a97d48'];
  [0.25, 1.05, 1.85].forEach((y, i) => {
    box(g, 2.2, 0.05, 0.8, '#e8791a', 0, y, 0);
    [-0.7, 0, 0.7].forEach((x, j) => carton(g, 0.5 + 0.1 * ((i + j) % 2), 0.4 + 0.1 * ((i * 2 + j) % 3), 0.55, x, y + 0.05, 0, cols[(i + j) % 3], (((i + j) % 3) - 1) * 0.06));
  });
  box(g, 2.2, 0.05, 0.8, '#e8791a', 0, 2.5, 0);
  g.rotation.z = -0.05;
  g.rotation.x = 0.03;
  return g;
}

function labeler() { // titik asal = permukaan bangku
  const g = new THREE.Group();
  box(g, 0.9, 0.35, 0.5, '#d6dee3', 0, 0, 0, { m: 0.3 });
  box(g, 0.9, 0.04, 0.5, AKSEN, 0, 0.35, 0);
  box(g, 0.05, 0.4, 0.08, STEEL, -0.22, 0.39, -0.15);
  cylZ(g, 0.22, 0.1, '#f3efe0', -0.22, 0.75, 0, { r: 0.6 });
  cylZ(g, 0.08, 0.12, DARK, -0.22, 0.75, 0);
  cylX(g, 0.06, 0.4, DARK, 0.15, 0.45, 0);
  box(g, 0.5, 0.01, 0.12, '#f3efe0', 0.3, 0.39, 0);
  ball(g, 0.03, '#3ddc97', 0.38, 0.38, 0.26, { e: '#3ddc97', ei: 2 });
  return g;
}

function packTable() { // meja kemas tengah ruangan
  const g = new THREE.Group();
  [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => box(g, 0.08, 0.9, 0.08, STEEL_D, x, 0, z, { m: 0.4 }));
  box(g, 2.2, 0.04, 0.9, STEEL_D, 0, 0.25, 0, { m: 0.4 });
  box(g, 2.4, 0.08, 1.1, '#cfd8dd', 0, 0.9, 0, { m: 0.4, r: 0.4 });
  carton(g, 0.5, 0.3, 0.4, -0.6, 0.98, 0.1, '#b98a52', 0.2);
  carton(g, 0.4, 0.22, 0.35, -0.05, 0.98, -0.15, '#c79a62', -0.3);
  box(g, 0.22, 0.12, 0.1, DARK, 0.5, 0.98, 0.3);
  cylX(g, 0.14, 0.45, '#cfe8f2', 0.8, 1.12, -0.2, { a: 0.6 }, 14);
  return g;
}

function gloves() { // dua sarung tangan di papan gantung; +x menjauhi dinding kiri
  const g = new THREE.Group();
  box(g, 0.04, 0.7, 0.6, DARK, 0, 0, 0);
  [-0.15, 0.15].forEach((z) => {
    cylX(g, 0.02, 0.12, '#9fb1ba', 0.08, 0.55, z, undefined, 8);
    box(g, 0.06, 0.08, 0.15, '#d6dee3', 0.13, 0.43, z);
    box(g, 0.05, 0.22, 0.17, '#4aa3d8', 0.13, 0.21, z, { r: 0.7 });
    for (let k = 0; k < 4; k++) box(g, 0.05, 0.14, 0.035, '#4aa3d8', 0.13, 0.08, z - 0.06 + k * 0.04, { r: 0.7 });
    box(g, 0.05, 0.1, 0.04, '#4aa3d8', 0.13, 0.2, z + 0.11, { r: 0.7 }).rotation.x = -0.5;
  });
  return g;
}

function tissue() { // dispenser gulungan tisu di dinding kiri
  const g = new THREE.Group();
  box(g, 0.3, 0.4, 0.36, '#cfd8dd', 0.15, 0, 0, { r: 0.5 });
  cylZ(g, 0.16, 0.3, '#f3efe0', 0.3, 0.2, 0, { r: 0.8 }, 16);
  box(g, 0.012, 0.22, 0.26, '#ffffff', 0.46, -0.02, 0);
  return g;
}

// ---------- perabot tetap ----------

function props(root) {
  const g = new THREE.Group();
  root.add(g);
  // bangku kerja di dinding belakang
  box(g, 3.2, 0.9, 1.2, STEEL_D, -4.0, 0, -4.2, { m: 0.4, r: 0.5 });
  box(g, 3.3, 0.1, 1.3, '#cfd8dd', -4.0, 0.9, -4.2, { m: 0.5, r: 0.35 });
  // rak kecil tempat cairan pembersih
  box(g, 1.8, 0.9, 0.9, STEEL_D, 0.0, 0, -4.3, { m: 0.4, r: 0.5 });
  box(g, 1.9, 0.1, 1.0, '#cfd8dd', 0.0, 0.9, -4.3, { m: 0.5 });
  // papan tulis dan jam
  box(g, 2.2, 1.3, 0.05, '#f3efe0', -4.0, 2.3, -4.97, { r: 0.5 });
  box(g, 2.3, 0.06, 0.07, STEEL_D, -4.0, 2.27, -4.95);
  [['#ffc83d', -4.8, 3.2], ['#35d6c0', -4.3, 3.15], ['#ff8a2b', -3.7, 3.2], ['#8f6bd6', -3.2, 3.1]].forEach(([c, x, y]) => box(g, 0.3, 0.3, 0.02, c, x, y - 0.5, -4.93));
  cylZ(g, 0.5, 0.1, DARK, 2.0, 3.6, -4.95);
  cylZ(g, 0.42, 0.06, '#f3efe0', 2.0, 3.6, -4.9, { r: 0.5 });
  box(g, 0.04, 0.3, 0.02, DARK, 2.0, 3.6, -4.86);
  box(g, 0.22, 0.04, 0.02, DARK, 2.1, 3.6, -4.86);
  // palet kardus di depan kanan
  const top = pallet(g, 1.2, 1.0, 4.6, 0, 2.2);
  carton(g, 0.55, 0.4, 0.45, 4.35, top, 2.0, '#b98a52', 0.1);
  carton(g, 0.55, 0.4, 0.45, 4.85, top, 2.0, '#c79a62', -0.1);
  carton(g, 0.5, 0.35, 0.45, 4.6, top + 0.4, 2.0, '#a97d48', 0.05);
  // garis jalur kuning-hitam
  for (let i = 0; i < 28; i++) box(g, 0.5, 0.01, 0.14, i % 2 ? DARK : '#ffc83d', -6.75 + i * 0.5, 0.004, -2.3);
  // garis batas zona sealer
  box(g, 0.14, 0.01, 2.6, '#ffc83d', 1.75, 0.004, -3.6);
}

export default {
  ids: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
  room: { floor: 'concrete', wall: 'panel' },
  light: [0, 3.0, -1.0, '#bfeee8', 9],
  props,
  objects: {
    c1: { build: crate, pos: [-3.2, 0, 1.6], rotY: 0.3 },
    c2: { build: sealer, pos: [3.2, 0, -3.8] },
    c3: { build: chemicals, pos: [0.0, 1.0, -4.3] },
    c4: { build: rack, pos: [5.7, 0, -3.7] },
    c5: { build: labeler, pos: [-4.4, 1.0, -4.2] },
    c6: { build: packTable, pos: [-0.8, 0, 0.4] },
    c7: { build: gloves, pos: [-6.95, 1.5, -1.6] },
    c8: { build: tissue, pos: [-7.0, 1.3, 2.2] },
  },
};
