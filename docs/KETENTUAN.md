# HazardHunt: Ketentuan Proyek (disesuaikan dengan rubrik)

**Judul:** HazardHunt: Game Simulasi Identifikasi dan Penilaian Risiko K3 serta Ergonomi di Dark Kitchen Berbasis Risk Matrix, Noise Dose, Hazard Index, NIOSH Lifting Equation, dan Hierarchy of Controls dengan Rekomendasi AI (Node.js)

**Konsep singkat:** pemain berperan sebagai petugas K3 yang menginspeksi stasiun dark kitchen. Pemain menemukan bahaya, menghitung tingkat risikonya dengan rumus K3 yang benar, lalu memilih pengendalian menurut Hierarchy of Controls dalam batas anggaran. Aplikasi menyimpan data inspeksi, menghitung skor risiko, statistik, dan Pareto bahaya, lalu AI memberi rekomendasi tindakan perbaikan dari hasil tersebut.

## 1. Padanan istilah rubrik

| Istilah pada rubrik | Padanan di HazardHunt |
|---|---|
| Produk | **Stasiun** kerja (Dapur Penggorengan, Dapur Panas, Area Pengemasan, Gudang Bahan) |
| Cacat (jenis cacat) | **Bahaya** (Kebisingan, Paparan gas/uap kimia, Manual handling, Luka bakar, dst.) |
| Data inspeksi | **Inspeksi**: likelihood, severity, data kebisingan, paparan kimia, data NIOSH, pengendalian terpilih |
| PetaKendali (parent) | **PenilaianRisiko** (parent) |
| PetaXBar, PetaP (child) | **RiskMatrix, NoiseDose, HazardIndex, NioshLifting** (child) |
| AnalisisPareto (class mandiri) | **HierarchyOfControls** (class mandiri) dan fungsi Pareto di `utils/statistik.js` |
| `cekOutOfControl()` | `cekMelebihiBatas()` |
| Peta kendali + Pareto cacat | Grafik rasio terhadap batas + Pareto skor risiko per bahaya |

## 2. Ketentuan permainan

- **Level:** 4 level, masing-masing satu stasiun. Level berikutnya terbuka setelah level sebelumnya selesai oleh pemain yang sama.
- **Bahan level:** tiap level punya 8 objek: 4 bahaya tersembunyi dan 4 objek aman sebagai pengecoh. Batas waktu 130 sampai 150 detik dan anggaran 100 sampai 130 poin.
- **Nyawa:** 3. Mengklik objek aman mengurangi 1 nyawa dan 20 skor. Nyawa habis berarti kalah, waktu habis berarti level berakhir.
- **Menemukan bahaya:** +100 skor ditambah bonus waktu (maksimal +50).
- **Soal hitung:** tiap bahaya punya satu soal (Risk Matrix, Noise Dose, Hazard Index, atau NIOSH). Maksimal 3 percobaan. Benar pada percobaan ke-1/2/3 mendapat 150/75/30. Jawaban salah mengurangi 25. Dari percobaan ke-2, rumus ditampilkan sebagai petunjuk. Toleransi jawaban 3% (Risk Matrix harus tepat).
- **Pengendalian:** pemain memilih satu atau lebih tingkat Hierarchy of Controls. Total biaya tidak boleh melebihi sisa anggaran.

| Tingkat | Efektivitas | Biaya |
|---|---|---|
| Eliminasi | 90% | 40 |
| Substitusi | 70% | 30 |
| Pengendalian teknik | 50% | 25 |
| Administratif | 30% | 10 |
| APD | 15% | 5 |

  Risiko residual = skor awal × Π(1 − efektivitas). Skor pengendalian = persen penurunan + (tingkat tertinggi × 10). Bintang misi: penurunan ≥ 70% = 3, ≥ 40% = 2, > 0% = 1.
- **Akhir level:** bonus nyawa × 100 + sisa anggaran × 2 + sisa waktu × 2. Bintang level ditentukan dari skor terhadap skor maksimum dan sisa nyawa.
- **Mode Lab (`/lab`):** mode bebas tanpa nyawa dan waktu, untuk input inspeksi manual, CRUD, export/import, statistik, dan Pareto.

## 3. Pemenuhan kriteria

