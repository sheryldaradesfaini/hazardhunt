// Scene isometrik HazardHunt (Three.js). Dipasang oleh views/game.ejs.
// Kalau level belum punya model 3D atau WebGL tidak tersedia, file ini diam saja
// dan tampilan SVG lama tetap dipakai.
import { THREE, box, mat } from './scene3d-kit.js';
import penggorengan from './scene3d-penggorengan.js';
import dapurPanas from './scene3d-dapur-panas.js';
import pengemasan from './scene3d-pengemasan.js';
import gudang from './scene3d-gudang.js';

const LAYOUTS = [penggorengan, dapurPanas, pengemasan, gudang];
const cfg = window.__SCENE3D;
const SIGNAL = '#ffc83d', OK = '#3ddc97', BAD = '#ff4d5e';

function start() {
  if (!cfg) return;
  const layout = LAYOUTS.find((l) => cfg.ids.every((id) => l.objects[id]));
  const wrap = document.getElementById('scene3d');
  if (!layout || !wrap) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    if (!renderer.getContext()) throw new Error('no webgl');
  } catch (e) { return; }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Ilustrasi isometrik ' + (cfg.nama || 'area kerja'));
  wrap.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b1015');

  // ---------- ruangan ----------
  const lighten = (hex, k) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), k).getHexString();
  const tema = cfg.tema;
  const lantai = lighten(tema.lantai, 0.22), dinding = lighten(tema.dinding, 0.14);

  const rm = layout.room || {};
  const H = rm.wallH ?? 4.6;
  const wallKind = rm.wall || 'plain';

  const floorTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = lantai; x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    if (rm.floor === 'concrete') {
      for (let i = 0; i < 1500; i++) {
        x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)';
        x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
      }
      x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 252);
      t.repeat.set(14 / 3.5, 10 / 3.5);
    } else {
      x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128);
      x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 4;
      [0, 128].forEach((a) => [0, 128].forEach((b) => x.strokeRect(a + 2, b + 2, 124, 124)));
      t.repeat.set(7, 5);
    }
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  })();

  // tekstur dinding: tile (dapur), panel (pengemasan), corrugated (gudang)
  function wallMaterial(len) {
    if (wallKind === 'plain') return mat(dinding);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = dinding; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    if (wallKind === 'tile') {
      x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 125, 125);
      t.repeat.set(len, H);
    } else if (wallKind === 'corrugated') {
      for (let i = 0; i < 4; i++) {
        const g = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0);
        g.addColorStop(0, 'rgba(0,0,0,.32)'); g.addColorStop(0.5, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,.32)');
        x.fillStyle = g; x.fillRect(i * 32, 0, 32, 128);
      }
      t.repeat.set(len, 1);
    } else { // panel
      x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 3; x.beginPath(); x.moveTo(1.5, 0); x.lineTo(1.5, 128); x.moveTo(0, 64); x.lineTo(128, 64); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.25)';
      [[10, 10], [118, 10], [10, 118], [118, 118]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2.5, 0, 7); x.fill(); });
      t.repeat.set(len / 2, 1);
    }
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }
  function wall(w, h, d, x, y, z, m) {
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    me.position.set(x, y + h / 2, z);
    me.castShadow = me.receiveShadow = true;
    room.add(me);
  }

  const room = new THREE.Group();
  scene.add(room);
  box(room, 14.4, 0.35, 10.4, '#3a4954', 0, -0.35, 0);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.002; floor.receiveShadow = true;
  room.add(floor);
  wall(14.6, H, 0.4, -0.1, 0, -5.2, wallMaterial(14.6));   // dinding belakang
  wall(0.4, H, 10.2, -7.2, 0, 0.1, wallMaterial(10.2));    // dinding kiri
  if (wallKind === 'plain' || wallKind === 'tile') {
    box(room, 14.2, 1.5, 0.04, lighten(dinding, 0.12), 0, 0, -4.98);
    box(room, 0.04, 1.5, 10, lighten(dinding, 0.12), -6.98, 0, 0);
  }
  box(room, 14.6, 0.14, 0.46, tema.aksen, -0.1, H, -5.2);
  box(room, 0.46, 0.14, 10.2, tema.aksen, -7.2, H, 0.1);
  const propsTick = layout.props(room);

  scene.add(new THREE.HemisphereLight('#dfefff', '#2a3640', 1.1));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
  sun.position.set(-4, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const lt = layout.light || [-4.2, 2.6, -2.6, '#ffb25c', 10];
  const warm = new THREE.PointLight(lt[3], lt[4], 10);
  warm.position.set(lt[0], lt[1], lt[2]);
  scene.add(warm);

  // ---------- kamera isometrik ----------
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(20, 18, 20);
  camera.lookAt(0, 1.2, 0);
  camera.updateMatrixWorld(true);
  const corners = [];
  [-7.4, 7.4].forEach((x) => [-0.4, H + 0.7].forEach((y) => [-5.4, 5.2].forEach((z) => corners.push(new THREE.Vector3(x, y, z)))));
  const vb = new THREE.Box3();
  corners.forEach((c) => vb.expandByPoint(c.applyMatrix4(camera.matrixWorldInverse)));

  function resize() {
    const w = wrap.clientWidth || 900, h = wrap.clientHeight || 520, asp = w / h;
    renderer.setSize(w, h, false);
    let W = (vb.max.x - vb.min.x) * 1.06, H = (vb.max.y - vb.min.y) * 1.06;
    if (W / H < asp) W = H * asp; else H = W / asp;
    const cx = (vb.max.x + vb.min.x) / 2, cy = (vb.max.y + vb.min.y) / 2;
    camera.left = cx - W / 2; camera.right = cx + W / 2; camera.top = cy + H / 2; camera.bottom = cy - H / 2;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap);

  // ---------- objek ----------
  const dashMat = new THREE.MeshBasicMaterial({ color: SIGNAL, depthTest: false, transparent: true });
  const ring = (r, tube, color, opacity = 1) => new THREE.Mesh(
    new THREE.TorusGeometry(r, tube, 8, 64),
    new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity })
  );
  const dashRing = (r) => {
    const g = new THREE.Group(), n = 18;
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * Math.PI * 2;
      const s = new THREE.Mesh(new THREE.BoxGeometry(((2 * Math.PI * r) / n) * 0.9, 0.07, 0.02), dashMat);
      s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      s.rotation.z = a + Math.PI / 2;
      g.add(s);
    }
    return g;
  };
  const checkTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.font = '96px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('\u2705', 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const items = [], proxies = [], byId = {};
  const proxyMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

  cfg.ids.forEach((id) => {
    const def = layout.objects[id];
    const wrapper = new THREE.Group();
    const model = def.build();
    if (def.rotY) model.rotation.y = def.rotY;
    wrapper.add(model);
    scene.add(wrapper);
    wrapper.updateMatrixWorld(true);

    // area klik: kotak pembatas model, dilebarkan sedikit supaya mudah dibidik
    const bb = new THREE.Box3().setFromObject(model);
    const size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(size.x + 0.4, size.y + 0.25, size.z + 0.4), proxyMat);
    proxy.position.copy(ctr);
    proxy.userData.id = id;
    wrapper.add(proxy);
    proxies.push(proxy);

    wrapper.position.set(...def.pos);
    wrapper.updateMatrixWorld(true);

    // penanda berbentuk cincin yang selalu menghadap kamera
    const r = Math.max(0.75, size.length() * 0.42);
    const marker = new THREE.Group();
    marker.position.copy(ctr).add(wrapper.position);
    marker.quaternion.copy(camera.quaternion);
    const dash = dashRing(r), solid = ring(r, 0.05, OK), hint = ring(r + 0.1, 0.08, BAD), hov = ring(r, 0.035, SIGNAL, 0.8);
    const check = new THREE.Sprite(new THREE.SpriteMaterial({ map: checkTex, depthTest: false, transparent: true }));
    check.scale.set(0.8, 0.8, 1); check.position.set(r * 0.72, r * 0.72, 0);
    [dash, solid, hint, hov, check].forEach((o) => { o.visible = false; marker.add(o); });
    marker.traverse((o) => { o.renderOrder = 10; });
    scene.add(marker);

    const it = { id, model, dash, solid, hint, hov, check, hintUntil: 0, scale: 1 };
    items.push(it); byId[id] = it;
  });

  // ---------- interaksi ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function pick(ev) {
    const b = canvas.getBoundingClientRect();
    mouse.set(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const h = ray.intersectObjects(proxies, false)[0];
    return h ? h.object.userData.id : null;
  }
  let hover = null, down = null;
  canvas.addEventListener('pointermove', (ev) => { hover = pick(ev); canvas.style.cursor = hover ? 'pointer' : 'default'; });
  canvas.addEventListener('pointerleave', () => { hover = null; canvas.style.cursor = 'default'; });
  canvas.addEventListener('pointerdown', (ev) => { down = { x: ev.clientX, y: ev.clientY }; });
  canvas.addEventListener('pointerup', (ev) => {
    if (!down) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 8;
    down = null;
    const id = pick(ev);
    if (id && !moved && typeof window.klik === 'function') window.klik(id);
  });

  // ---------- animasi ----------
  let t = 0, last = performance.now();
  renderer.setAnimationLoop(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) t += dt;
    if (typeof propsTick === 'function') propsTick(t);
    items.forEach((it) => {
      if (it.model.userData.tick) it.model.userData.tick(t);
      const target = hover === it.id ? 1.07 : 1;
      it.scale += (target - it.scale) * Math.min(1, dt * 14);
      it.model.scale.setScalar(it.scale);
      it.hov.visible = hover === it.id;
      if (it.dash.visible && !reduce) it.dash.rotation.z -= dt * 0.7;
      if (it.hint.visible) {
        if (now > it.hintUntil) it.hint.visible = false;
        else it.hint.material.opacity = reduce ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(now / 350));
      }
    });
    renderer.render(scene, camera);
  });

  window.Scene3D = {
    mark(S) {
      items.forEach((it) => {
        const done = !!S.selesai[it.id];
        it.dash.visible = S.ditemukan.includes(it.id) && !done;
        it.solid.visible = done;
        it.check.visible = done;
      });
    },
    hint(id, ms) {
      const it = byId[id];
      if (!it) return;
      it.hint.visible = true;
      it.hintUntil = performance.now() + (ms || 3500);
    },
  };

  document.getElementById('scene').style.display = 'none';
  wrap.hidden = false;
  resize();
  if (typeof window.tandai === 'function') window.tandai();
}

start();
