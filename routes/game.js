const router = require('express').Router();
const { Stasiun, Bahaya, Inspeksi, Sesi } = require('../models');
const LEVELS = require('../utils/levels');
const { soal, toData, kunci, analisis, penjelasan } = require('../utils/gameutil');
const { evaluasi } = require('../utils/hitung');
const { HierarchyOfControls: HOC } = require('../classes');
const { mintaRekomendasi } = require('../utils/ai');

const MAKS_PER_BAHAYA = 450;
const sisaWaktu = (s, lv) => Math.max(0, Math.round(lv.waktu - (Date.now() - new Date(s.mulai).getTime()) / 1000));
const bahayaList = (lv) => lv.hotspot.filter((h) => h.hazard);

function state(s, lv) {
  const k = JSON.parse(s.state);
  return { nyawa: s.nyawa, skor: s.skor, anggaran: s.anggaran, waktuSisa: sisaWaktu(s, lv), ditemukan: k.ditemukan, terjawab: k.terjawab, selesai: k.selesai, total: bahayaList(lv).length };
}

async function simpan(s, k) { s.state = JSON.stringify(k); await s.save(); }

async function akhiri(s, lv, status) {
  if (s.status !== 'main') return;
  if (status === 'selesai') s.skor += s.nyawa * 100 + s.anggaran * 2 + sisaWaktu(s, lv) * 2;
  const maks = bahayaList(lv).length * MAKS_PER_BAHAYA;
  s.bintang = status !== 'selesai' ? 0 : s.nyawa === 3 && s.skor >= maks * 0.9 ? 3 : s.skor >= maks * 0.6 ? 2 : 1;
  s.status = status;
  await s.save();
}

// Memuat sesi, level, dan memastikan sesi masih berjalan
async function muat(req, res, next) {
  const s = await Sesi.findByPk(req.params.id, { include: [Stasiun] });
  if (!s) return res.redirect('/');
  const lv = LEVELS.find((l) => l.kode === s.Stasiun.kode);
  if (!lv) return res.redirect('/');
  if (s.status === 'main' && sisaWaktu(s, lv) <= 0) await akhiri(s, lv, 'habis');
  // Aksi permainan ditolak setelah sesi berakhir, kecuali permintaan analisis AI di halaman hasil
  if (s.status !== 'main' && req.method === 'POST' && !req.path.endsWith('/ai')) return res.json({ redirect: `/hasil/${s.id}` });
  req.sesi = s; req.lv = lv;
  next();
}

router.post('/main/:kode', async (req, res) => {
  const lv = LEVELS.find((l) => l.kode === req.params.kode);
  const st = await Stasiun.findOne({ where: { kode: req.params.kode } });
  const pemain = (req.body.pemain || '').trim().slice(0, 20) || 'Anonim';
  if (!lv || !st) return res.redirect('/');
  const s = await Sesi.create({ pemain, stasiunId: st.id, anggaran: lv.anggaran, mulai: new Date() });
  res.redirect(`/sesi/${s.id}`);
});

router.get('/sesi/:id', muat, (req, res) => {
  const { sesi: s, lv } = req;
  if (s.status !== 'main') return res.redirect(`/hasil/${s.id}`);
  const hot = lv.hotspot.map(({ id, emoji, x, y, s: ukuran, nama }) => ({ id, emoji, x, y, s: ukuran, nama }));
  res.render('game', { layout: 'layout_game', s, lv, hot, state: state(s, lv), efek: HOC.LEVELS });
});

