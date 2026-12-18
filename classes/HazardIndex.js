const PenilaianRisiko = require('./PenilaianRisiko');

// HI = sum(Ci / NABi); HI > 1 berarti paparan gabungan melebihi batas
class HazardIndex extends PenilaianRisiko {
  hitung() {
    let hi = 0;
    const detail = this.data.paparan.map(({ konsentrasi, nab }) => {
      const rasio = konsentrasi / nab;
      hi += rasio;
      return { konsentrasi, nab, rasio: +rasio.toFixed(3) };
    });
    this.hasil = { hi: +hi.toFixed(3), detail, melebihi: hi > 1 };
    return this.hasil;
  }
}
module.exports = HazardIndex;
