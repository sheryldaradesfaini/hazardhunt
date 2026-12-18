const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'hazardhunt.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false
});

const Stasiun = sequelize.define('Stasiun', {
  nama: { type: DataTypes.STRING, allowNull: false },
  deskripsi: DataTypes.TEXT,
  kode: DataTypes.STRING,                              // kunci level game
  urutan: { type: DataTypes.INTEGER, defaultValue: 99 },
  anggaran: { type: DataTypes.INTEGER, defaultValue: 100 },
  waktu: { type: DataTypes.INTEGER, defaultValue: 150 }, // detik
});

const Bahaya = sequelize.define('Bahaya', {
  nama: { type: DataTypes.STRING, allowNull: false },
  kategori: DataTypes.STRING,
});

const Inspeksi = sequelize.define('Inspeksi', {
  likelihood: { type: DataTypes.INTEGER, allowNull: false },
  severity: { type: DataTypes.INTEGER, allowNull: false },
  noiseInput: DataTypes.STRING,   // contoh: "90:4,95:1" (dB:jam)
  paparanInput: DataTypes.STRING, // contoh: "10:50,5:25" (konsentrasi:NAB)
  beban: DataTypes.FLOAT,
  h: DataTypes.FLOAT, v: DataTypes.FLOAT, d: DataTypes.FLOAT, a: DataTypes.FLOAT,
  fm: DataTypes.FLOAT, cm: DataTypes.FLOAT,
  kontrol: DataTypes.STRING,      // daftar kunci Hierarchy of Controls
  hasil: DataTypes.TEXT,          // JSON hasil perhitungan
  skorGame: DataTypes.INTEGER,
  bintang: DataTypes.INTEGER,
  hotspotId: DataTypes.STRING,
  tepat: DataTypes.BOOLEAN,
  biaya: DataTypes.INTEGER,
});

// Satu kali bermain sebuah level
const Sesi = sequelize.define('Sesi', {
  pemain: { type: DataTypes.STRING, allowNull: false },
  nyawa: { type: DataTypes.INTEGER, defaultValue: 3 },
  skor: { type: DataTypes.INTEGER, defaultValue: 0 },
  anggaran: DataTypes.INTEGER,
  mulai: DataTypes.DATE,
  status: { type: DataTypes.STRING, defaultValue: 'main' }, // main, selesai, kalah, habis
  bintang: { type: DataTypes.INTEGER, defaultValue: 0 },
  state: { type: DataTypes.TEXT, defaultValue: '{"ditemukan":[],"terjawab":{},"selesai":{},"percobaan":{}}' },
});

// Stasiun 1 - N Inspeksi, Bahaya 1 - N Inspeksi (Inspeksi many-to-one ke Bahaya)
Stasiun.hasMany(Inspeksi, { foreignKey: 'stasiunId', onDelete: 'CASCADE', hooks: true });
Inspeksi.belongsTo(Stasiun, { foreignKey: 'stasiunId' });
Bahaya.hasMany(Inspeksi, { foreignKey: 'bahayaId' });
Inspeksi.belongsTo(Bahaya, { foreignKey: 'bahayaId' });

Stasiun.hasMany(Sesi, { foreignKey: 'stasiunId', onDelete: 'CASCADE', hooks: true });
Sesi.belongsTo(Stasiun, { foreignKey: 'stasiunId' });
Sesi.hasMany(Inspeksi, { foreignKey: 'sesiId', onDelete: 'CASCADE', hooks: true });
Inspeksi.belongsTo(Sesi, { foreignKey: 'sesiId' });

module.exports = { sequelize, Stasiun, Bahaya, Inspeksi, Sesi };
