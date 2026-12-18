// Class mandiri: pengendalian bahaya berdasarkan hierarki dan skor game
class HierarchyOfControls {
  static LEVELS = {
    eliminasi:    { label: 'Eliminasi',               tingkat: 5, efek: 0.9, biaya: 40 },
    substitusi:   { label: 'Substitusi',              tingkat: 4, efek: 0.7, biaya: 30 },
    rekayasa:     { label: 'Pengendalian Teknik',     tingkat: 3, efek: 0.5, biaya: 25 },
    administratif:{ label: 'Pengendalian Administratif', tingkat: 2, efek: 0.3, biaya: 10 },
    apd:          { label: 'APD',                     tingkat: 1, efek: 0.15, biaya: 5 },
  };

  static evaluasi(skorAwal, daftar) {
    let sisa = 1, maks = 0;
    const dipilih = daftar.filter((k) => HierarchyOfControls.LEVELS[k]);
    dipilih.forEach((k) => {
      const l = HierarchyOfControls.LEVELS[k];
      sisa *= 1 - l.efek;
      maks = Math.max(maks, l.tingkat);
    });
    const residual = +(skorAwal * sisa).toFixed(1);
    const penurunan = Math.round((1 - sisa) * 100);
    const skor = dipilih.length ? penurunan + maks * 10 : 0;
    const bintang = penurunan >= 70 ? 3 : penurunan >= 40 ? 2 : penurunan > 0 ? 1 : 0;
    const urutan = dipilih.sort((a, b) => HierarchyOfControls.LEVELS[b].tingkat - HierarchyOfControls.LEVELS[a].tingkat);
    return { dipilih: urutan, residual, penurunan, skor, bintang };
  }
}
module.exports = HierarchyOfControls;
