// Data level game: setiap level = satu stasiun dark kitchen.
// hazard: null berarti benda aman (pengecoh).
const N = (L, S, noise, ket, bahaya = 'Kebisingan') => ({ tipe: 'noise', bahaya, kategori: 'Fisik', L, S, noise, ket });
const K = (L, S, paparan, ket, bahaya = 'Paparan gas/uap kimia') => ({ tipe: 'hazard', bahaya, kategori: 'Kimia', L, S, paparan, ket });
const R = (L, S, bahaya, kategori, ket) => ({ tipe: 'risk', bahaya, kategori, L, S, ket });
const E = (L, S, niosh, ket) => ({ tipe: 'niosh', bahaya: 'Manual handling', kategori: 'Ergonomi', L, S, niosh, ket });

module.exports = [
  {
    kode: 'penggorengan', urutan: 1, nama: 'Dapur Penggorengan', anggaran: 100, waktu: 150,
    deskripsi: 'Deep fryer menyala sejak pagi. Minyak panas, uap, dan lantai yang basah.',
    tema: { dinding: '#26343e', lantai: '#141c22', aksen: '#ff8a2b' },
    dekor: [['🪟', 90, 150, 70], ['🕒', 450, 95, 44], ['🧊', 810, 300, 70]],
    hotspot: [
      { id: 'a1', emoji: '🍟', x: 170, y: 300, s: 74, nama: 'Deep fryer', hazard: R(3, 4, 'Luka bakar', 'Fisik', 'Minyak 180°C tanpa tutup pelindung dan tanpa sarung tangan tahan panas di dekatnya.') },
      { id: 'a2', emoji: '🌀', x: 690, y: 120, s: 62, nama: 'Kipas exhaust', hazard: N(4, 3, '90:4,95:1', 'Pekerja berdiri dekat exhaust selama shift. Hasil pengukuran sound level meter:') },
      { id: 'a3', emoji: '💧', x: 380, y: 450, s: 64, nama: 'Genangan minyak', hazard: R(4, 3, 'Lantai licin', 'Keselamatan', 'Genangan minyak di jalur pekerja yang membawa nampan panas.') },
      { id: 'a4', emoji: '🛢️', x: 600, y: 305, s: 66, nama: 'Drum minyak bekas', hazard: K(3, 3, '14:20,6:10', 'Uap minyak dan akrolein di area tanpa ventilasi lokal. Hasil pengukuran udara:') },
      { id: 'a5', emoji: '🥔', x: 330, y: 300, s: 56, nama: 'Keranjang kentang', hazard: null },
      { id: 'a6', emoji: '🍳', x: 480, y: 305, s: 56, nama: 'Wajan stainless', hazard: null },
      { id: 'a7', emoji: '🧂', x: 780, y: 190, s: 50, nama: 'Rak bumbu', hazard: null },
      { id: 'a8', emoji: '🧽', x: 130, y: 450, s: 52, nama: 'Alat pel', hazard: null },
    ],
  },
  {
    kode: 'dapur-panas', urutan: 2, nama: 'Dapur Panas', anggaran: 110, waktu: 140,
    deskripsi: 'Deretan kompor gas, panci besar, dan kabel yang menjalar di bawah meja.',
    tema: { dinding: '#322a38', lantai: '#17131b', aksen: '#ff5b5b' },
    dekor: [['🪟', 120, 150, 70], ['🕒', 470, 95, 44], ['🥶', 820, 310, 66]],
    hotspot: [
      { id: 'b1', emoji: '🔥', x: 190, y: 300, s: 72, nama: 'Tabung LPG', hazard: R(3, 5, 'Kebakaran', 'Keselamatan', 'Tabung LPG 12 kg diletakkan sejajar kompor tanpa selang pengaman dan tanpa APAR di dekatnya.') },
      { id: 'b2', emoji: '📢', x: 700, y: 120, s: 60, nama: 'Exhaust utama', hazard: N(4, 3, '88:6,92:2', 'Mesin exhaust berputar sepanjang jam produksi. Pengukuran pada telinga juru masak:') },
      { id: 'b3', emoji: '☁️', x: 520, y: 215, s: 66, nama: 'Gumpalan asap', hazard: K(4, 3, '20:25,8:10,3:5', 'Hasil pengukuran gas pembakaran di zona napas pekerja (tiga zat):') },
      { id: 'b4', emoji: '🔌', x: 400, y: 455, s: 60, nama: 'Kabel terkelupas', hazard: R(3, 4, 'Bahaya listrik', 'Keselamatan', 'Kabel blender industri terkelupas dan melintas di lantai yang sering basah.') },
      { id: 'b5', emoji: '🍲', x: 330, y: 300, s: 58, nama: 'Panci kaldu', hazard: null },
      { id: 'b6', emoji: '🔪', x: 610, y: 300, s: 52, nama: 'Papan potong', hazard: null },
      { id: 'b7', emoji: '🧅', x: 790, y: 200, s: 50, nama: 'Keranjang bawang', hazard: null },
      { id: 'b8', emoji: '🧯', x: 120, y: 455, s: 54, nama: 'APAR (terpasang baik)', hazard: null },
    ],
  },
  {
    kode: 'pengemasan', urutan: 3, nama: 'Area Pengemasan', anggaran: 120, waktu: 140,
    deskripsi: 'Sealer, crate berat, dan cairan pembersih. Banyak yang mengangkat dengan cara salah.',
    tema: { dinding: '#223a3a', lantai: '#111f1f', aksen: '#35d6c0' },
    dekor: [['🪟', 100, 150, 70], ['🕒', 460, 95, 44], ['📋', 820, 180, 50]],
    hotspot: [
      { id: 'c1', emoji: '📦', x: 180, y: 445, s: 74, nama: 'Crate di lantai', hazard: E(4, 3, { beban: 18, h: 45, v: 40, d: 50, a: 30, fm: 0.85, cm: 0.95 }, 'Pekerja mengangkat crate dari lantai ke meja kemas puluhan kali per shift:') },
      { id: 'c2', emoji: '🔊', x: 690, y: 300, s: 62, nama: 'Mesin sealer', hazard: N(3, 3, '86:8,92:1', 'Sealer pneumatik bekerja nonstop. Pengukuran pada posisi operator:') },
      { id: 'c3', emoji: '🧴', x: 500, y: 305, s: 58, nama: 'Cairan pembersih', hazard: K(3, 3, '35:50,9:15', 'Dua pelarut pembersih dipakai bersamaan di ruang tertutup. Hasil pengukuran:') },
      { id: 'c4', emoji: '🗄️', x: 790, y: 440, s: 70, nama: 'Rak tinggi goyah', hazard: R(2, 5, 'Rak tidak stabil', 'Keselamatan', 'Rak setinggi 2,5 m berisi kardus tidak dibaut ke dinding.') },
      { id: 'c5', emoji: '🏷️', x: 340, y: 300, s: 52, nama: 'Pelabel', hazard: null },
      { id: 'c6', emoji: '📏', x: 610, y: 450, s: 50, nama: 'Meja kemas', hazard: null },
      { id: 'c7', emoji: '🧤', x: 430, y: 450, s: 50, nama: 'Sarung tangan', hazard: null },
      { id: 'c8', emoji: '🧻', x: 130, y: 300, s: 50, nama: 'Gulungan tisu', hazard: null },
    ],
  },
  {
    kode: 'gudang', urutan: 4, nama: 'Gudang Bahan', anggaran: 130, waktu: 130,
    deskripsi: 'Karung 25 kg, forklift, dan bahan kimia sanitasi. Level terakhir.',
    tema: { dinding: '#2d2f3a', lantai: '#14151c', aksen: '#b58cff' },
    dekor: [['🪟', 110, 140, 70], ['🕒', 455, 90, 44], ['🚪', 830, 300, 80]],
    hotspot: [
      { id: 'd1', emoji: '🏋️', x: 170, y: 440, s: 72, nama: 'Karung tepung 25 kg', hazard: E(4, 4, { beban: 25, h: 50, v: 20, d: 60, a: 45, fm: 0.8, cm: 0.9 }, 'Karung diangkat dari palet paling bawah, tubuh memutar saat menaruh ke troli:') },
      { id: 'd2', emoji: '🚜', x: 690, y: 440, s: 70, nama: 'Forklift', hazard: N(3, 3, '93:2,85:5', 'Forklift beroperasi hampir sepanjang hari di dalam gudang tertutup. Pengukuran pada pekerja gudang:') },
      { id: 'd3', emoji: '🪜', x: 420, y: 300, s: 62, nama: 'Tangga rak', hazard: R(3, 4, 'Jatuh dari ketinggian', 'Keselamatan', 'Tangga tanpa pengunci dipakai sambil membawa dus ke rak ketiga.') },
      { id: 'd4', emoji: '🧪', x: 590, y: 215, s: 60, nama: 'Jeriken sanitizer', hazard: K(3, 4, '30:25,12:20,2:5', 'Tiga uap bahan sanitasi terukur di area bongkar muat (hasil pengukuran):') },
      { id: 'd5', emoji: '📦', x: 310, y: 440, s: 56, nama: 'Dus kosong', hazard: null },
      { id: 'd6', emoji: '🥫', x: 780, y: 215, s: 52, nama: 'Rak kaleng', hazard: null },
      { id: 'd7', emoji: '🧹', x: 130, y: 300, s: 50, nama: 'Sapu', hazard: null },
      { id: 'd8', emoji: '🛒', x: 540, y: 450, s: 56, nama: 'Troli kosong', hazard: null },
    ],
  },
];