### A. OOP (min. 2 class, inheritance/polymorphism): lokasi `classes/`
- **`PenilaianRisiko`** (parent): properti `data`, `namaStasiun`, `hasil`; method `hitung()` (abstrak, melempar error bila tidak di-override) dan `cekMelebihiBatas()`.
- **Child yang meng-override `hitung()`:** `RiskMatrix`, `NoiseDose`, `HazardIndex`, `NioshLifting`.
- **Class kedua yang berdiri sendiri:** `HierarchyOfControls` (static `evaluasi()` untuk risiko residual, penurunan, skor, bintang).
- **Polymorphism:** `utils/hitung.js` menyimpan semua objek dalam satu daftar lalu memanggil `hitung()` dan `cekMelebihiBatas()` tanpa peduli jenisnya.

### B. Algoritma matematis (CPMK-1)
| Algoritma | Rumus | Lokasi |
|---|---|---|
| Skor Risk Matrix | L × S; kategori rendah (<5), sedang (5-9), tinggi (10-16), ekstrem (≥17) | `classes/RiskMatrix.js` |
| Noise Dose | T = 8 / 2^((L−85)/3); Dosis = 100 × Σ(C/T); TWA = 85 + 10·log10(Dosis/100) | `classes/NoiseDose.js` |
| Hazard Index | HI = Σ(Ci / NABi); HI > 1 melebihi batas | `classes/HazardIndex.js` |
| NIOSH Lifting | RWL = 23·HM·VM·DM·AM·FM·CM; LI = beban / RWL | `classes/NioshLifting.js` |
| Hierarchy of Controls | residual = skor × Π(1 − efek) | `classes/HierarchyOfControls.js` |
| Rata-rata dan simpangan baku skor risiko | x̄ = Σx/n; s = √(Σ(x−x̄)²/(n−1)) | `utils/statistik.js` |
| Pareto | urut menurun, persen dan persen kumulatif | `utils/statistik.js` |

### C. Promise / async-await (3 proses)
1. **Query Sequelize:** `findAll`, `findByPk`, `create`, `update`, `destroy` di semua route.
2. **fs.promises:** `utils/files.js` (export CSV/JSON, daftar file, import) dipakai route `/inspeksi/export/:format` dan `/inspeksi/import`.
3. **API AI:** `utils/ai.js` memakai `fetch` asinkron ke Gemini atau Anthropic, dengan pengulangan bila server sibuk.

### D. Frontend EJS dan layout
- `layout.ejs` lewat `express-ejs-layouts` (navbar, Bootstrap, Chart.js) dan `layout_game.ejs` untuk layar game.
- **Home:** `lobi.ejs` (daftar level) dan `index.ejs` (`/lab`: daftar stasiun, ringkasan statistik, Pareto, riwayat inspeksi).
- **Form input:** `form.ejs` (`/inspeksi/baru` dan edit), tersedia dari navbar dan tombol "+ Inspeksi baru".
- **Results:** `results.ejs`: Risk Matrix, grafik rasio terhadap batas, Pareto bahaya per stasiun, tombol "Analisis dengan AI".
- Halaman tambahan: `game.ejs`, `hasil_game.ejs`, `papan.ejs`, `stasiun_form.ejs`.

### E. Sequelize (`models/index.js`)
- `Stasiun` 1 – N `Inspeksi`; `Bahaya` 1 – N `Inspeksi` (Inspeksi many-to-one ke Bahaya, dasar Pareto); `Stasiun` 1 – N `Sesi`; `Sesi` 1 – N `Inspeksi`.
- CRUD lengkap pada **Inspeksi** (`routes/inspeksi.js`) dan **Stasiun** (`routes/stasiun.js`).

```mermaid
erDiagram
  STASIUN ||--o{ INSPEKSI : memiliki
  BAHAYA  ||--o{ INSPEKSI : jenis
  STASIUN ||--o{ SESI : dimainkan
  SESI    ||--o{ INSPEKSI : menghasilkan
```

```mermaid
classDiagram
  class PenilaianRisiko { +data +namaStasiun +hasil +hitung() +cekMelebihiBatas() }
  PenilaianRisiko <|-- RiskMatrix
  PenilaianRisiko <|-- NoiseDose
  PenilaianRisiko <|-- HazardIndex
  PenilaianRisiko <|-- NioshLifting
  class HierarchyOfControls { +LEVELS +evaluasi(skorAwal, daftar)$ }
```

