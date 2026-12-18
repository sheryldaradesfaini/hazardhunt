// Level 2: Dapur Panas. Kunci objek (b1..b8) sama dengan id di utils/levels.js.
import { THREE, mat, put, box, cyl, cylZ, cylX, ball, puffs, chain } from './scene3d-kit.js';

const STEEL = '#aebdc6', STEEL_D = '#6c808c', DARK = '#26323b';
const BURNERS = [-1.5, -0.5, 0.5, 1.5];

// ---------- objek yang bisa diklik ----------

function lpg() { // tabung LPG 12 kg, selang tanpa pengaman
  const g = new THREE.Group(), B = '#4aa3d8', BD = '#2c6e96';
  cyl(g, 0.33, 0.33, 0.1, BD);
  cyl(g, 0.3, 0.3, 0.9, B, 0, 0.1, 0, { m: 0.3, r: 0.45 });
  cyl(g, 0.305, 0.305, 0.22, '#f3efe0', 0, 0.45, 0, { r: 0.7 });
  const dome = put(g, new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(B, { m: 0.3, r: 0.45 }), 0, 1.0, 0);
  dome.scale.y = 0.7;
  cyl(g, 0.15, 0.15, 0.1, BD, 0, 1.17, 0);
  cyl(g, 0.05, 0.05, 0.14, '#d9a21a', 0, 1.27, 0, undefined, 10);
  box(g, 0.22, 0.04, 0.05, '#d7263d', 0, 1.4, 0);
  cylX(g, 0.03, 0.14, '#d9a21a', 0.1, 1.3, 0, undefined, 8);
  const curve = new THREE.CatmullRomCurve3([[0.16, 1.3, 0], [0.4, 1.36, 0.12], [0.58, 0.95, 0.16], [0.72, 0.5, 0.06], [0.82, 0.42, 0]].map((p) => new THREE.Vector3(...p)));
  put(g, new THREE.TubeGeometry(curve, 24, 0.028, 6), mat('#d7263d', { r: 0.6 }));
  return g;
}

function exhaust() { // kipas besar di dinding belakang, +z keluar dari dinding
  const outer = new THREE.Group(), g = new THREE.Group();
  g.scale.setScalar(1.2);
  outer.add(g);
  box(g, 2.0, 2.0, 0.35, STEEL_D, 0, -1, 0.175, { m: 0.4, r: 0.5 });
  cylZ(g, 0.82, 0.1, '#10171d', 0, 0, 0.4);
  put(g, new THREE.TorusGeometry(0.82, 0.05, 6, 28), mat('#8ea2ad', { m: 0.5 }), 0, 0, 0.46).castShadow = false;
  box(g, 1.64, 0.04, 0.04, '#8ea2ad', 0, -0.02, 0.5, { m: 0.5 });
  box(g, 0.04, 1.64, 0.04, '#8ea2ad', -0.02, -0.82, 0.5, { m: 0.5 });
  const blades = new THREE.Group();
  blades.position.set(0, 0, 0.45);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    box(arm, 0.28, 0.66, 0.03, '#cfd8dd', 0, 0.1, 0, { r: 0.5 }).rotation.y = 0.35;
    blades.add(arm);
  }
  cylZ(blades, 0.13, 0.08, '#ff5b5b', 0, 0, 0.03, { r: 0.5 }, 12);
  g.add(blades);
  outer.userData.tick = (t) => { blades.rotation.z = -t * 11; };
  return outer;
}

function cloud() { // gumpalan asap pembakaran
  const g = new THREE.Group();
  const spec = [[0, 0, 0, 0.55], [0.6, 0.1, 0.2, 0.42], [-0.6, 0.05, -0.1, 0.45], [0.25, 0.45, -0.2, 0.4], [-0.25, 0.4, 0.25, 0.38], [0.9, 0.3, -0.3, 0.3], [-0.95, 0.25, 0.2, 0.3]];
  const parts = spec.map(([x, y, z, r]) => {
    const s = ball(g, r, '#c3cad0', x, y, z, { a: 0.6, r: 1 });
    s.castShadow = false;
    return [s, x, y];
  });
  g.userData.tick = (t) => parts.forEach(([s, x, y], i) => {
    s.position.y = y + Math.sin(t * 1.3 + i) * 0.07;
    s.position.x = x + Math.sin(t * 0.8 + i * 2) * 0.06;
  });
  return g;
}

