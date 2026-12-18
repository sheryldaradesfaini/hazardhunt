const { Stasiun, Bahaya } = require('../models');
const LEVELS = require('./levels');

module.exports = async function seed() {
  for (const lv of LEVELS) {
    await Stasiun.findOrCreate({ where: { kode: lv.kode }, defaults: { nama: lv.nama, deskripsi: lv.deskripsi, urutan: lv.urutan, anggaran: lv.anggaran, waktu: lv.waktu } });
    for (const h of lv.hotspot) {
      if (h.hazard) await Bahaya.findOrCreate({ where: { nama: h.hazard.bahaya }, defaults: { kategori: h.hazard.kategori } });
    }
  }
};
