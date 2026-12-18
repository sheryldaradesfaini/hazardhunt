// Class induk: kerangka umum penilaian risiko
class PenilaianRisiko {
  constructor(data, namaStasiun) {
    this.data = data;
    this.namaStasiun = namaStasiun;
    this.hasil = null;
  }
  hitung() {
    throw new Error('hitung() harus di-override oleh kelas turunan');
  }
  cekMelebihiBatas() {
    if (!this.hasil) this.hitung();
    return this.hasil.melebihi;
  }
}
module.exports = PenilaianRisiko;