function cable() { // kabel blender terkelupas di lantai basah
  const g = new THREE.Group();
  const pts = [[-1.4, 0.05, -0.6], [-0.7, 0.05, -0.2], [-0.1, 0.05, 0.35], [0.5, 0.05, 0.2], [1.0, 0.05, -0.3], [1.5, 0.05, -0.1]].map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(pts);
  put(g, new THREE.TubeGeometry(curve, 48, 0.05, 6), mat('#15191c', { r: 0.6 }));
  const pp = curve.getPoints(48);
  put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp.slice(18, 25)), 12, 0.055, 6), mat('#d98b3a', { m: 0.7, r: 0.3, e: '#8a4a10', ei: 0.6 }));
  box(g, 0.2, 0.12, 0.14, '#e8e8e8', 1.62, 0, -0.1);
  const wet = put(g, new THREE.CylinderGeometry(1, 1, 0.02, 20), mat('#5aa9e6', { a: 0.5, r: 0.1, m: 0.2 }), 0, 0.012, 0.1);
  wet.scale.set(1.5, 1, 0.9); wet.castShadow = false;
  const spark = ball(g, 0.07, '#fff3a0', pp[21].x, 0.14, pp[21].z, { e: '#ffd23d', ei: 2 });
  spark.castShadow = false;
  g.userData.tick = (t) => { spark.visible = Math.sin(t * 13) > 0.1 && Math.sin(t * 2.3) > -0.3; };
  return g;
}

function stockpot() { // titik asal = permukaan kompor
  const g = new THREE.Group();
  cyl(g, 0.5, 0.5, 0.75, '#c4d0d8', 0, 0, 0, { m: 0.6, r: 0.3 });
  cyl(g, 0.53, 0.53, 0.05, '#aebdc6', 0, 0.7, 0, { m: 0.6 });
  cyl(g, 0.5, 0.5, 0.04, '#aebdc6', 0, 0.75, 0, { m: 0.6 });
  ball(g, 0.07, DARK, 0, 0.84, 0);
  [-1, 1].forEach((s) => box(g, 0.22, 0.05, 0.09, DARK, s * 0.6, 0.55, 0));
  chain(g, puffs(g, { n: 3, x: 0.3, z: 0, y0: 0.9, rise: 0.9, r: 0.1, alpha: 0.3 }));
  return g;
}

function board() { // titik asal = permukaan meja
  const g = new THREE.Group();
  box(g, 1.1, 0.07, 0.65, '#d9c9a0', 0, 0, 0, { r: 0.9 });
  box(g, 0.5, 0.02, 0.09, '#dfe6ea', 0.1, 0.07, 0.05, { m: 0.6, r: 0.3 }).rotation.y = 0.3;
  box(g, 0.22, 0.04, 0.08, DARK, -0.28, 0.07, 0.1).rotation.y = 0.3;
  [[-0.3, -0.12], [-0.15, -0.16], [0, -0.14]].forEach(([x, z]) => ball(g, 0.06, '#7cc576', x, 0.1, z));
  return g;
}

