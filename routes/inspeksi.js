const router = require('express').Router();
const { Stasiun, Bahaya, Inspeksi } = require('../models');
const { evaluasi } = require('../utils/hitung');
const { simpanExport, bacaImport, DIR } = require('../utils/files');
const { mintaRekomendasi } = require('../utils/ai');
const { HierarchyOfControls } = require('../classes');
const { pareto: hitungPareto, ringkas, petaBahaya } = require('../utils/statistik');
const path = require('path');

const num = (v) => (v === '' || v === undefined || v === null ? null : Number(v));
const ambil = (b) => ({
  stasiunId: num(b.stasiunId), bahayaId: num(b.bahayaId),
  likelihood: num(b.likelihood), severity: num(b.severity),
  noiseInput: b.noiseInput || '', paparanInput: b.paparanInput || '',
  beban: num(b.beban), h: num(b.h), v: num(b.v), d: num(b.d), a: num(b.a), fm: num(b.fm), cm: num(b.cm),
  kontrol: [].concat(b.kontrol || []).join(','),
});

async function hitungDanSimpan(data, id) {
  const st = await Stasiun.findByPk(data.stasiunId);
  const hasil = evaluasi(data, st ? st.nama : '-');
  data.hasil = JSON.stringify(hasil);
  data.skorGame = hasil.game.skor;
  data.bintang = hasil.game.bintang;
  if (id) { await Inspeksi.update(data, { where: { id } }); return id; }
  return (await Inspeksi.create(data)).id;
}

// Pareto skor risiko per bahaya dan statistik untuk satu stasiun
async function petaStasiun(stasiunId) {
  const rows = await Inspeksi.findAll({ where: { stasiunId }, include: [Bahaya] });
  const hasil = rows.map((r) => JSON.parse(r.hasil));
  const pareto = hitungPareto(petaBahaya(rows.map((r, k) => ({ nama: r.Bahaya ? r.Bahaya.nama : '-', skor: hasil[k].risk.skor }))));
  return { pareto, stat: ringkas(hasil) };
}

const bentuk = async () => ({ stasiun: await Stasiun.findAll(), bahaya: await Bahaya.findAll(), levels: HierarchyOfControls.LEVELS });

router.get('/baru', async (req, res) => {
  res.render('form', { ...(await bentuk()), i: { likelihood: 3, severity: 3, kontrol: '' }, aksi: '/inspeksi', judul: 'Misi Inspeksi Baru' });
});
router.post('/', async (req, res) => {
  const id = await hitungDanSimpan(ambil(req.body));
  res.redirect(`/inspeksi/${id}`);
});

// Export dan import memakai fs.promises
router.get('/export/:format', async (req, res) => {
  const format = req.params.format === 'csv' ? 'csv' : 'json';
  const rows = await Inspeksi.findAll({ include: [Stasiun, Bahaya] });
  const baris = rows.map((r) => ({
    stasiun: r.Stasiun && r.Stasiun.nama, bahaya: r.Bahaya && r.Bahaya.nama,
    likelihood: r.likelihood, severity: r.severity, noiseInput: r.noiseInput, paparanInput: r.paparanInput,
    beban: r.beban, h: r.h, v: r.v, d: r.d, a: r.a, fm: r.fm, cm: r.cm, kontrol: r.kontrol,
  }));
  const nama = await simpanExport(baris, format);
  res.download(path.join(DIR, nama));
});
router.post('/import', async (req, res) => {
  try {
    const baris = await bacaImport(req.body.file);
    for (const b of baris) {
      const [st] = await Stasiun.findOrCreate({ where: { nama: b.stasiun } });
      const [bh] = await Bahaya.findOrCreate({ where: { nama: b.bahaya } });
      await hitungDanSimpan(ambil({ ...b, stasiunId: st.id, bahayaId: bh.id }));
    }
    res.redirect(`/lab?pesan=${encodeURIComponent(baris.length + ' data berhasil diimpor')}`);
  } catch (e) {
    res.redirect(`/lab?pesan=${encodeURIComponent('Import gagal: ' + e.message)}`);
  }
});

router.get('/:id', async (req, res) => {
  const i = await Inspeksi.findByPk(req.params.id, { include: [Stasiun, Bahaya] });
  if (!i) return res.redirect('/lab');
  res.render('results', { i, hasil: JSON.parse(i.hasil), levels: HierarchyOfControls.LEVELS, ...(await petaStasiun(i.stasiunId)) });
});
router.get('/:id/edit', async (req, res) => {
  const i = await Inspeksi.findByPk(req.params.id);
  if (!i) return res.redirect('/lab');
  res.render('form', { ...(await bentuk()), i, aksi: `/inspeksi/${i.id}`, judul: 'Ubah Data Inspeksi' });
});
router.post('/:id', async (req, res) => {
  await hitungDanSimpan(ambil(req.body), req.params.id);
  res.redirect(`/inspeksi/${req.params.id}`);
});
router.post('/:id/hapus', async (req, res) => {
  await Inspeksi.destroy({ where: { id: req.params.id } });
  res.redirect('/lab');
});

// Tombol "Analisis dengan AI"
router.post('/:id/ai', async (req, res) => {
  try {
    const i = await Inspeksi.findByPk(req.params.id, { include: [Stasiun, Bahaya] });
    const h = JSON.parse(i.hasil);
    const baris = [
      `Stasiun: ${i.Stasiun.nama}; bahaya utama: ${i.Bahaya ? i.Bahaya.nama : '-'}`,
      `Risk Matrix: skor ${h.risk.skor} (${h.risk.kategori}), likelihood ${i.likelihood}, severity ${i.severity}`,
    ];
    if (h.noise) baris.push(`Kebisingan: dosis ${h.noise.dosis}% , TWA ${h.noise.twa} dBA (NAB 85 dBA)`);
    if (h.hazard) baris.push(`Hazard Index: ${h.hazard.hi} (batas 1)`);
    if (h.niosh) baris.push(`NIOSH: RWL ${h.niosh.rwl} kg, beban ${i.beban} kg, LI ${h.niosh.li} (batas 1)`);
    const { pareto, stat } = await petaStasiun(i.stasiunId);
    baris.push(`Statistik stasiun (${stat.n} inspeksi): rata-rata skor risiko ${stat.rata}, simpangan baku ${stat.sd}, ${stat.melebihi} inspeksi melebihi batas.`);
    baris.push('Pareto skor risiko per bahaya: ' + pareto.map((p) => `${p.nama} ${p.persen}% (kumulatif ${p.kum}%)`).join('; '));
    baris.push(`Pengendalian yang sudah dipilih: ${h.game.dipilih.join(', ') || 'belum ada'}; risiko residual ${h.game.residual}`);
    baris.push('Berikan rekomendasi perbaikan prioritas untuk stasiun ini.');
    res.json({ rekomendasi: await mintaRekomendasi(baris.join('\n')) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
