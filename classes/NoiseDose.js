const PenilaianRisiko = require('./PenilaianRisiko');

// NAB 85 dBA / 8 jam, exchange rate 3 dB (Permenaker No. 5 Tahun 2018)
class NoiseDose extends PenilaianRisiko {
  hitung() {
    const NAB = 85, ER = 3;
    let dosis = 0;
    const detail = this.data.noise.map(({ db, jam }) => {
      const T = 8 / Math.pow(2, (db - NAB) / ER);   // durasi diizinkan (jam)
      const porsi = (100 * jam) / T;                 // kontribusi dosis (%)
      dosis += porsi;
      return { db, jam, T: +T.toFixed(2), porsi: +porsi.toFixed(1) };
    });
    const twa = dosis > 0 ? NAB + 10 * Math.log10(dosis / 100) : 0;
    this.hasil = { dosis: +dosis.toFixed(1), twa: +twa.toFixed(1), detail, melebihi: dosis > 100 };
    return this.hasil;
  }
}
module.exports = NoiseDose;
