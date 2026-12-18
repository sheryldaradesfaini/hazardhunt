const PenilaianRisiko = require('./PenilaianRisiko');

// Revised NIOSH Lifting Equation (satuan cm dan kg)
class NioshLifting extends PenilaianRisiko {
  hitung() {
    const { beban, h, v, d, a, fm = 1, cm = 1 } = this.data;
    const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
    const HM = 25 / clamp(h, 25, 63);
    const VM = Math.max(0, 1 - 0.003 * Math.abs(v - 75));
    const DM = 0.82 + 4.5 / clamp(d, 25, 175);
    const AM = Math.max(0, 1 - 0.0032 * a);
    const rwl = 23 * HM * VM * DM * AM * fm * cm;
    const li = rwl > 0 ? beban / rwl : Infinity;
    this.hasil = {
      HM: +HM.toFixed(3), VM: +VM.toFixed(3), DM: +DM.toFixed(3), AM: +AM.toFixed(3),
      rwl: +rwl.toFixed(2), li: +li.toFixed(2), melebihi: li > 1,
    };
    return this.hasil;
  }
}
module.exports = NioshLifting;
