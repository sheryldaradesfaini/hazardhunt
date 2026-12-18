// Model kecil yang dipakai bersama oleh beberapa level.
import { THREE, box } from './scene3d-kit.js';

// Kardus dengan lakban di atas. (x, y, z) = titik dasar bagian tengah.
export function carton(g, w, h, d, x, y, z, color = '#b98a52', ry = 0) {
  const m = new THREE.Group();
  box(m, w, h, d, color, 0, 0, 0, { r: 0.9 });
  box(m, w * 0.18, 0.012, d + 0.004, '#e3d3a5', 0, h, 0, { r: 0.7 });
  m.position.set(x, y, z);
  m.rotation.y = ry;
  g.add(m);
  return m;
}

// Palet kayu. Mengembalikan tinggi permukaan atasnya (y + 0.135).
export function pallet(g, w, d, x = 0, y = 0, z = 0) {
  const m = new THREE.Group();
  [-1, 0, 1].forEach((i) => box(m, w, 0.1, 0.12, '#a47b45', 0, 0, i * (d / 2 - 0.06), { r: 0.95 }));
  const n = Math.max(3, Math.round(w / 0.22));
  for (let i = 0; i < n; i++) {
    box(m, (w / n) * 0.82, 0.035, d, '#b88a4e', -w / 2 + (w / n) * (i + 0.5), 0.1, 0, { r: 0.95 });
  }
  m.position.set(x, y, z);
  g.add(m);
  return y + 0.135;
}
