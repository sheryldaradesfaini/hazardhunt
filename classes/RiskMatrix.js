const PenilaianRisiko = require('./PenilaianRisiko');

class RiskMatrix extends PenilaianRisiko {
  hitung() {
    const skor = this.data.likelihood * this.data.severity;
    let kategori = 'Rendah';
    if (skor >= 17) kategori = 'Ekstrem';
    else if (skor >= 10) kategori = 'Tinggi';
    else if (skor >= 5) kategori = 'Sedang';
    this.hasil = { skor, kategori, melebihi: skor >= 10 };
    return this.hasil;
  }
}
module.exports = RiskMatrix;
