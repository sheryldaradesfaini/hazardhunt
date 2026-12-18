const fs = require('fs/promises');
const path = require('path');
const DIR = path.join(__dirname, '..', 'exports');
const KOLOM = ['stasiun', 'bahaya', 'likelihood', 'severity', 'noiseInput', 'paparanInput', 'beban', 'h', 'v', 'd', 'a', 'fm', 'cm', 'kontrol'];

async function simpanExport(baris, format) {
  await fs.mkdir(DIR, { recursive: true });
  const nama = `inspeksi-${Date.now()}.${format}`;
  let isi;
  if (format === 'json') isi = JSON.stringify(baris, null, 2);
  else isi = [KOLOM.join(';'), ...baris.map((b) => KOLOM.map((k) => b[k] ?? '').join(';'))].join('\n');
  await fs.writeFile(path.join(DIR, nama), isi, 'utf8');
  return nama;
}

async function daftarFile() {
  try { return (await fs.readdir(DIR)).filter((f) => /\.(json|csv)$/.test(f)).sort().reverse(); }
  catch { return []; }
}

async function bacaImport(nama) {
  const aman = path.basename(nama);
  const isi = await fs.readFile(path.join(DIR, aman), 'utf8');
  if (aman.endsWith('.json')) return JSON.parse(isi);
  const [kepala, ...baris] = isi.split(/\r?\n/).filter(Boolean);
  const kunci = kepala.split(';');
  return baris.map((b) => Object.fromEntries(b.split(';').map((v, idx) => [kunci[idx], v])));
}

module.exports = { simpanExport, daftarFile, bacaImport, DIR };