function onions() { // titik asal = permukaan meja
  const g = new THREE.Group();
  cyl(g, 0.4, 0.34, 0.28, '#8a6a3b', 0, 0, 0, { r: 0.9 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, r = i < 6 ? 0.2 : 0.05;
    ball(g, 0.13, '#9b4d96', Math.cos(a) * r, 0.3 + (i >= 6 ? 0.13 : 0), Math.sin(a) * r, { r: 0.6 }).scale.y = 0.85;
  }
  return g;
}

function apar() { // APAR terpasang baik; +x menjauhi dinding kiri
  const g = new THREE.Group();
  box(g, 0.04, 0.6, 0.6, '#d7263d', 0.0, 0.85, 0, { r: 0.6 });   // papan tanda
  box(g, 0.05, 0.28, 0.08, '#f3efe0', 0.01, 1.0, 0);
  box(g, 0.05, 0.08, 0.28, '#f3efe0', 0.01, 1.1, 0);
  box(g, 0.1, 0.06, 0.34, STEEL_D, 0.07, 0.35, 0);              // braket
  cyl(g, 0.16, 0.16, 0.6, '#d7263d', 0.22, 0.0, 0, { r: 0.4 });
  put(g, new THREE.SphereGeometry(0.16, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d7263d', { r: 0.4 }), 0.22, 0.6, 0).scale.y = 0.6;
  cyl(g, 0.05, 0.05, 0.1, DARK, 0.22, 0.68, 0, undefined, 8);
  box(g, 0.14, 0.04, 0.05, DARK, 0.25, 0.8, 0);
  ball(g, 0.04, '#3ddc97', 0.38, 0.45, 0.0, { e: '#3ddc97', ei: 1 });
  const hose = new THREE.CatmullRomCurve3([[0.22, 0.75, 0.0], [0.4, 0.7, 0.1], [0.4, 0.4, 0.14], [0.3, 0.2, 0.12]].map((p) => new THREE.Vector3(...p)));
  put(g, new THREE.TubeGeometry(hose, 16, 0.02, 6), mat(DARK));
  return g;
}

// ---------- perabot tetap ----------

function props(root) {
  const g = new THREE.Group();
  root.add(g);
  // kompor
  box(g, 4.2, 0.05, 1.5, DARK, 0, 0, -4.2);
  box(g, 4.2, 1.0, 1.5, STEEL, 0, 0.05, -4.2, { m: 0.5, r: 0.45 });
  box(g, 4.2, 0.03, 1.5, '#3b4a55', 0, 1.05, -4.2, { m: 0.4 });
  box(g, 4.2, 0.45, 0.1, STEEL, 0, 1.08, -4.92, { m: 0.5 });
  [-1.05, 1.05].forEach((x) => {
    box(g, 1.9, 0.55, 0.04, '#52646f', x, 0.2, -3.44);
    box(g, 1.5, 0.04, 0.05, '#cfd8dd', x, 0.68, -3.41);
  });
  const flames = [];
  BURNERS.forEach((x) => {
    cyl(g, 0.3, 0.3, 0.04, '#1a2127', x, 1.08, -4.0);
    cyl(g, 0.18, 0.18, 0.05, '#0e1317', x, 1.12, -4.0);
    const f = put(g, new THREE.ConeGeometry(0.1, 0.2, 8), mat('#4aa3ff', { e: '#2b7fff', ei: 1.6 }), x, 1.27, -4.0);
    f.castShadow = false;
    flames.push(f);
    cylZ(g, 0.06, 0.1, '#10171d', x, 0.9, -3.42, undefined, 10);
  });
  box(g, 3.4, 0.03, 1.0, '#1a1f24', 0, 0, -2.8);                // keset
  // kap dan cerobong
  box(g, 4.6, 0.5, 2.0, STEEL, 0, 3.3, -4.0, { m: 0.4 });
  box(g, 4.6, 0.08, 2.0, DARK, 0, 3.25, -4.0);
  box(g, 1.0, 1.2, 0.9, STEEL_D, 0, 3.8, -4.45, { m: 0.4 });
  // meja persiapan
  box(g, 3.0, 0.9, 1.2, STEEL_D, 4.8, 0, -4.3, { m: 0.4, r: 0.5 });
  box(g, 3.1, 0.1, 1.3, '#cfd8dd', 4.8, 0.9, -4.3, { m: 0.5, r: 0.35 });
  // jendela di dinding kiri
  box(g, 0.12, 1.7, 2.5, '#cfd8dd', -6.96, 1.3, -1.4);
  box(g, 0.04, 1.5, 2.3, '#9fd3ff', -6.93, 1.4, -1.4, { e: '#5aa9e6', ei: 0.9, r: 0.2 });
  box(g, 0.06, 1.5, 0.06, '#cfd8dd', -6.9, 1.4, -1.4);
  box(g, 0.06, 0.06, 2.3, '#cfd8dd', -6.9, 2.15, -1.4);
  // jam
  cylZ(g, 0.5, 0.1, DARK, -4.4, 3.5, -4.95);
  cylZ(g, 0.42, 0.06, '#f3efe0', -4.4, 3.5, -4.9, { r: 0.5 });
  box(g, 0.04, 0.3, 0.02, DARK, -4.4, 3.5, -4.86);
  box(g, 0.22, 0.04, 0.02, DARK, -4.3, 3.5, -4.86);
  // saluran pembuangan lantai
  box(g, 0.9, 0.02, 0.3, '#10171d', 3.0, 0.004, 0.5);
  return (t) => flames.forEach((f, i) => { f.scale.y = 0.85 + 0.3 * Math.abs(Math.sin(t * 16 + i * 2)); });
}

export default {
  ids: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'],
  room: { floor: 'tile', wall: 'tile' },
  light: [0, 2.6, -2.4, '#ff7a3d', 14],
  props,
  objects: {
    b1: { build: lpg, pos: [-2.9, 0, -4.0] },
    b2: { build: exhaust, pos: [5.2, 3.3, -4.97] },
    b3: { build: cloud, pos: [0.8, 2.3, -3.2] },
    b4: { build: cable, pos: [2.6, 0, 1.8] },
    b5: { build: stockpot, pos: [-1.5, 1.08, -4.0] },
    b6: { build: board, pos: [4.1, 1.0, -4.3] },
    b7: { build: onions, pos: [5.6, 1.0, -4.3] },
    b8: { build: apar, pos: [-7.0, 0.0, 1.6] },
  },
};