router.post('/sesi/:id/klik', muat, async (req, res) => {
  const { sesi: s, lv } = req;
  const h = lv.hotspot.find((x) => x.id === req.body.id);
  if (!h) return res.json({ error: 'Objek tidak dikenal' });
  const k = JSON.parse(s.state);
  if (!h.hazard) {
    s.nyawa -= 1;
    s.skor = Math.max(0, s.skor - 20);
    if (s.nyawa <= 0) await akhiri(s, lv, 'kalah'); else await s.save();
    return res.json({ ok: false, pesan: `${h.nama} aman. Nyawa berkurang satu.`, state: state(s, lv), redirect: s.status !== 'main' ? `/hasil/${s.id}` : null });
  }
  if (!k.ditemukan.includes(h.id)) {
    k.ditemukan.push(h.id);
    s.skor += 100 + Math.floor((sisaWaktu(s, lv) / lv.waktu) * 50);
    await simpan(s, k);
  }
  res.json({
    ok: true, id: h.id, nama: h.nama, bahaya: h.hazard.bahaya, kategori: h.hazard.kategori, ket: h.hazard.ket,
    soal: soal(h.hazard), sudahJawab: !!k.terjawab[h.id], sudahSelesai: !!k.selesai[h.id], state: state(s, lv),
    risk: k.terjawab[h.id] ? analisis(h.hazard, '').risk : null, penjelasan: k.terjawab[h.id] ? penjelasan(h.hazard) : null,
  });
});

router.post('/sesi/:id/jawab', muat, async (req, res) => {
  const { sesi: s, lv } = req;
  const h = lv.hotspot.find((x) => x.id === req.body.id);
  const k = JSON.parse(s.state);
  if (!h || !h.hazard || !k.ditemukan.includes(h.id) || k.terjawab[h.id]) return res.json({ error: 'Jawaban tidak dapat diproses' });
  const jawab = Number(String(req.body.jawaban).replace(',', '.'));
  if (isNaN(jawab)) return res.json({ error: 'Masukkan angka yang valid' });
  const kunciJ = kunci(h.hazard);
  const toleransi = h.hazard.tipe === 'risk' ? 0 : Math.max(Math.abs(kunciJ) * 0.03, 0.03);
  const benar = Math.abs(jawab - kunciJ) <= toleransi;
  k.percobaan[h.id] = (k.percobaan[h.id] || 0) + 1;
  const n = k.percobaan[h.id];
  let selesaiSoal = false;
  if (benar) { s.skor += n === 1 ? 150 : n === 2 ? 75 : 30; selesaiSoal = true; }
  else { s.skor = Math.max(0, s.skor - 25); if (n >= 3) selesaiSoal = true; }
  if (selesaiSoal) k.terjawab[h.id] = benar ? 'benar' : 'salah';
  await simpan(s, k);
  const r = analisis(h.hazard, '');
  res.json({
    benar, percobaan: n, selesaiSoal, kunci: selesaiSoal ? kunciJ : null,
    rumus: n >= 2 ? soal(h.hazard).rumus : null,
    penjelasan: selesaiSoal ? penjelasan(h.hazard) : null,
    risk: selesaiSoal ? r.risk : null, state: state(s, lv),
  });
});

router.post('/sesi/:id/kendali', muat, async (req, res) => {
  const { sesi: s, lv } = req;
  const h = lv.hotspot.find((x) => x.id === req.body.id);
  const k = JSON.parse(s.state);
  if (!h || !h.hazard || !k.terjawab[h.id] || k.selesai[h.id]) return res.json({ error: 'Pengendalian tidak dapat diproses' });
  const pilih = [].concat(req.body.kontrol || []).filter((x) => HOC.LEVELS[x]);
  const biaya = pilih.reduce((t, x) => t + HOC.LEVELS[x].biaya, 0);
  if (biaya > s.anggaran) return res.json({ error: 'Anggaran tidak cukup' });
  const data = { ...toData(h.hazard, pilih.join(',')), stasiunId: s.stasiunId, sesiId: s.id, hotspotId: h.id, biaya, tepat: k.terjawab[h.id] === 'benar' };
  const bh = await Bahaya.findOne({ where: { nama: h.hazard.bahaya } });
  data.bahayaId = bh ? bh.id : null;
  const hasil = evaluasi(data, lv.nama);
  data.hasil = JSON.stringify(hasil);
  data.skorGame = hasil.game.skor;
  data.bintang = hasil.game.bintang;
  await Inspeksi.create(data);
  s.anggaran -= biaya;
  s.skor += hasil.game.skor + (hasil.game.penurunan >= 70 ? 50 : 0);
  k.selesai[h.id] = true;
  await simpan(s, k);
  let redirect = null;
  if (Object.keys(k.selesai).length >= bahayaList(lv).length) { await akhiri(s, lv, 'selesai'); redirect = `/hasil/${s.id}`; }
  res.json({ game: hasil.game, state: state(s, lv), redirect });
});

