# HazardHunt

Game simulasi K3 dan ergonomi di dark kitchen (Node.js, Express, EJS, Sequelize/SQLite).

## Instalasi
1. Node.js 22 atau lebih baru (sudah diuji di Node 27 alpha dengan npm 12).
2. `npm install`. Pada npm 12 skrip instalasi diblokir secara bawaan; proyek ini sudah mengizinkan `sqlite3` lewat `allowScripts` di `package.json`. Jika masih muncul error `node_sqlite3.node` tidak ditemukan: `npm install-scripts approve sqlite3` lalu `npm rebuild sqlite3`.
3. Salin `.env.example` menjadi `.env`, isi `GEMINI_API_KEY` (gratis dari Google AI Studio) atau `ANTHROPIC_API_KEY`.
4. `npm start`, buka http://localhost:3001

## Cara bermain
Isi nama pemain di lobi, pilih level, lalu klik benda yang mencurigakan. Setiap bahaya yang ditemukan membuka soal hitung (Risk Matrix, Noise Dose, Hazard Index, atau NIOSH), kemudian pemain memilih pengendalian sesuai Hierarchy of Controls dalam batas anggaran. Salah klik mengurangi nyawa. Level berikutnya terbuka setelah level sebelumnya selesai.

## Struktur
`models/`, `classes/` (OOP), `routes/` (game.js, home.js, stasiun.js, inspeksi.js), `views/` (EJS dan layout), `utils/` (levels, perhitungan, file, AI).
Halaman `/lab` berisi kalkulator bebas, CRUD stasiun dan inspeksi, serta export/import CSV dan JSON (CSV memakai pemisah titik koma).

## Pemenuhan rubrik
Rincian ketentuan game, pemetaan ke kriteria OOP, algoritma, async/await, EJS, Sequelize, AI, serta kerangka laporan dan video ada di [docs/KETENTUAN.md](docs/KETENTUAN.md).
