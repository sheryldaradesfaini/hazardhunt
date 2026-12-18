const router = require('express').Router();
const { Op } = require('sequelize');
const { Stasiun, Inspeksi, Bahaya, Sesi } = require('../models');
const LEVELS = require('../utils/levels');
const { daftarFile } = require('../utils/files');
const { pareto: hitungPareto, ringkas, petaBahaya } = require('../utils/statistik');

// Lobi game
router.get('/', async (req, res) => {
  const pemain = (req.query.pemain || '').trim();
  const stasiun = await Stasiun.findAll({ where: { kode: { [Op.ne]: null } }, order: [['urutan', 'ASC']] });
  const sesi = pemain ? await Sesi.findAll({ where: { pemain, status: 'selesai' } }) : [];
  const level = stasiun.map((st, i) => {
    const lv = LEVELS.find((l) => l.kode === st.kode);
    if (!lv) return null;
    const miliknya = sesi.filter((x) => x.stasiunId === st.id);
    const terbaik = miliknya.sort((a, b) => b.skor - a.skor)[0];
    const sebelum = i === 0 ? true : sesi.some((x) => x.stasiunId === stasiun[i - 1].id);
    return { lv, terbaik, terbuka: sebelum };
  }).filter(Boolean);
  res.render('lobi', { pemain, level });
});

// Lab kalkulator (mode bebas + CRUD + export/import)
router.get('/lab', async (req, res) => {
  const stasiun = await Stasiun.findAll({ order: [['id', 'ASC']] });
  const inspeksi = await Inspeksi.findAll({ where: { sesiId: null }, include: [Stasiun, Bahaya], order: [['id', 'DESC']] });
  const daftarHasil = inspeksi.map((r) => JSON.parse(r.hasil));
  const totalGame = inspeksi.reduce((t, r) => t + (r.skorGame || 0), 0);
  const pareto = hitungPareto(petaBahaya(inspeksi.map((r, k) => ({ nama: r.Bahaya ? r.Bahaya.nama : '-', skor: daftarHasil[k].risk.skor }))));
  const stat = ringkas(daftarHasil);
  res.render('index', { stasiun, inspeksi, pareto, stat, totalGame, level: Math.floor(totalGame / 150) + 1, files: await daftarFile(), pesan: req.query.pesan || '' });
});

module.exports = router;