router.post('/sesi/:id/petunjuk', muat, async (req, res) => {
  const { sesi: s, lv } = req;
  const k = JSON.parse(s.state);
  const sisa = bahayaList(lv).filter((h) => !k.ditemukan.includes(h.id));
  if (!sisa.length) return res.json({ error: 'Semua bahaya sudah ditemukan' });
  if (s.skor < 25) return res.json({ error: 'Skor belum cukup (butuh 25)' });
  s.skor -= 25;
  await s.save();
  res.json({ id: sisa[Math.floor(Math.random() * sisa.length)].id, state: state(s, lv) });
});

router.post('/sesi/:id/selesai', muat, async (req, res) => {
  res.json({ redirect: `/hasil/${req.sesi.id}` });
});

router.get('/hasil/:id', muat, async (req, res) => {
  const { sesi: s, lv } = req;
  if (s.status === 'main') return res.redirect(`/sesi/${s.id}`);
  const rows = await Inspeksi.findAll({ where: { sesiId: s.id }, include: [Bahaya], order: [['id', 'ASC']] });
  const detail = rows.map((r) => {
    const h = JSON.parse(r.hasil);
    const hs = lv.hotspot.find((x) => x.id === r.hotspotId);
    return { nama: hs ? hs.nama : '-', bahaya: r.Bahaya ? r.Bahaya.nama : '-', awal: h.risk.skor, residual: h.game.residual, kontrol: h.game.dipilih.map((x) => HOC.LEVELS[x].label).join(', ') || 'Tanpa pengendalian', tepat: r.tepat, biaya: r.biaya, skor: r.skorGame };
  });
  const urut = [...detail].sort((a, b) => b.awal - a.awal);
  const total = urut.reduce((t, d) => t + d.awal, 0) || 1;
  let kum = 0;
  const pareto = urut.map((d) => { kum += d.awal; return { nama: d.nama, nilai: d.awal, kum: +((kum / total) * 100).toFixed(1) }; });
  const papan = await Sesi.findAll({ where: { stasiunId: s.stasiunId, status: 'selesai' }, order: [['skor', 'DESC']], limit: 5 });
  const berikut = LEVELS.find((l) => l.urutan === lv.urutan + 1);
  res.render('hasil_game', { s, lv, detail, pareto, papan, berikut, waktuSisa: sisaWaktu(s, lv) });
});

router.post('/sesi/:id/ai', muat, async (req, res) => {
  try {
    const { sesi: s, lv } = req;
    const rows = await Inspeksi.findAll({ where: { sesiId: s.id }, include: [Bahaya] });
    const baris = [`Level: ${lv.nama}. Status: ${s.status}. Skor ${s.skor}. Anggaran sisa ${s.anggaran}.`];
    rows.forEach((r) => {
      const h = JSON.parse(r.hasil);
      const hs = lv.hotspot.find((x) => x.id === r.hotspotId);
      let d = `- ${hs.nama} (${r.Bahaya.nama}): skor risiko awal ${h.risk.skor}`;
      if (h.noise) d += `, dosis ${h.noise.dosis}% TWA ${h.noise.twa} dBA`;
      if (h.hazard) d += `, HI ${h.hazard.hi}`;
      if (h.niosh) d += `, LI ${h.niosh.li}`;
      d += `; pengendalian: ${h.game.dipilih.join(', ') || 'tidak ada'}; risiko residual ${h.game.residual}; jawaban pemain pada soal hitung ${r.tepat ? 'benar' : 'salah'}; angka hasil perhitungan aplikasi di atas sudah benar.`;
      baris.push(d);
    });
    baris.push('Beri umpan balik sebagai mentor K3: nilai pilihan pengendalian pemain, sebutkan bahaya yang masih berisiko, dan beri tiga prioritas perbaikan.');
    res.json({ rekomendasi: await mintaRekomendasi(baris.join('\n')) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/papan', async (req, res) => {
  const papan = await Sesi.findAll({ where: { status: 'selesai' }, include: [Stasiun], order: [['skor', 'DESC']], limit: 20 });
  res.render('papan', { papan });
});

module.exports = router;
