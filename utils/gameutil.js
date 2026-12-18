const { evaluasi } = require('./hitung');

function toData(h, kontrol) {
  const n = h.niosh || {};
  return {
    likelihood: h.L, severity: h.S, noiseInput: h.noise || '', paparanInput: h.paparan || '',
    beban: n.beban ?? null, h: n.h ?? null, v: n.v ?? null, d: n.d ?? null, a: n.a ?? null, fm: n.fm ?? null, cm: n.cm ?? null,
    kontrol: kontrol || '',
  };
}

const pasang = (str) => str.split(',').map((s) => s.split(':').map(Number));

function soal(h) {
  if (h.tipe === 'risk') return { judul: 'Matriks Risiko', data: [['Likelihood (1-5)', h.L], ['Severity (1-5)', h.S]], tanya: 'Berapa skor risikonya?', rumus: 'Skor risiko = Likelihood × Severity. Kategori: 1-4 rendah, 5-9 sedang, 10-16 tinggi, 17-25 ekstrem.' };
  if (h.tipe === 'noise') return { judul: 'Dosis Kebisingan', data: pasang(h.noise).map(([db, jam], i) => [`Pemaparan ${i + 1}`, `${db} dBA selama ${jam} jam`]), tanya: 'Berapa dosis kebisingan harian (dalam %)?', rumus: 'T = 8 / 2^((L − 85) / 3) jam, lalu Dosis = 100 × Σ(C / T). Batas: 100%.' };
  if (h.tipe === 'hazard') return { judul: 'Hazard Index', data: pasang(h.paparan).map(([c, nab], i) => [`Zat ${i + 1}`, `konsentrasi ${c} (NAB ${nab})`]), tanya: 'Berapa nilai Hazard Index (HI)?', rumus: 'HI = Σ (Ci / NABi). Jika HI > 1, paparan gabungan melebihi batas.' };
  const n = h.niosh;
  return { judul: 'NIOSH Lifting Equation', data: [['Beban', `${n.beban} kg`], ['H (horizontal)', `${n.h} cm`], ['V (tinggi tangan)', `${n.v} cm`], ['D (jarak vertikal)', `${n.d} cm`], ['A (sudut putar)', `${n.a}°`], ['FM (frekuensi)', n.fm], ['CM (kopling)', n.cm]], tanya: 'Berapa Lifting Index (LI)? Bulatkan dua desimal.', rumus: 'RWL = 23 × HM × VM × DM × AM × FM × CM, dengan HM = 25/H, VM = 1 − 0,003|V−75|, DM = 0,82 + 4,5/D, AM = 1 − 0,0032A. LI = beban / RWL.' };
}

function analisis(h, kontrol) { return evaluasi(toData(h, kontrol), h.bahaya); }

function kunci(h) {
  const r = analisis(h, '');
  return { risk: r.risk.skor, noise: r.noise && r.noise.dosis, hazard: r.hazard && r.hazard.hi, niosh: r.niosh && r.niosh.li }[h.tipe];
}

function penjelasan(h) {
  const r = analisis(h, '');
  const c = r.risk.kategori;
  if (h.tipe === 'noise') return `Dosis ${r.noise.dosis}% dengan TWA ${r.noise.twa} dBA, ${r.noise.melebihi ? 'melebihi' : 'di bawah'} batas 100%.`;
  if (h.tipe === 'hazard') return `HI = ${r.hazard.hi}, ${r.hazard.melebihi ? 'melebihi' : 'di bawah'} batas 1.`;
  if (h.tipe === 'niosh') return `RWL = ${r.niosh.rwl} kg, sehingga LI = ${r.niosh.li}. ${r.niosh.melebihi ? 'Risiko cedera punggung meningkat.' : 'Masih aman.'}`;
  return `Skor ${r.risk.skor}, kategori ${c}.`;
}

module.exports = { toData, soal, kunci, analisis, penjelasan };
