const { RiskMatrix, NoiseDose, HazardIndex, NioshLifting, HierarchyOfControls } = require('../classes');

function parsePasangan(str) {
  return (str || '').split(',').map((s) => s.trim()).filter(Boolean)
    .map((s) => s.split(':').map(Number))
    .filter((p) => p.length === 2 && p.every((n) => !isNaN(n)));
}

// Menjalankan semua perhitungan; polymorphism: semua objek dipanggil lewat hitung()
function evaluasi(i, namaStasiun) {
  const hasil = {};
  const daftar = [];
  daftar.push(['risk', new RiskMatrix({ likelihood: +i.likelihood, severity: +i.severity }, namaStasiun)]);

  const noise = parsePasangan(i.noiseInput).map(([db, jam]) => ({ db, jam }));
  if (noise.length) daftar.push(['noise', new NoiseDose({ noise }, namaStasiun)]);

  const paparan = parsePasangan(i.paparanInput).filter((p) => p[1] > 0).map(([konsentrasi, nab]) => ({ konsentrasi, nab }));
  if (paparan.length) daftar.push(['hazard', new HazardIndex({ paparan }, namaStasiun)]);

  if (i.beban > 0 && [i.h, i.v, i.d, i.a].every((x) => x !== null && x !== undefined)) {
    daftar.push(['niosh', new NioshLifting({ beban: +i.beban, h: +i.h, v: +i.v, d: +i.d, a: +i.a, fm: i.fm ?? 1, cm: i.cm ?? 1 }, namaStasiun)]);
  }

  daftar.forEach(([kunci, objek]) => { hasil[kunci] = objek.hitung(); hasil[kunci].cek = objek.cekMelebihiBatas(); });

  const kontrol = (i.kontrol || '').split(',').filter(Boolean);
  hasil.game = HierarchyOfControls.evaluasi(hasil.risk.skor, kontrol);
  return hasil;
}

module.exports = { evaluasi };