## 4. CPMK-2: AI / teknologi modern
- Tombol **"Analisis dengan AI"** di halaman results mengirim ringkasan ke endpoint `POST /inspeksi/:id/ai`.
- Ringkasan yang dikirim: stasiun dan bahaya, skor Risk Matrix, dosis dan TWA kebisingan, Hazard Index, RWL dan LI, statistik stasiun (rata-rata, simpangan baku, jumlah melebihi batas), Pareto bahaya beserta persen kumulatif, dan pengendalian yang sudah dipilih.
- AI diminta memberi rekomendasi berurutan menurut Hierarchy of Controls dan merujuk angka hasil perhitungan.
- Konfigurasi di `.env`: `GEMINI_API_KEY` (atau `ANTHROPIC_API_KEY`). Jika Gemini menolak nama model, ganti `GEMINI_MODEL` dengan model yang tersedia di Google AI Studio.

## 5. Kelengkapan dokumen

### Repo GitHub
`models/`, `classes/`, `routes/`, `views/`, `utils/`, `docs/`, `app.js`, `package.json`, `.env.example`, `README.md`. Jangan unggah `.env`, `node_modules/`, dan `hazardhunt.sqlite` (tambahkan ke `.gitignore`).

### Laporan 8 bagian (susunan usulan, sesuaikan dengan templat dosen)
1. **Pendahuluan:** latar belakang K3 dan ergonomi di dark kitchen, rumusan masalah, tujuan.
2. **Landasan teori:** Risk Matrix, Permenaker No. 5 Tahun 2018 (NAB kebisingan), Hazard Index, NIOSH Lifting Equation, Hierarchy of Controls.
3. **Perancangan:** diagram class, ERD, alur aplikasi, aturan game.
4. **Implementasi OOP dan algoritma (CPMK-1):** cuplikan kode tiap class, perhitungan manual satu contoh dibandingkan dengan keluaran aplikasi.
5. **Implementasi Sequelize, async/await, dan EJS:** screenshot lobi, game, form, results, lab, hasil export/import.
6. **Integrasi AI (CPMK-2):** alur tombol AI, contoh prompt dan jawaban, evaluasi kualitas rekomendasi, serta **dokumentasi penggunaan AI sebagai alat bantu coding** (tabel: tugas, alat AI, prompt singkat, bagian yang diperbaiki sendiri, cara memverifikasi).
7. **Pengujian dan hasil:** skenario uji tiap rumus (nilai harapan vs hasil), uji CRUD, uji export/import, uji kegagalan API AI.
8. **Penutup:** kesimpulan, keterbatasan, saran, tautan repo dan video.

### Video 5 sampai 10 menit (usulan 9 menit, bobot CPMK-1 dan CPMK-2 seimbang)
| Waktu | Isi |
|---|---|
| 0:00 – 0:45 | Pembukaan, masalah K3 di dark kitchen, ringkasan fitur |
| 0:45 – 2:15 | Demo game: klik bahaya, jawab soal, pilih pengendalian, skor |
| 2:15 – 5:00 | **CPMK-1:** class dan inheritance, rumus tiap algoritma, demo satu perhitungan dan Pareto |
| 5:00 – 6:15 | Sequelize + relasi, CRUD Inspeksi, export/import `fs.promises`, layout EJS |
| 6:15 – 8:30 | **CPMK-2:** tombol Analisis dengan AI, isi prompt, hasil rekomendasi, cara AI dipakai saat coding |
| 8:30 – 9:00 | Penutup dan kesimpulan |

## 6. Daftar periksa akhir
- [ ] `npm install` dan `npm start` berjalan dari repo bersih
- [ ] Setiap rumus sudah diuji dengan hitungan manual
- [ ] CRUD Inspeksi dan Stasiun berfungsi, export/import CSV dan JSON berfungsi
- [ ] Tombol AI menampilkan rekomendasi (API key terisi, tidak ikut ter-commit)
- [ ] Diagram class dan ERD ada di laporan, screenshot semua halaman EJS
- [ ] Bagian AI dan algoritma sama kuat di laporan dan video
