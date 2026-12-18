// Fungsi statistik dan Pareto yang dipakai halaman /lab, results, dan prompt AI
const rataRata = (arr) => (arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0);

// Simpangan baku sampel (n - 1); bernilai 0 bila data kurang dari 2
function simpanganBaku(arr) {
  if (arr.length < 2) return 0;
  const m = rataRata(arr);
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1));
}

// Pareto: urutkan menurun lalu hitung persentase kumulatif
function pareto(peta) {
  const urut = Object.entries(peta).sort((a, b) => b[1] - a[1]);
  const total = urut.reduce((s, x) => s + x[1], 0);
  let kum = 0;
  return urut.map(([nama, nilai]) => {
    kum += nilai;
    return { nama, nilai, persen: total ? +((nilai / total) * 100).toFixed(1) : 0, kum: total ? +((kum / total) * 100).toFixed(1) : 0 };
  });
}

// Ringkasan skor risiko sekumpulan inspeksi (hasil sudah berupa objek)
function ringkas(daftarHasil) {
  const skor = daftarHasil.map((h) => h.risk.skor);
  const melebihi = daftarHasil.filter((h) => ['risk', 'noise', 'hazard', 'niosh'].some((k) => h[k] && h[k].melebihi)).length;
  return {
    n: skor.length,
    rata: +rataRata(skor).toFixed(2),
    sd: +simpanganBaku(skor).toFixed(2),
    maks: skor.length ? Math.max(...skor) : 0,
    melebihi,
  };
}

// Jumlahkan skor risiko per nama bahaya
function petaBahaya(baris) {
  const peta = {};
  baris.forEach(({ nama, skor }) => { peta[nama] = (peta[nama] || 0) + skor; });
  return peta;
}

module.exports = { rataRata, simpanganBaku, pareto, ringkas, petaBahaya };
